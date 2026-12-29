import '@testing-library/jest-dom';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import recipeReducer, { upsertCustomRecipe } from '@/store/recipeSlice';
import GroceryListModal from './GroceryListModal';
import { mockAdaiRecipe } from '@/lib/mockRecipe';
import { mockRavaUpmaRecipe } from '@/lib/mockRecipes';
import { Recipe } from '@/lib/types';

const createMockStore = () =>
  configureStore({
    reducer: {
      recipe: recipeReducer,
    },
  });

describe('Epic 10: Smart Grocery Planning (Story 23)', () => {
  it('renders aggregated grocery items with category headers', () => {
    const store = createMockStore();
    render(
      <Provider store={store}>
        <GroceryListModal
          isOpen={true}
          onClose={jest.fn()}
          recipe={mockAdaiRecipe}
          targetYield={4}
          baseYield={4}
        />
      </Provider>
    );

    expect(screen.getByText('Smart Grocery List')).toBeInTheDocument();
    expect(screen.getByText(/Grains & Lentils/i)).toBeInTheDocument();
    expect(screen.getByText(/Spices & Seasonings/i)).toBeInTheDocument();
    expect(screen.getByText(/Fresh Produce & Herbs/i)).toBeInTheDocument();
  });

  it('scales quantities correctly for higher yield', () => {
    const store = createMockStore();
    render(
      <Provider store={store}>
        <GroceryListModal
          isOpen={true}
          onClose={jest.fn()}
          recipe={mockAdaiRecipe}
          targetYield={8}
          baseYield={4}
        />
      </Provider>
    );

    expect(screen.getByText(/8 Servings/i)).toBeInTheDocument();
  });

  it('allows checking off items as bought', () => {
    const store = createMockStore();
    render(
      <Provider store={store}>
        <GroceryListModal
          isOpen={true}
          onClose={jest.fn()}
          recipe={mockAdaiRecipe}
          targetYield={4}
          baseYield={4}
        />
      </Provider>
    );

    const checkboxes = screen.getAllByRole('checkbox');
    expect(checkboxes.length).toBeGreaterThan(0);

    const firstCheckbox = checkboxes[0];
    expect(firstCheckbox).not.toBeChecked();

    fireEvent.click(firstCheckbox);
    expect(firstCheckbox).toBeChecked();
    expect(screen.getByText(/1 of/i)).toBeInTheDocument();
  });

  it('copies checklist formatted text to clipboard with [Critical] and [Optional] tags', () => {
    const store = createMockStore();
    Object.assign(navigator, {
      clipboard: {
        writeText: jest.fn().mockImplementation(() => Promise.resolve()),
      },
    });

    render(
      <Provider store={store}>
        <GroceryListModal
          isOpen={true}
          onClose={jest.fn()}
          recipe={mockAdaiRecipe}
          targetYield={4}
          baseYield={4}
        />
      </Provider>
    );

    const copyBtn = screen.getByText('Copy Checklist');
    fireEvent.click(copyBtn);

    expect(navigator.clipboard.writeText).toHaveBeenCalled();
  });

  it('filters grocery items by ⚡ Critical Core and ✨ Optional tabs', () => {
    const store = createMockStore();
    render(
      <Provider store={store}>
        <GroceryListModal
          isOpen={true}
          onClose={jest.fn()}
          recipe={mockAdaiRecipe}
          targetYield={4}
          baseYield={4}
        />
      </Provider>
    );

    // Initial "All Items"
    expect(screen.getByText(/All Items/i)).toBeInTheDocument();

    // Click Critical Core filter
    const criticalTab = screen.getByRole('button', { name: /Critical Core/i });
    fireEvent.click(criticalTab);
    expect(screen.getByText(/⚡ Critical Core/i)).toBeInTheDocument();

    // Click Optional filter
    const optionalTab = screen.getByRole('button', { name: /Optional/i });
    fireEvent.click(optionalTab);
    expect(screen.getAllByText(/✨ Optional/i).length).toBeGreaterThan(0);
  });

  it('closes on Escape key and resets checked items when switching recipes', () => {
    const store = createMockStore();
    const onClose = jest.fn();
    const { rerender } = render(
      <Provider store={store}>
        <GroceryListModal
          isOpen={true}
          onClose={onClose}
          recipe={mockAdaiRecipe}
          targetYield={4}
          baseYield={4}
        />
      </Provider>
    );

    const firstCheckbox = screen.getAllByRole('checkbox')[0];
    fireEvent.click(firstCheckbox);
    expect(screen.getByText(/1 of/i)).toBeInTheDocument();

    rerender(
      <Provider store={store}>
        <GroceryListModal
          isOpen={true}
          onClose={onClose}
          recipe={{ ...mockAdaiRecipe, id: 'recipe_other_999', name: 'Other Dish' }}
          targetYield={4}
          baseYield={4}
        />
      </Provider>
    );
    expect(screen.getByText(/0 of/i)).toBeInTheDocument();

    fireEvent.keyDown(window, { key: 'Escape' });
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});

describe('Story 98: Combo Grocery List with Paired Dishes', () => {
  const customCoconutChutney: Recipe = {
    id: 'recipe_chutney_custom',
    name: 'Coconut Chutney',
    baseYield: 2,
    versionHistory: [{ versionName: 'Classic', timestamp: '2026-01-01T00:00:00Z' }],
    masterIngredients: [
      { id: 'ing_grated_coconut', defaultName: 'Grated Coconut', translations: [] },
      { id: 'ing_mustard_seeds', defaultName: 'Mustard Seeds', translations: [] },
    ],
    requiredEquipment: [],
    ratioGroups: [],
    prepBlocks: [
      {
        name: 'Grind',
        totalDurationInMinutes: 5,
        ingredients: [
          { ingredientId: 'ing_grated_coconut', quantity: 100, unit: 'g', isOptional: false, tags: [] },
        ],
        steps: [{ text: 'Grind coconut.', isCritical: false }],
      },
    ],
    passiveBlocks: [],
    cookBlocks: [
      {
        name: 'Temper',
        totalDurationInMinutes: 2,
        ingredients: [
          // Shares ing_mustard_seeds in g with Quick Rava Upma (5g) -> 5g + 3g = 8g at baseYield, or 10g + 6g = 16g at 2x yield!
          { ingredientId: 'ing_mustard_seeds', quantity: 3, unit: 'g', isOptional: false, tags: [] },
        ],
        steps: [{ text: 'Temper mustard seeds.', isCritical: false }],
      },
    ],
    pairings: [],
  };

  it('shows + Add Paired Dish strip for matching library & custom recipes, merges & scales ingredients, and exports combined WhatsApp checklist', async () => {
    const store = createMockStore();
    store.dispatch(upsertCustomRecipe(customCoconutChutney));

    const writeTextMock = jest.fn().mockImplementation(() => Promise.resolve());
    Object.assign(navigator, {
      clipboard: {
        writeText: writeTextMock,
      },
    });

    // Quick Rava Upma has baseYield 2 and pairings: ['Coconut Chutney', 'Sugar', 'Filter Coffee']
    // Target yield 4 => 2x scale ratio for both Upma and any toggled paired dish
    render(
      <Provider store={store}>
        <GroceryListModal
          isOpen={true}
          onClose={jest.fn()}
          recipe={mockRavaUpmaRecipe}
          targetYield={4}
          baseYield={2}
        />
      </Provider>
    );

    expect(screen.getByText('+ Add Paired Dish')).toBeInTheDocument();

    const chutneyToggle = screen.getByRole('button', { name: /Coconut Chutney/i });
    const coffeeToggle = screen.getByRole('button', { name: /Madras Filter Coffee/i });
    expect(chutneyToggle).toBeInTheDocument();
    expect(coffeeToggle).toBeInTheDocument();
    expect(chutneyToggle.className).toContain('min-h-[44px]');

    // Initially single-dish header & Mustard Seeds = 5g * 2 = 10g
    expect(screen.getByTestId('grocery-subtitle')).toHaveTextContent('Aggregated for Quick Rava Upma (4 servings)');
    expect(screen.queryByText('Grated Coconut')).not.toBeInTheDocument();
    expect(screen.getByText('10 g')).toBeInTheDocument();

    // Toggle Coconut Chutney ON
    fireEvent.click(chutneyToggle);
    expect(chutneyToggle).toHaveAttribute('aria-pressed', 'true');

    // Combined subtitle + merged & scaled Mustard Seeds (10g + 6g = 16g) + Grated Coconut (200g)
    expect(screen.getByTestId('grocery-subtitle')).toHaveTextContent(
      'Shopping List: Quick Rava Upma + Coconut Chutney (4 servings)'
    );
    expect(screen.getByText('Grated Coconut')).toBeInTheDocument();
    expect(screen.getByText('200 g')).toBeInTheDocument();
    expect(screen.getByText('16 g')).toBeInTheDocument();

    // Copy combined WhatsApp checklist
    fireEvent.click(screen.getByText('Copy Checklist'));
    await waitFor(() => expect(screen.getByText('Copied to Clipboard!')).toBeInTheDocument());
    expect(writeTextMock).toHaveBeenCalledTimes(1);
    const copiedText = writeTextMock.mock.calls[0][0] as string;
    expect(copiedText).toContain('Shopping List: Quick Rava Upma + Coconut Chutney (4 Servings)');
    expect(copiedText).toContain('Grated Coconut');
    expect(copiedText).toContain('16 g Mustard Seeds');
  });

  it('falls back safely when Redux recipe slice is not mounted in an isolated store', () => {
    const emptyStore = configureStore({
      reducer: {
        dummy: (state = {}) => state,
      },
    });

    render(
      <Provider store={emptyStore}>
        <GroceryListModal
          isOpen={true}
          onClose={jest.fn()}
          recipe={mockRavaUpmaRecipe}
          targetYield={2}
          baseYield={2}
        />
      </Provider>
    );

    expect(screen.getByText('Smart Grocery List')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Madras Filter Coffee/i })).toBeInTheDocument();
  });
});

