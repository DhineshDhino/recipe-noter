#!/usr/bin/env node
/**
 * Story 57: Zero-Cost Local LLaMA / Ollama Batch Translation CLI
 * Usage: npm run translate:recipes [-- --input=path/to/recipes.json --lang=ta,hi]
 * Connects to http://localhost:11434/api/generate (model: OLLAMA_MODEL || llama3.2).
 */
import fs from 'node:fs';
import path from 'node:path';

const endpoint = process.env.OLLAMA_ENDPOINT || 'http://localhost:11434/api/generate';
const model = process.env.OLLAMA_MODEL || 'llama3.2';
const args = process.argv.slice(2);
const inputArg = args.find((a) => a.startsWith('--input='))?.split('=')[1];
const outputArg = args.find((a) => a.startsWith('--output='))?.split('=')[1];
const langsArg = args.find((a) => a.startsWith('--lang='))?.split('=')[1] || 'ta,hi';
const languages = langsArg.split(',').filter((l) => l === 'ta' || l === 'hi');

async function translateOne(recipe, lang) {
  const label = lang === 'ta' ? 'Tamil (Unicode)' : 'Hindi (Devanagari)';
  const prompt = `Translate this South Indian recipe into ${label}. Return ONLY valid JSON with keys name, versionName, prepBlocks, passiveBlocks, cookBlocks, requiredEquipment, pairings.\n${JSON.stringify(recipe)}`;
  const res = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ model, prompt, stream: false, format: 'json' }),
  });
  if (!res.ok) throw new Error(`Ollama HTTP ${res.status}`);
  const data = await res.json();
  return JSON.parse(data.response);
}

async function main() {
  if (!inputArg) {
    console.log(
      `Ready for local Ollama batch translation (${endpoint}, model=${model}).\nPass --input=recipes.json [--output=recipes.localized.json] [--lang=ta,hi]`
    );
    return;
  }

  const inputPath = path.resolve(process.cwd(), inputArg);
  const recipes = JSON.parse(fs.readFileSync(inputPath, 'utf8'));
  const list = Array.isArray(recipes) ? recipes : [recipes];

  for (const recipe of list) {
    recipe.locales = recipe.locales || {};
    for (const lang of languages) {
      if (recipe.locales[lang]) continue;
      try {
        recipe.locales[lang] = await translateOne(recipe, lang);
        console.log(`Translated ${recipe.name} -> ${lang}`);
      } catch (err) {
        console.warn(`Skipped ${recipe.name} (${lang}): ${err.message}`);
      }
    }
  }

  const outPath = path.resolve(
    process.cwd(),
    outputArg || inputArg.replace(/\.json$/i, '.localized.json')
  );
  fs.writeFileSync(outPath, JSON.stringify(list, null, 2));
  console.log(`Saved localized recipes to ${outPath}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
