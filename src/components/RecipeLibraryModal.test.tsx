import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import RecipeLibraryModal from './RecipeLibraryModal';
import recipeReducer from '@/store/recipeSlice';
import editorReducer from '@/store/editorSlice';
import { mockAdaiRecipe } from '@/lib/mockRecipe';

const mockPush = jest.fn();
jest.mock('next/navigation', () => ({
  useRouter: () => ({ push: mockPush }),
}));

const renderLibrary = (customState?: Partial<ReturnType<typeof recipeReducer>>) => {
  const base = recipeReducer(undefined, { type: '@@INIT' });
  const store = configureStore({
    reducer: { recipe: recipeReducer, editor: editorReducer },
    preloadedState: customState ? { recipe: { ...base, ...customState } } : undefined,
  });
  const onClose = jest.fn();
  const utils = render(
    <Provider store={store}>
      <RecipeLibraryModal isOpen={true} onClose={onClose} />
    </Provider>
  );
  return { ...utils, store, onClose };
};

describe('RecipeLibraryModal (Stories 94 & 95)', () => {
  beforeEach(() => {
    mockPush.mockClear();
  });

  it('renders single View Recipe affordance per card and omits card-level Edit buttons', () => {
    renderLibrary();
    expect(screen.getAllByRole('button', { name: /View Recipe/i }).length).toBeGreaterThan(0);
    expect(screen.queryByRole('button', { name: /^📝 Edit$|^Edit$/i })).not.toBeInTheDocument();
  });

  it('supports All, Mine, Favorites, and Starter filter tabs', () => {
    const ownedRecipe = {
      ...mockAdaiRecipe,
      id: 'recipe_custom_mine',
      name: 'Homemade Pepper Pongal',
      ownerId: 'user_chef_dhinesh',
      isCustom: true,
    };

    renderLibrary({
      customRecipes: [ownedRecipe],
    });

    expect(screen.getByText('Homemade Pepper Pongal')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('tab', { name: 'Mine' }));
    expect(screen.getByText('Homemade Pepper Pongal')).toBeInTheDocument();
    expect(screen.queryByText('Paneer Butter Masala')).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('tab', { name: 'Starter' }));
    expect(screen.getByText('Paneer Butter Masala')).toBeInTheDocument();
    expect(screen.queryByText('Homemade Pepper Pongal')).not.toBeInTheDocument();
  });

  it('prompts Safe Mid-Cook Switch Guard when switching away from a dish with checked steps or active timers', () => {
    const { store, onClose } = renderLibrary({
      completedStepIds: { 'prep-0-0': true },
      activeTimers: {
        t1: {
          id: 't1',
          label: 'Soak dal',
          stepKey: 'prep-0-0',
          totalDurationSeconds: 600,
          remainingSeconds: 450,
          isRunning: true,
          isCompleted: false,
        },
      },
    });

    const viewButtons = screen.getAllByRole('button', { name: /View Recipe/i });
    fireEvent.click(viewButtons[1]); // Switch to second recipe (Paneer Butter Masala)

    expect(screen.getByRole('dialog', { name: /Confirm switch to Paneer Butter Masala/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Keep active timers & switch to Paneer Butter Masala/i })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Keep active timers & switch to Paneer Butter Masala/i }));
    expect(onClose).toHaveBeenCalledTimes(1);
    expect(mockPush).toHaveBeenCalledWith('/');
    expect(store.getState().recipe.recipe?.name).toBe('Paneer Butter Masala');
    expect(store.getState().recipe.activeTimers['t1'].isRunning).toBe(true);
  });
});
