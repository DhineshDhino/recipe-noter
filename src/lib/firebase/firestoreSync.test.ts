jest.mock('./client', () => ({
  getFirebaseClientDb: jest.fn(() => null),
}));

import {
  containsInlineBase64DataUrl,
  syncUserWorkspaceToFirestore,
  saveRecipeToFirestore,
} from './firestoreSync';
import { mockAdaiRecipe } from '../mockRecipe';

describe('Story 81 & 82: Firestore Sync Guardrails', () => {
  it('detects inline base64 image and audio payloads recursively', () => {
    expect(
      containsInlineBase64DataUrl({
        photoPool: [{ id: '1', url: 'data:image/png;base64,iVBORw0KGgo=' }],
      })
    ).toBe(true);
    expect(
      containsInlineBase64DataUrl({
        nested: { audio: 'DATA:AUDIO/WEBM;base64,AAAA' },
      })
    ).toBe(true);
    expect(
      containsInlineBase64DataUrl({
        photoPool: [{ id: '1', url: 'https://res.cloudinary.com/demo/image/upload/v1/adai.webp' }],
      })
    ).toBe(false);
  });

  it('blocks inline base64 media before writing to Firestore', async () => {
    const res = await syncUserWorkspaceToFirestore('uid_1', {
      avatar: 'data:image/jpeg;base64,/9j/4AAQ',
    });
    expect(res.ok).toBe(false);
    expect(res.error).toMatch(/base64/i);

    const recipeRes = await saveRecipeToFirestore(
      {
        ...mockAdaiRecipe,
        photoPool: [{ id: 'p1', url: 'data:image/webp;base64,UklGR' }],
      },
      'uid_1'
    );
    expect(recipeRes.ok).toBe(false);
    expect(recipeRes.error).toMatch(/base64/i);
  });
});
