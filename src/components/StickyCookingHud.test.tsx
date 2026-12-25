import '@testing-library/jest-dom';
import { render, screen, fireEvent, act } from '@testing-library/react';
import StickyCookingHud from './StickyCookingHud';

describe('Story 52: StickyCookingHud', () => {
  const originalScrollTo = window.scrollTo;

  beforeEach(() => {
    Object.defineProperty(window, 'scrollY', { value: 0, writable: true, configurable: true });
    window.scrollTo = jest.fn();
  });

  afterAll(() => {
    window.scrollTo = originalScrollTo;
  });

  it('stays unmounted at scrollY <= 240 and slides in when scrolled past header', () => {
    const onDecreaseYield = jest.fn();
    const onIncreaseYield = jest.fn();
    const onOpenFocusMode = jest.fn();

    render(
      <StickyCookingHud
        recipeName="Adai"
        versionName="Amma's Soft Version"
        targetYield={4}
        completedStepsCount={3}
        totalStepsCount={10}
        onDecreaseYield={onDecreaseYield}
        onIncreaseYield={onIncreaseYield}
        onOpenFocusMode={onOpenFocusMode}
      />
    );

    expect(screen.queryByTestId('sticky-cooking-hud')).not.toBeInTheDocument();

    act(() => {
      Object.defineProperty(window, 'scrollY', { value: 320, writable: true, configurable: true });
      window.dispatchEvent(new Event('scroll'));
    });

    expect(screen.getByTestId('sticky-cooking-hud')).toBeInTheDocument();
    expect(screen.getByText('Adai')).toBeInTheDocument();
    expect(screen.getByText('3/10')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Increase HUD yield/i }));
    expect(onIncreaseYield).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByRole('button', { name: /Decrease HUD yield/i }));
    expect(onDecreaseYield).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByRole('button', { name: /Focus/i }));
    expect(onOpenFocusMode).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByRole('button', { name: /Scroll to top/i }));
    expect(window.scrollTo).toHaveBeenCalledWith({ top: 0, behavior: 'smooth' });

    act(() => {
      Object.defineProperty(window, 'scrollY', { value: 100, writable: true, configurable: true });
      window.dispatchEvent(new Event('scroll'));
    });

    expect(screen.queryByTestId('sticky-cooking-hud')).not.toBeInTheDocument();
  });
});
