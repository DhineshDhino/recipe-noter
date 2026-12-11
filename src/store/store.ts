import { configureStore, combineReducers } from '@reduxjs/toolkit';
import recipeReducer from './recipeSlice';
import editorReducer from './editorSlice';
import { loadPersistedState, persistenceMiddleware } from './persistence';

const rootReducer = combineReducers({
  recipe: recipeReducer,
  editor: editorReducer,
});

/**
 * `preload` defaults to true (tests/tools). The app singleton below starts from slice defaults so the
 * first client render matches SSR; persisted state is applied after mount in StoreProvider.
 */
export const createStore = (initial?: any, preload: boolean = true) =>
  configureStore({
    reducer: rootReducer,
    preloadedState: initial || (preload ? loadPersistedState() : undefined),
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware().concat(persistenceMiddleware),
  });

export const store = createStore(undefined, false);

export type RootState = ReturnType<typeof rootReducer>;
export type AppDispatch = typeof store.dispatch;
