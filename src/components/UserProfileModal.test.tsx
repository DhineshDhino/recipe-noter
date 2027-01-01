import '@testing-library/jest-dom';
import { render, screen, fireEvent } from '@testing-library/react';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import UserProfileModal from './UserProfileModal';
import recipeReducer from '@/store/recipeSlice';
import editorReducer from '@/store/editorSlice';

const mockSignInWithGoogleChef = jest.fn();
const mockSignOutFirebaseUser = jest.fn();
const mockGetFirebaseClientAuth = jest.fn();
const mockLoadUserWorkspaceFromFirestore = jest.fn();
const mockSyncUserWorkspaceToFirestore = jest.fn();

jest.mock('@/lib/firebase/client', () => ({
  signInWithGoogleChef: (...args: unknown[]) => mockSignInWithGoogleChef(...args),
  signOutFirebaseUser: (...args: unknown[]) => mockSignOutFirebaseUser(...args),
  getFirebaseClientAuth: (...args: unknown[]) => mockGetFirebaseClientAuth(...args),
}));

jest.mock('@/lib/firebase/firestoreSync', () => ({
  loadUserWorkspaceFromFirestore: (...args: unknown[]) =>
    mockLoadUserWorkspaceFromFirestore(...args),
  syncUserWorkspaceToFirestore: (...args: unknown[]) =>
    mockSyncUserWorkspaceToFirestore(...args),
}));

const renderWithRedux = (component: React.ReactElement, signedIn = true) => {
  const base = recipeReducer(undefined, { type: '@@INIT' });
  const store = configureStore({
    reducer: {
      recipe: recipeReducer,
      editor: editorReducer,
    },
    preloadedState: signedIn
      ? {
          recipe: {
            ...base,
            currentUser: {
              id: 'user_chef_dhinesh',
              name: 'Chef Dhinesh',
              email: 'dhinesh@gmail.com',
              avatar: '',
              isLoggedIn: true,
              authMethod: 'google' as const,
            },
          },
        }
      : undefined,
  });
  return { ...render(<Provider store={store}>{component}</Provider>), store };
};

describe('Epic 19 & Story 80.1: UserProfileModal & Isolated Friend Login', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    window.localStorage.clear();
    mockGetFirebaseClientAuth.mockReturnValue(null);
    mockSignOutFirebaseUser.mockResolvedValue(undefined);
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

  it('wires real Firebase Google Sign-In and Sign-Out when Firebase env is configured', async () => {
    const prevKey = process.env.NEXT_PUBLIC_FIREBASE_API_KEY;
    const prevDomain = process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN;
    const prevProj = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID;
    const prevApp = process.env.NEXT_PUBLIC_FIREBASE_APP_ID;

    process.env.NEXT_PUBLIC_FIREBASE_API_KEY = 'k';
    process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN = 'a.firebaseapp.com';
    process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID = 'p';
    process.env.NEXT_PUBLIC_FIREBASE_APP_ID = '1:1:web:1';

    mockSignInWithGoogleChef.mockResolvedValue({
      ok: true,
      idToken: 'tok_google',
      user: {
        id: 'uid_google_1',
        name: 'Cloud Chef',
        email: 'cloudchef@gmail.com',
        isLoggedIn: true,
        authMethod: 'google',
      },
    });
    mockLoadUserWorkspaceFromFirestore.mockResolvedValue({ ok: true, mode: 'cloud', data: null });
    mockSyncUserWorkspaceToFirestore.mockResolvedValue({ ok: true, mode: 'cloud' });

    try {
      const { store } = renderWithRedux(<UserProfileModal isOpen={true} onClose={jest.fn()} />);

      fireEvent.click(screen.getByText(/Switch \/ Add Friend Tester/i));
      const googleBtn = screen.getByRole('button', { name: /Sign in with Google/i });
      fireEvent.click(googleBtn);

      await screen.findByText('Cloud Chef');
      expect(mockSignInWithGoogleChef).toHaveBeenCalledTimes(1);
      expect(mockLoadUserWorkspaceFromFirestore).toHaveBeenCalledWith('uid_google_1');
      expect(mockSyncUserWorkspaceToFirestore).toHaveBeenCalled();
      expect(store.getState().recipe.currentUser.email).toBe('cloudchef@gmail.com');

      fireEvent.click(screen.getByRole('button', { name: /Log Out/i }));
      expect(mockSignOutFirebaseUser).toHaveBeenCalledTimes(1);
    } finally {
      process.env.NEXT_PUBLIC_FIREBASE_API_KEY = prevKey;
      process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN = prevDomain;
      process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID = prevProj;
      process.env.NEXT_PUBLIC_FIREBASE_APP_ID = prevApp;
    }
  });

  it('switches the app color theme via the Color Theme picker', () => {
    window.localStorage.clear();
    document.documentElement.removeAttribute('data-theme');
    renderWithRedux(<UserProfileModal isOpen={true} onClose={jest.fn()} />);

    const ivoryBtn = screen.getByRole('button', { name: /Madras Filter Ivory/i });
    fireEvent.click(ivoryBtn);
    expect(document.documentElement.getAttribute('data-theme')).toBe('ivory');
    expect(ivoryBtn).toHaveAttribute('aria-pressed', 'true');

    const emberBtn = screen.getByRole('button', { name: /Obsidian Chef Ember/i });
    fireEvent.click(emberBtn);
    expect(document.documentElement.getAttribute('data-theme')).toBeNull();
    expect(emberBtn).toHaveAttribute('aria-pressed', 'true');
  });

  it('shows latest commit summary on deployment badge when ?debug=1 is active', () => {
    window.history.replaceState({}, '', '/?debug=1');
    const prevMsg = process.env.NEXT_PUBLIC_BUILD_MESSAGE;
    const prevSha = process.env.NEXT_PUBLIC_BUILD_SHA;
    process.env.NEXT_PUBLIC_BUILD_SHA = '4034227';
    process.env.NEXT_PUBLIC_BUILD_MESSAGE = 'fix: allow any verified Google email';

    try {
      renderWithRedux(<UserProfileModal isOpen={true} onClose={jest.fn()} />);
      const badge = screen.getByTestId('deployment-version-badge');
      expect(badge).toHaveTextContent(/4034227/);
      expect(badge).toHaveTextContent(/Latest: fix: allow any verified Google email/i);

      expect(screen.queryByRole('dialog', { name: /Latest deployment details/i })).not.toBeInTheDocument();
      fireEvent.click(screen.getByRole('button', { name: /What 2 Cook v/i }));
      expect(screen.getByRole('dialog', { name: /Latest deployment details/i })).toHaveTextContent(
        'fix: allow any verified Google email'
      );
    } finally {
      process.env.NEXT_PUBLIC_BUILD_MESSAGE = prevMsg;
      process.env.NEXT_PUBLIC_BUILD_SHA = prevSha;
    }
  });
});
