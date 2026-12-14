import '@testing-library/jest-dom';
import { render, screen, fireEvent } from '@testing-library/react';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import UserProfileModal from './UserProfileModal';
import recipeReducer from '@/store/recipeSlice';
import editorReducer from '@/store/editorSlice';

const renderWithRedux = (component: React.ReactElement) => {
  const store = configureStore({
    reducer: {
      recipe: recipeReducer,
      editor: editorReducer,
    },
  });
  return { ...render(<Provider store={store}>{component}</Provider>), store };
};

describe('Epic 19 & Story 80.1: UserProfileModal & Isolated Friend Login', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('renders signed in chef profile with email and statistics', () => {
    renderWithRedux(<UserProfileModal isOpen={true} onClose={jest.fn()} />);

    expect(screen.getByText('Chef Profile & Account')).toBeInTheDocument();
    expect(screen.getByText('Chef Dhinesh')).toBeInTheDocument();
    expect(screen.getByText('dhinesh@gmail.com')).toBeInTheDocument();
    expect(screen.getByText('Google Verified')).toBeInTheDocument();
    expect(screen.getByText(/Bookmarked Favorites/i)).toBeInTheDocument();
  });

  it('creates a new custom recipe collection', () => {
    const { store } = renderWithRedux(<UserProfileModal isOpen={true} onClose={jest.fn()} />);

    const input = screen.getByPlaceholderText(/New Collection Name/i);
    fireEvent.change(input, { target: { value: 'Festival Specials' } });

    const addBtn = screen.getByText('+ Add');
    fireEvent.click(addBtn);

    expect(screen.getByText(/Festival Specials/i)).toBeInTheDocument();
    expect(store.getState().recipe.customCollections['Festival Specials']).toBeDefined();
  });

  it('supports simple friend login and isolates collections & favorites per user', () => {
    const { store } = renderWithRedux(<UserProfileModal isOpen={true} onClose={jest.fn()} />);

    // Dhinesh initially has default collections
    expect(Object.keys(store.getState().recipe.customCollections).length).toBeGreaterThan(0);

    // Open Switch / Add Friend Tester form
    fireEvent.click(screen.getByText(/Switch \/ Add Friend Tester/i));

    fireEvent.change(screen.getByLabelText(/Your Name/i), { target: { value: 'Priya' } });
    fireEvent.change(screen.getByLabelText(/4-Digit PIN/i), { target: { value: '1234' } });
    fireEvent.click(screen.getByRole('button', { name: /Enter My Kitchen Workspace/i }));

    // Switched to Priya with a clean isolated workspace
    expect(store.getState().recipe.currentUser.name).toBe('Priya');
    expect(store.getState().recipe.currentUser.authMethod).toBe('simple');
    expect(store.getState().recipe.favorites).toEqual([]);
    expect(store.getState().recipe.customCollections).toEqual({});

    // Add a Priya-only collection
    fireEvent.change(screen.getByPlaceholderText(/New Collection Name/i), {
      target: { value: 'Priya Brunch' },
    });
    fireEvent.click(screen.getByText('+ Add'));
    expect(store.getState().recipe.customCollections['Priya Brunch']).toEqual([]);

    // Switch back to Chef Dhinesh -> Priya's collection is isolated and Dhinesh's data returns
    fireEvent.click(screen.getByText(/Switch \/ Add Friend Tester/i));
    fireEvent.click(screen.getByText('Chef Dhinesh'));

    expect(store.getState().recipe.currentUser.name).toBe('Chef Dhinesh');
    expect(store.getState().recipe.customCollections['Priya Brunch']).toBeUndefined();
    expect(store.getState().recipe.favorites).toContain('recipe_adai_001');

    // Switching back to Priya requires her 4-digit PIN
    fireEvent.click(screen.getByText(/Switch \/ Add Friend Tester/i));
    fireEvent.click(screen.getByText('Priya'));
    expect(screen.getByText(/Enter 4-digit PIN for Priya/i)).toBeInTheDocument();

    fireEvent.change(screen.getByPlaceholderText(/4-digit PIN/i), { target: { value: '1234' } });
    fireEvent.click(screen.getByRole('button', { name: /Unlock/i }));

    expect(store.getState().recipe.currentUser.name).toBe('Priya');
    expect(store.getState().recipe.customCollections['Priya Brunch']).toEqual([]);
  });
});
