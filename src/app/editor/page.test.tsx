import '@testing-library/jest-dom';
import { render, screen, fireEvent, act } from '@testing-library/react';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import EditorPage from './page';
import editorReducer, { loadRecipeIntoEditor } from '../../store/editorSlice';
import recipeReducer from '../../store/recipeSlice';
import { mockAdaiRecipe } from '../../lib/mockRecipe';

// Mock next/navigation
jest.mock('next/navigation', () => ({
  useRouter: () => ({
    push: jest.fn(),
  }),
}));

const renderWithRedux = (component: React.ReactElement) => {
  const store = configureStore({
    reducer: {
      editor: editorReducer,
      recipe: recipeReducer,
    },
  });
  return { ...render(<Provider store={store}>{component}</Provider>), store };
};

describe('Editor Page — Story 12.1 & 16', () => {
  it('renders the Recipe Editor header with AI Voice, Publish, and More menu (Live Preview)', () => {
    renderWithRedux(<EditorPage />);
    expect(screen.getByRole('heading', { name: /Recipe Editor/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /AI Voice/i })).toBeInTheDocument();
    expect(screen.getByText(/Publish & Cook/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /More studio actions/i }));
    expect(screen.getByText(/Live Preview/i)).toBeInTheDocument();
  });

  it('opens Tamil Voice Note AI modal when clicking AI Voice inside Recipe Noter Studio', () => {
    renderWithRedux(<EditorPage />);
    fireEvent.click(screen.getByRole('button', { name: /AI Voice/i }));
    expect(screen.getByText('Tamil Voice Note to Recipe AI')).toBeInTheDocument();
    expect(screen.getByText(/Speak or Upload Cooking Voice Note/i)).toBeInTheDocument();
  });

  it('renders all four phase tabs: Setup, Prep Phase, Rest / Passive, Cooking Phase', () => {
    renderWithRedux(<EditorPage />);
    expect(screen.getByRole('tab', { name: /Setup/i })).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: /Prep Phase/i })).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: /Rest \/ Passive/i })).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: /Cooking Phase/i })).toBeInTheDocument();
  });

  it('allows switching active phase tab', () => {
    renderWithRedux(<EditorPage />);
    const cookTab = screen.getByRole('tab', { name: /Cooking Phase/i });
    fireEvent.click(cookTab);

    expect(cookTab).toHaveAttribute('aria-selected', 'true');
  });

  // Story 16: Master Ingredient Registry UI
  describe('Story 16: Master Ingredient Registry Manager in Setup Tab', () => {
    it('displays Master Ingredient Registry section in the Setup phase tab', () => {
      renderWithRedux(<EditorPage />);
      expect(screen.getByText(/Master Ingredient Registry/i)).toBeInTheDocument();
      expect(screen.getByPlaceholderText(/Ingredient Name/i)).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /\+ Add to Registry/i })).toBeInTheDocument();
    });

    it('adds a new ingredient into the master registry via the form', () => {
      renderWithRedux(<EditorPage />);
      const defaultInput = screen.getByPlaceholderText(/Ingredient Name/i);
      const tamilInput = screen.getByPlaceholderText(/Tamil Name/i);
      const addBtn = screen.getByRole('button', { name: /\+ Add to Registry/i });

      fireEvent.change(defaultInput, { target: { value: 'Saffron Threads' } });
      fireEvent.change(tamilInput, { target: { value: 'Kungumapoo' } });
      fireEvent.click(addBtn);

      expect(screen.getByText('Saffron Threads')).toBeInTheDocument();
      expect(screen.getByText('(Kungumapoo)')).toBeInTheDocument();
    });
  });

  // Story 12.1: Live Preview Modal & Publish Action
  describe('Story 12.1: Live Preview Modal & Publish Action', () => {
    it('opens and closes the Live Preview modal when clicking Live Preview inside More menu', () => {
      renderWithRedux(<EditorPage />);
      fireEvent.click(screen.getByRole('button', { name: /More studio actions/i }));
      const previewBtn = screen.getByText(/Live Preview/i);
      fireEvent.click(previewBtn);

      expect(screen.getByText(/Save & Open in Reader/i)).toBeInTheDocument();
      expect(screen.getByText(/Back to Editing/i)).toBeInTheDocument();

      const backBtn = screen.getByText(/Back to Editing/i);
      fireEvent.click(backBtn);

      expect(screen.queryByText(/Back to Editing/i)).not.toBeInTheDocument();
    });

    it('syncs editor state to reader recipe store on Publish', () => {
      const { store } = renderWithRedux(<EditorPage />);
      const recipeNameInput = screen.getByPlaceholderText(/e\.g\., Adai/i);
      fireEvent.change(recipeNameInput, { target: { value: 'Crispy Dosa' } });
      fireEvent.click(screen.getByRole('tab', { name: /Prep Phase/i }));
      fireEvent.change(screen.getByPlaceholderText(/e\.g\., Wash all ingredients thoroughly/i), {
        target: { value: 'Soak rice and urad dal' },
      });
      fireEvent.click(screen.getByRole('button', { name: /\+ Add Step/i }));

      const publishBtn = screen.getByText(/Publish & Cook/i);
      fireEvent.click(publishBtn);

      expect(store.getState().recipe.recipe?.name).toBe('Crispy Dosa');
    });
  });

  // Story 8: Step Duration Scaling Option
  describe('Story 8: Step Duration Scaling Option in Editor', () => {
    it('shows the "Scales with servings (yield)" option when expanding step details', () => {
      const { store } = renderWithRedux(<EditorPage />);
      act(() => {
        store.dispatch(loadRecipeIntoEditor(mockAdaiRecipe));
      });

      // Switch to Prep Phase tab
      const prepTab = screen.getByRole('tab', { name: /Prep Phase/i });
      fireEvent.click(prepTab);

      // Reveal first step actions, then open step details gear button ⚙️
      const stepActionToggles = screen.getAllByRole('button', { name: /Step actions/i });
      expect(stepActionToggles.length).toBeGreaterThan(0);
      fireEvent.click(stepActionToggles[0]);

      const detailsButtons = screen.getAllByTitle(/Step details/i);
      expect(detailsButtons.length).toBeGreaterThan(0);

      // Open first step details
      fireEvent.click(detailsButtons[0]);

      // Check that the "⚡ Scales with servings (yield)" checkbox exists
      expect(screen.getByText(/Scales with servings \(yield\)/i)).toBeInTheDocument();
    });
  });

  // Story 8.1: Step Visual Media & Stage Configuration in Editor
  describe('Story 8.1: Step Visual Media & Stage Guidance in Editor', () => {
    it('displays Step Photos section with stage selector (While Cooking vs After Step) in details drawer', () => {
      const { store } = renderWithRedux(<EditorPage />);
      act(() => {
        store.dispatch(loadRecipeIntoEditor(mockAdaiRecipe));
      });

      // Switch to Prep Phase tab
      const prepTab = screen.getByRole('tab', { name: /Prep Phase/i });
      fireEvent.click(prepTab);

      // Reveal step actions and open first step details
      fireEvent.click(screen.getAllByRole('button', { name: /Step actions/i })[0]);
      const detailsButtons = screen.getAllByTitle(/Step details/i);
      fireEvent.click(detailsButtons[0]);

      // Check that image input and stage options are visible
      expect(screen.getByText(/Step Photos & Visual Guidance/i)).toBeInTheDocument();
      expect(screen.getByPlaceholderText(/Paste Image URL/i)).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /\+ Add Photo/i })).toBeInTheDocument();
      expect(screen.getAllByText(/👨‍🍳 While Cooking/i).length).toBeGreaterThan(0);
    });
  });

  // Story 8.2: Centralized Recipe Media Pool (Photo Dump & Assignment)
  describe('Story 8.2: Centralized Recipe Media Pool in Editor', () => {
    it('displays Media Bin & Photo Pool in the Setup tab with action buttons', () => {
      renderWithRedux(<EditorPage />);
      expect(screen.getByText(/Recipe Media Bin & Photo Pool/i)).toBeInTheDocument();
      expect(screen.getByText(/Upload Photos/i)).toBeInTheDocument();
      expect(screen.getByText(/Paste URLs/i)).toBeInTheDocument();
      expect(screen.getByText(/Sample Presets/i)).toBeInTheDocument();
    });

    it('loads sample photography presets into the pool', () => {
      renderWithRedux(<EditorPage />);
      const presetsBtn = screen.getByText(/Sample Presets/i);
      fireEvent.click(presetsBtn);

      expect(screen.getByDisplayValue(/Soaked mixed dals & rice in bowl/i)).toBeInTheDocument();
      expect(screen.getByDisplayValue(/Traditional frothy filter coffee crown/i)).toBeInTheDocument();
    });

    it('shows Media Bin quick picker in step details when photos are in pool', () => {
      const { store } = renderWithRedux(<EditorPage />);
      act(() => {
        store.dispatch(loadRecipeIntoEditor(mockAdaiRecipe));
      });

      // Add a sample photo to pool
      const presetsBtn = screen.getByText(/Sample Presets/i);
      fireEvent.click(presetsBtn);

      // Switch to Prep Phase tab
      const prepTab = screen.getByRole('tab', { name: /Prep Phase/i });
      fireEvent.click(prepTab);

      // Quick Media Bin docked bar should be visible
      expect(screen.getByText(/Media Bin \(5 photos ready\)/i)).toBeInTheDocument();

      // Reveal step actions and open step details
      fireEvent.click(screen.getAllByRole('button', { name: /Step actions/i })[0]);
      const detailsButtons = screen.getAllByTitle(/Step details/i);
      fireEvent.click(detailsButtons[0]);

      // Pick from Media Bin button should exist
      const pickBtn = screen.getByText(/Pick from Media Bin \(5 available\)/i);
      expect(pickBtn).toBeInTheDocument();

      // Open picker
      fireEvent.click(pickBtn);
      expect(screen.getByText(/Click a Photo to Attach:/i)).toBeInTheDocument();
    });
  });

  // Stories 54 & 56: Sticky HUD & Translation Drawer
  describe('Stories 54 & 56: Sticky Studio HUD & Translation Drawer', () => {
    it('shows the Auto-Translate (Tamil / Hindi) button in the Setup tab', () => {
      renderWithRedux(<EditorPage />);
      expect(
        screen.getByRole('button', { name: /Auto-Translate \(Tamil \/ Hindi\)/i })
      ).toBeInTheDocument();
    });

    it('renders studio-sticky-hud only after scrolling past 220px', () => {
      renderWithRedux(<EditorPage />);
      expect(screen.queryByTestId('studio-sticky-hud')).not.toBeInTheDocument();

      act(() => {
        Object.defineProperty(window, 'scrollY', { value: 300, configurable: true });
        window.dispatchEvent(new Event('scroll'));
      });
      expect(screen.getByTestId('studio-sticky-hud')).toBeInTheDocument();
    });
  });

  describe('Story 93: One-at-a-Time Guided Mode & Split Preview', () => {
    it('steps through Setup one card at a time in guided mode', () => {
      renderWithRedux(<EditorPage />);
      fireEvent.click(screen.getByRole('button', { name: /One-at-a-Time/i }));
      expect(screen.getByText('1. Dish Basics & Station Gear')).toBeInTheDocument();
      expect(screen.queryByText(/Master Ingredient Registry/i)).not.toBeInTheDocument();

      fireEvent.click(screen.getByRole('button', { name: /Next Section/i }));
      expect(screen.getByText('2. Meal Slots & Dietary Tags')).toBeInTheDocument();

      fireEvent.click(screen.getByRole('button', { name: /Next Section/i }));
      expect(screen.getByText('3. Master Ingredients & Ratios')).toBeInTheDocument();
      expect(screen.getByText(/Master Ingredient Registry/i)).toBeInTheDocument();
    });

    it('focuses one step card at a time in Prep Phase and appends a new step', () => {
      const { store } = renderWithRedux(<EditorPage />);
      act(() => {
        store.dispatch(loadRecipeIntoEditor(mockAdaiRecipe));
      });

      fireEvent.click(screen.getByRole('button', { name: /One-at-a-Time/i }));
      fireEvent.click(screen.getByRole('tab', { name: /Prep Phase/i }));

      expect(screen.getByLabelText(/One-at-a-Time Guided Step Editor/i)).toBeInTheDocument();
      expect(screen.getByText(/Step 1 of/i)).toBeInTheDocument();

      const input = screen.getByLabelText(/New step instruction/i);
      fireEvent.change(input, { target: { value: 'Rinse lentils twice' } });
      fireEvent.click(screen.getByRole('button', { name: /\+ Add New Step/i }));

      expect(screen.getByDisplayValue('Rinse lentils twice')).toBeInTheDocument();
    });

    it('toggles desktop Split Preview side pane via More menu', () => {
      renderWithRedux(<EditorPage />);
      fireEvent.click(screen.getByRole('button', { name: /More studio actions/i }));
      fireEvent.click(screen.getByRole('button', { name: /Split Preview/i }));
      expect(screen.getByLabelText(/Live Split Preview/i)).toBeInTheDocument();
    });
  });

  describe('Story 96: Blank Draft 3-Path Fast Start', () => {
    it('shows 3-Path Fast Start on fresh blank draft and hydrates parsed text recipe', () => {
      const { store } = renderWithRedux(<EditorPage />);
      expect(screen.getByLabelText('Studio Fast Start')).toBeInTheDocument();

      fireEvent.click(screen.getByRole('button', { name: /Paste Text Recipe/i }));
      fireEvent.click(screen.getByRole('button', { name: /Try sample/i }));
      fireEvent.click(screen.getByRole('button', { name: /Parse into Recipe Builder/i }));

      expect(store.getState().editor.recipeName).toBe('Crispy Onion Rava Dosa');
      expect(screen.queryByLabelText('Studio Fast Start')).not.toBeInTheDocument();
    });
  });
});

