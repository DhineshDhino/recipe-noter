import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import HomeFeatureMatrix from './HomeFeatureMatrix';

describe('Story 89 & 90: HomeFeatureMatrix', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('expands by default for first-timers with Mission, Vision, and ranked features', () => {
    render(<HomeFeatureMatrix />);

    expect(screen.getByText(/Why What 2 Cook Exists/i)).toBeInTheDocument();
    expect(screen.getByText(/Our Mission/i)).toBeInTheDocument();
    expect(screen.getByText(/Our Vision/i)).toBeInTheDocument();
    expect(screen.getByText(/Tamil Voice AI Lab & Leaderboard/i)).toBeInTheDocument();
    expect(screen.getByText(/Smart "What to Cook" Engine/i)).toBeInTheDocument();
  });

  it('filters features by category tab', () => {
    render(<HomeFeatureMatrix />);

    fireEvent.click(screen.getByRole('tab', { name: 'AI & Voice' }));
    expect(screen.getByText(/Tamil Voice AI Lab & Leaderboard/i)).toBeInTheDocument();
    expect(screen.queryByText(/Smart Grocery List Aggregator/i)).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('tab', { name: 'All Features' }));
    expect(screen.getByText(/Smart Grocery List Aggregator/i)).toBeInTheDocument();
  });

  it('persists collapse state in localStorage and expands back on click', () => {
    render(<HomeFeatureMatrix />);

    fireEvent.click(screen.getByRole('button', { name: /Hide Overview/i }));
    expect(window.localStorage.getItem('what2cook_home_overview_collapsed_v1')).toBe('true');
    expect(screen.getByRole('button', { name: /Explore Features/i })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Explore Features/i }));
    expect(window.localStorage.getItem('what2cook_home_overview_collapsed_v1')).toBe('false');
    expect(screen.getByText(/Why What 2 Cook Exists/i)).toBeInTheDocument();
  });

  it('triggers in-page Focus Mode and Grocery List callbacks', () => {
    const onOpenFocusMode = jest.fn();
    const onOpenGroceryList = jest.fn();

    render(
      <HomeFeatureMatrix
        onOpenFocusMode={onOpenFocusMode}
        onOpenGroceryList={onOpenGroceryList}
      />
    );

    fireEvent.click(screen.getByRole('button', { name: /Start Guided Cooking/i }));
    expect(onOpenFocusMode).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByRole('button', { name: /Open Grocery List/i }));
    expect(onOpenGroceryList).toHaveBeenCalledTimes(1);
  });

  it('switches to Manual QA tab, tracks checkoffs in localStorage, and resets cleanly', () => {
    const onOpenFocusMode = jest.fn();
    render(<HomeFeatureMatrix onOpenFocusMode={onOpenFocusMode} />);

    fireEvent.click(screen.getByRole('tab', { name: /Manual QA/i }));
    expect(screen.getByLabelText('Manual Testing Checklist')).toBeInTheDocument();
    expect(screen.getByText(/0\/4 verified/i)).toBeInTheDocument();
    expect(screen.getByText(/iOS Safari Mic/i)).toBeInTheDocument();

    const checkboxes = screen.getAllByRole('checkbox');
    fireEvent.click(checkboxes[0]);
    expect(screen.getByText(/1\/4 verified/i)).toBeInTheDocument();
    expect(window.localStorage.getItem('what2cook_manual_qa_checked_v1')).toContain('mq-ios-mic-and-chimes');

    fireEvent.click(screen.getByRole('button', { name: /Test Focus Mode/i }));
    expect(onOpenFocusMode).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByRole('button', { name: /Reset Checks/i }));
    expect(screen.getByText(/0\/4 verified/i)).toBeInTheDocument();
  });
});
