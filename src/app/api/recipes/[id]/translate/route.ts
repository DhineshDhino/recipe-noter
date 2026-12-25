import { jsonResponse, verifyOptionalFirebaseChefAuth } from '@/lib/apiHelpers';
import { isGeminiConfigured } from '@/lib/env';
import { generateAutoTranslatedLocale } from '@/lib/translations';
import { Recipe, RecipeLocaleData } from '@/lib/types';

export async function POST(
  request: {
    json: () => Promise<Record<string, unknown>>;
    headers?: { get?: (name: string) => string | null };
  },
  context: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await verifyOptionalFirebaseChefAuth(request);
    if (!auth.ok) {
      return jsonResponse({ ok: false, error: auth.error }, { status: auth.status });
    }
    const { id } = await context.params;
    const body = await request.json();
    if (JSON.stringify(body ?? {}).length > 200_000) {
      return jsonResponse({ ok: false, error: 'Recipe payload too large' }, { status: 413 });
    }
    const targetLang = body?.targetLang === 'hi' ? 'hi' : body?.targetLang === 'ta' ? 'ta' : null;
    const recipe = body?.recipe as Partial<Recipe> | undefined;

    if (!targetLang || !recipe || !recipe.name) {
      return jsonResponse(
        { ok: false, error: 'Missing required fields: recipe and targetLang ("ta" | "hi")' },
        { status: 400 }
      );
    }

    const fallbackLocale: RecipeLocaleData = generateAutoTranslatedLocale(
      {
        name: recipe.name,
        versionName: recipe.versionHistory?.[0]?.versionName,
        requiredEquipment: recipe.requiredEquipment,
        pairings: recipe.pairings,
        masterIngredients: recipe.masterIngredients,
        prepBlocks: recipe.prepBlocks || [],
        passiveBlocks: recipe.passiveBlocks || [],
        cookBlocks: recipe.cookBlocks || [],
      },
      targetLang
    );

    if (isGeminiConfigured()) {
      try {
        const langName = targetLang === 'ta' ? 'Tamil (Unicode)' : 'Hindi (Devanagari)';
        const res = await fetch('https://generativelanguage.googleapis.com/v1beta/interactions', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-goog-api-key': process.env.GEMINI_API_KEY || '',
            'Api-Revision': '2026-05-20',
          },
          body: JSON.stringify({
            model: process.env.GEMINI_MODEL || 'gemini-helium',
            store: false,
            input: [
              {
                type: 'text',
                text: `Translate this South Indian recipe into natural ${langName}. Return ONLY JSON with keys name, versionName, requiredEquipment, pairings, prepBlocks, passiveBlocks, cookBlocks.\n${JSON.stringify({
                  name: recipe.name,
                  versionName: recipe.versionHistory?.[0]?.versionName || '',
                  requiredEquipment: recipe.requiredEquipment || [],
                  pairings: recipe.pairings || [],
                  prepBlocks: (recipe.prepBlocks || []).map((b) => ({
                    name: b.name,
                    steps: (b.steps || []).map((s) => ({ text: s.text })),
                  })),
                  passiveBlocks: (recipe.passiveBlocks || []).map((b) => ({
                    name: b.name,
                    steps: (b.steps || []).map((s) => ({ text: s.text })),
                  })),
                  cookBlocks: (recipe.cookBlocks || []).map((b) => ({
                    name: b.name,
                    steps: (b.steps || []).map((s) => ({ text: s.text })),
                  })),
                })}`,
              },
            ],
          }),
        });

        if (res.ok) {
          const data = (await res.json()) as { output_text?: string };
          const cleaned = (data.output_text || '')
            .trim()
            .replace(/^```json\s*/i, '')
            .replace(/^```\s*/i, '')
            .replace(/\s*```$/, '');
          if (cleaned) {
            const parsed = JSON.parse(cleaned) as RecipeLocaleData;
            if (parsed?.name) {
              return jsonResponse({
                ok: true,
                recipeId: id,
                targetLang,
                mode: 'gemini',
                localeData: parsed,
              });
            }
          }
        }
      } catch {
        // Fall through cleanly to deterministic glossary translation
      }
    }

    return jsonResponse({
      ok: true,
      recipeId: id,
      targetLang,
      mode: 'local',
      localeData: fallbackLocale,
    });
  } catch {
    return jsonResponse({ ok: false, error: 'Invalid translation request' }, { status: 400 });
  }
}
