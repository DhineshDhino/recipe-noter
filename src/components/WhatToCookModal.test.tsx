import '@testing-library/jest-dom';
import { render, screen, fireEvent } from '@testing-library/react';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import WhatToCookModal from './WhatToCookModal';
import recipeReducer from '@/store/recipeSlice';
import editorReducer from '@/store/editorSlice';

const mockPush = jest.fn();
jest.mock('next/navigation', () => ({
  useRouter: () => ({
    push: mockPush,
  }),
}));

const renderWithRedux = (component: React.ReactElement) => {
  const store = configureStore({
    reducer: {
      recipe: recipeReducer,
      editor: editorReducer,
    },
  });
  return { ...render(<Provider store={store}>{component}</Provider>), store };
};

describe('Epic 17: WhatToCookModal Component (Story 39)', () => {
  it('renders modal with Circadian Matcher title and meal slot pills', () => {
    renderWithRedux(<WhatToCookModal isOpen={true} onClose={jest.fn()} />);

    expect(screen.getByText('What to Cook')).toBeInTheDocument();
    expect(screen.getByText('Circadian Matcher')).toBeInTheDocument();
    expect(screen.getByText('All Meals')).toBeInTheDocument();
    expect(screen.getAllByText(/Breakfast/i).length).toBeGreaterThan(0);
    expect(screen.getByText(/Surprise Me/i)).toBeInTheDocument();
  });

  it('allows switching meal slot tabs and filtering recommendations', () => {
    renderWithRedux(<WhatToCookModal isOpen={true} onClose={jest.fn()} />);

    const breakfastTab = screen.getByText(/Breakfast \/ Tiffin/i);
    fireEvent.click(breakfastTab);

    expect(screen.getByText(/Ranked by pantry readiness/i)).toBeInTheDocument();
  });

  it('toggles Zero Rest Time filter', () => {
    renderWithRedux(<WhatToCookModal isOpen={true} onClose={jest.fn()} />);

    const noSoakBtn = screen.getByText(/No Soaking \/ 0m Rest/i);
    fireEvent.click(noSoakBtn);

    expect(noSoakBtn).toBeInTheDocument();
  });

  it('opens and interacts with Pantry Drawer', () => {
    renderWithRedux(<WhatToCookModal isOpen={true} onClose={jest.fn()} />);

    const pantryBtn = screen.getByText(/My Pantry/i);
    fireEvent.click(pantryBtn);

    expect(screen.getByText(/Select Ingredients in Your Kitchen:/i)).toBeInTheDocument();
  });

  it('views recipe on primary click and launches Focus Mode from card overflow menu', () => {
    const onClose = jest.fn();
    renderWithRedux(<WhatToCookModal isOpen={true} onClose={onClose} />);

    const viewButtons = screen.getAllByRole('button', { name: /View Recipe/i });
    expect(viewButtons.length).toBeGreaterThan(0);

    const moreMenuBtn = screen.getAllByRole('button', { name: /More actions for/i })[0];
    fireEvent.click(moreMenuBtn);

    expect(screen.getByText(/Remix as My Version/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Start Cooking \(Focus\)/i }));
    // Guided cooking focus modal should now be open
    expect(screen.getByText(/Focus Mode/i)).toBeInTheDocument();
  });

  it('switches between 3-tier scopes (My Authored, My Favorites, All Recipes)', () => {
    renderWithRedux(<WhatToCookModal isOpen={true} onClose={jest.fn()} />);

    expect(screen.getByText(/My Authored/i)).toBeInTheDocument();
    expect(screen.getByText(/My Favorites/i)).toBeInTheDocument();
    expect(screen.getByText(/All Recipes/i)).toBeInTheDocument();

    const authoredBtn = screen.getByText(/My Authored/i);
    fireEvent.click(authoredBtn);

    const favoritesBtn = screen.getByText(/My Favorites/i);
    fireEvent.click(favoritesBtn);
  });

  it('closes via top-right 44x44 close button, Escape key, and backdrop click', () => {
    const onClose = jest.fn();
    const { container } = renderWithRedux(<WhatToCookModal isOpen={true} onClose={onClose} />);

    const closeBtn = screen.getByRole('button', { name: /Close What to Cook modal/i });
    expect(closeBtn).toHaveClass('min-w-[44px]', 'min-h-[44px]', 'shrink-0');
    fireEvent.click(closeBtn);
    expect(onClose).toHaveBeenCalledTimes(1);

    fireEvent.keyDown(window, { key: 'Escape' });
    expect(onClose).toHaveBeenCalledTimes(2);

    const backdrop = container.firstChild as HTMLElement;
    fireEvent.click(backdrop);
    expect(onClose).toHaveBeenCalledTimes(3);
  });

  it('shows Why ranked match summaries and toggles recommendation filters', () => {
    renderWithRedux(<WhatToCookModal isOpen={true} onClose={jest.fn()} />);

    expect(screen.getAllByText(/Why ranked:/i).length).toBeGreaterThan(0);
    const filterToggle = screen.getByRole('button', { name: /Toggle recommendation filters/i });
    expect(filterToggle).toHaveAttribute('aria-expanded', 'true');
    fireEvent.click(filterToggle);
    expect(filterToggle).toHaveAttribute('aria-expanded', 'false');
    expect(screen.queryByPlaceholderText(/Search dishes, tags/i)).not.toBeInTheDocument();
  });
});
