import { PUT, DELETE } from './route';
import { verifyFirebaseChefAuth } from '@/lib/firebase/authGuard';

jest.mock('@/lib/firebase/authGuard', () => ({
  verifyFirebaseChefAuth: jest.fn(),
}));

const mockedAuth = verifyFirebaseChefAuth as jest.MockedFunction<typeof verifyFirebaseChefAuth>;

describe('/api/recipes/[id] authorization & ownership checks', () => {
  beforeEach(() => {
    mockedAuth.mockReset();
  });

  it('returns 403 on PUT when attempting to overwrite a built-in starter recipe', async () => {
    mockedAuth.mockResolvedValue({ ok: true, email: 'chef@example.com' });

    const res = await PUT(
      { json: async () => ({ name: 'Hacked Adai' }) },
      { params: Promise.resolve({ id: 'recipe_adai_001' }) }
    );
    expect(res.status).toBe(403);
    const data = await res.json();
    expect(data.success).toBe(false);
  });

  it('returns 403 on PUT when body.ownerEmail belongs to another user', async () => {
    mockedAuth.mockResolvedValue({ ok: true, email: 'chef@example.com' });

    const res = await PUT(
      { json: async () => ({ name: 'Custom Dish', ownerEmail: 'other@example.com' }) },
      { params: Promise.resolve({ id: 'recipe_custom_999' }) }
    );
    expect(res.status).toBe(403);
    const data = await res.json();
    expect(data.success).toBe(false);
  });

  it('stamps authenticated email on PUT for owned custom recipe', async () => {
    mockedAuth.mockResolvedValue({ ok: true, email: 'chef@example.com' });

    const res = await PUT(
      { json: async () => ({ name: 'My Custom Dish' }) },
      { params: Promise.resolve({ id: 'recipe_custom_999' }) }
    );
    expect(res.status).toBe(200);
    const data = await res.json();
    expect(data.success).toBe(true);
    expect(data.recipe.ownerEmail).toBe('chef@example.com');
  });

  it('returns 403 on DELETE for built-in starter recipes', async () => {
    mockedAuth.mockResolvedValue({ ok: true, email: 'chef@example.com' });

    const res = await DELETE(
      { url: 'http://localhost/api/recipes/recipe_adai_001' },
      { params: Promise.resolve({ id: 'recipe_adai_001' }) }
    );
    expect(res.status).toBe(403);
    const data = await res.json();
    expect(data.success).toBe(false);
  });
});
