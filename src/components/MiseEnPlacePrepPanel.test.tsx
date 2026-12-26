import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import MiseEnPlacePrepPanel from './MiseEnPlacePrepPanel';
import { mockAdaiRecipe } from '@/lib/mockRecipe';

describe('Story 65: MiseEnPlacePrepPanel', () => {
  it('renders categorized GENERAL, INGREDIENTS, and EQUIPMENT sections with scaled quantities', () => {
    render(
      <MiseEnPlacePrepPanel
        recipe={mockAdaiRecipe}
        targetYield={8}
        spiceMultiplier={1}
        sweetMultiplier={1}
        unitSystem="metric"
        language="en"
        ingredientOverrides={{}}
        userPantryIngredientIds={['ing_raw_rice']}
      />
    );

    expect(screen.getByText('General')).toBeInTheDocument();
    expect(screen.getByText('Ingredients')).toBeInTheDocument();
    expect(screen.getByText('Equipment')).toBeInTheDocument();
    expect(screen.getByText(/8 servings/i)).toBeInTheDocument();
    expect(screen.getByText(/In pantry/i)).toBeInTheDocument();

    // Base yield is 4, so targetYield 8 doubles rice quantities
    expect(screen.getByText('Raw Rice')).toBeInTheDocument();
    expect(screen.getAllByText(/200 g|400 g/i).length).toBeGreaterThan(0);
  });

  it('tracks interactive readiness checkboxes and resets cleanly', () => {
    render(
      <MiseEnPlacePrepPanel
        recipe={mockAdaiRecipe}
        targetYield={4}
        spiceMultiplier={1}
        sweetMultiplier={1}
        unitSystem="metric"
        language="en"
        ingredientOverrides={{}}
        userPantryIngredientIds={[]}
      />
    );

    expect(screen.getByText(/^0\/\d+ ready$/)).toBeInTheDocument();
    const checkboxes = screen.getAllByRole('checkbox');
    fireEvent.click(checkboxes[0]);
    expect(screen.getByText(/^1\/\d+ ready$/)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Reset/i }));
    expect(screen.getByText(/^0\/\d+ ready$/)).toBeInTheDocument();
  });
});
