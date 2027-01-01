import '@testing-library/jest-dom';
import { render, screen, fireEvent } from '@testing-library/react';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import KitchenHub from './KitchenHub';
import recipeReducer from '@/store/recipeSlice';

jest.mock('next/navigation', () => ({
  useRouter: () => ({ push: jest.fn() }),
}));

describe('KitchenHub', () => {
  it('renders 3 primary paths and adds typed ingredients to pantry', () => {
    const store = configureStore({ reducer: { recipe: recipeReducer } });
    const onOpenLibrary = jest.fn();
    const onOpenWhatToCook = jest.fn();
    const onStartFeaturedAdai = jest.fn();

    render(
      <Provider store={store}>
        <KitchenHub
          onOpenLibrary={onOpenLibrary}
          onOpenWhatToCook={onOpenWhatToCook}
          onStartFeaturedAdai={onStartFeaturedAdai}
        />
      </Provider>
    );

    expect(screen.getByText(/What would you like to cook today\?/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Browse Recipe Library/i }));
    expect(onOpenLibrary).toHaveBeenCalledTimes(1);

    const input = screen.getByLabelText(/Type pantry ingredients/i);
    fireEvent.change(input, { target: { value: 'tomato, paneer' } });
    fireEvent.click(screen.getByRole('button', { name: /Add to Pantry/i }));

    expect(screen.getByText(/Added/i)).toBeInTheDocument();
    expect(store.getState().recipe.userPantryIngredientIds).toContain('ing_paneer');
  });
});
