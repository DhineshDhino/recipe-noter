import { recipeLibrary } from '@/lib/mockRecipes';
import { verifyFirebaseChefAuth } from '@/lib/firebase/authGuard';

const jsonResponse = (data: any, options: { status?: number } = {}) => {
  if (typeof Response !== 'undefined' && typeof Response.json === 'function') {
    return Response.json(data, options);
  }
  return {
    status: options.status || 200,
    json: async () => data,
  } as any;
};

export async function GET(
  _request: { url: string },
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const recipe = recipeLibrary.find(r => r.id === id);

  if (!recipe) {
    return jsonResponse({ success: false, error: 'Recipe not found' }, { status: 404 });
  }

  return jsonResponse({ success: true, recipe });
}

export async function PUT(
  request: {
    headers?: { get?: (name: string) => string | null };
    json: () => Promise<any>;
  },
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  try {
    const auth = await verifyFirebaseChefAuth(request);
    if (!auth.ok) {
      return jsonResponse({ success: false, error: auth.error }, { status: auth.status || 401 });
    }

    const body = await request.json();
    return jsonResponse({
      success: true,
      message: `Recipe ${id} updated (in-memory mock; client Firestore sync is authoritative)`,
      persistence: 'memory-mock',
      recipe: { ...body, id },
    });
  } catch (err) {
    return jsonResponse({ success: false, error: 'Invalid JSON body' }, { status: 400 });
  }
}

export async function DELETE(
  request: {
    url: string;
    headers?: { get?: (name: string) => string | null };
  },
  context: { params: Promise<{ id: string }> }
) {
  const auth = await verifyFirebaseChefAuth(request);
  if (!auth.ok) {
    return jsonResponse({ success: false, error: auth.error }, { status: auth.status || 401 });
  }

  const { id } = await context.params;
  return jsonResponse({
    success: true,
    message: `Recipe ${id} removed successfully (in-memory mock; client Firestore sync is authoritative)`,
    persistence: 'memory-mock',
  });
}
