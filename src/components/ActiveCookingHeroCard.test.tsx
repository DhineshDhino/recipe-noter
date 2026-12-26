import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { Provider } from 'react-redux';
import { createStore } from '@/store/store';
import ActiveCookingHeroCard from './ActiveCookingHeroCard';
import { Recipe } from '@/lib/types';

const sampleRecipe: Recipe = {
  id: 'r_hero',
  name: 'Hero Test Dosa',
  baseYield: 4,
  versionHistory: [{ versionName: 'v1', timestamp: '2026-01-01T00:00:00Z' }],
  masterIngredients: [{ id: 'ing_oil', defaultName: 'Oil', translations: [] }],
  requiredEquipment: ['Tawa'],
  ratioGroups: [],
  prepBlocks: [
    {
      name: 'Prep',
      totalDurationInMinutes: 5,
      ingredients: [],
      steps: [
        { text: 'Stir batter gently until smooth', isCritical: false },
        { text: 'Rest batter briefly', duration: { value: 2, isYieldDependent: false }, isCritical: false },
      ],
    },
  ],
  passiveBlocks: [],
  cookBlocks: [
    {
      name: 'Roasting',
      totalDurationInMinutes: 4,
      ingredients: [],
      steps: [
        {
          text: 'Spread batter on hot tawa and drizzle oil',
          duration: { value: 3, isYieldDependent: false },
          heat: { intensity: 'High', precisionTemp: 190 },
          isCritical: true,
        },
      ],
    },
  ],
  pairings: [],
};

const renderWithStore = (phaseFilter: 'all' | 'prep' | 'passive' | 'cook' = 'all') => {
  const store = createStore(undefined, false);
  const view = render(
    <Provider store={store}>
      <ActiveCookingHeroCard recipe={sampleRecipe} phaseFilter={phaseFilter} targetYield={4} />
    </Provider>
  );
  return { store, ...view };
};

describe('Stories 66 & 67: ActiveCookingHeroCard', () => {
  it('collapses inactive steps into 1-line pills and advances on Complete & Next Step', () => {
    const { store } = renderWithStore('all');
    expect(screen.getByText(/Step 1 of 3/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Complete & Next Step/i }));
    expect(store.getState().recipe.activeExecutionStepIndex).toBe(1);
    expect(store.getState().recipe.completedStepIds['prep-0-0']).toBe(true);
    expect(screen.getByText(/Step 2 of 3/i)).toBeInTheDocument();
  });

  it('jumps directly to a collapsed pill step and displays heat gauge + timer scrubber', () => {
    const { store } = renderWithStore('all');
    fireEvent.click(screen.getByRole('button', { name: /Spread batter on hot tawa/i }));

    expect(store.getState().recipe.activeExecutionStepIndex).toBe(2);
    expect(screen.getByText(/Heat Level: High/i)).toBeInTheDocument();
    expect(screen.getByText('190°C')).toBeInTheDocument();
    expect(screen.getByTestId('hero-timer-readout')).toHaveTextContent('03:00');

    fireEvent.click(screen.getByRole('button', { name: /Start Timer/i }));
    expect(store.getState().recipe.activeTimers['timer_cook-0-0'].isRunning).toBe(true);

    const scrubber = screen.getByLabelText(/Timer scrubber/i);
    fireEvent.change(scrubber, { target: { value: '90' } });
    expect(store.getState().recipe.activeTimers['timer_cook-0-0'].remainingSeconds).toBe(90);
    expect(screen.getByTestId('hero-timer-readout')).toHaveTextContent('01:30');

    fireEvent.click(screen.getByRole('button', { name: /Pause Timer/i }));
    expect(store.getState().recipe.activeTimers['timer_cook-0-0'].isRunning).toBe(false);

    fireEvent.click(screen.getByRole('button', { name: /Reset/i }));
    expect(store.getState().recipe.activeTimers['timer_cook-0-0'].remainingSeconds).toBe(180);
  });
});
