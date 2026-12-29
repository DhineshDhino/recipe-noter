import '@testing-library/jest-dom';
import { render, screen, fireEvent } from '@testing-library/react';
import StudioFastStart from './StudioFastStart';

describe('StudioFastStart (Story 96)', () => {
  it('renders all 3 fast-start paths with >= 44px touch targets', () => {
    render(
      <StudioFastStart
        onOpenVoiceModal={jest.fn()}
        onApplyParsedDraft={jest.fn()}
        onDismiss={jest.fn()}
      />
    );

    const voiceBtn = screen.getByRole('button', { name: /Record \/ Upload Tamil Voice/i });
    const pasteBtn = screen.getByRole('button', { name: /Paste Text Recipe/i });
    const blankBtn = screen.getByRole('button', { name: /Blank Recipe Builder/i });

    expect(voiceBtn).toBeInTheDocument();
    expect(pasteBtn).toBeInTheDocument();
    expect(blankBtn).toBeInTheDocument();

    expect(voiceBtn.className).toContain('min-h-[44px]');
    expect(pasteBtn.className).toContain('min-h-[44px]');
    expect(blankBtn.className).toContain('min-h-[44px]');
  });

  it('invokes onOpenVoiceModal and onDismiss callbacks cleanly', () => {
    const onOpenVoiceModal = jest.fn();
    const onDismiss = jest.fn();

    render(
      <StudioFastStart
        onOpenVoiceModal={onOpenVoiceModal}
        onApplyParsedDraft={jest.fn()}
        onDismiss={onDismiss}
      />
    );

    fireEvent.click(screen.getByRole('button', { name: /Record \/ Upload Tamil Voice/i }));
    expect(onOpenVoiceModal).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByRole('button', { name: /Blank Recipe Builder/i }));
    expect(onDismiss).toHaveBeenCalledTimes(1);
  });

  it('expands paste textarea, fills sample on "Try sample", and applies parsed draft', () => {
    const onApplyParsedDraft = jest.fn();

    render(
      <StudioFastStart
        onOpenVoiceModal={jest.fn()}
        onApplyParsedDraft={onApplyParsedDraft}
        onDismiss={jest.fn()}
      />
    );

    // Initially collapsed
    expect(screen.queryByLabelText(/Paste recipe text/i)).not.toBeInTheDocument();

    // Expand paste path
    fireEvent.click(screen.getByRole('button', { name: /Paste Text Recipe/i }));
    const textarea = screen.getByLabelText(/Paste recipe text/i) as HTMLTextAreaElement;
    expect(textarea).toBeInTheDocument();

    const parseBtn = screen.getByRole('button', { name: /Parse into Recipe Builder/i });
    expect(parseBtn).toBeDisabled();
    expect(parseBtn.className).toContain('min-h-[44px]');

    // Fill sample
    const sampleBtn = screen.getByRole('button', { name: /Try sample/i });
    expect(sampleBtn.className).toContain('min-h-[44px]');
    fireEvent.click(sampleBtn);
    expect(textarea.value).toContain('Crispy Onion Rava Dosa');
    expect(parseBtn).not.toBeDisabled();

    // Click Parse into Recipe Builder
    fireEvent.click(parseBtn);
    expect(onApplyParsedDraft).toHaveBeenCalledTimes(1);
    const parsedArg = onApplyParsedDraft.mock.calls[0][0];
    expect(parsedArg.recipeName).toBe('Crispy Onion Rava Dosa');
    expect(parsedArg.baseYield).toBe(3);
    expect(parsedArg.masterIngredients.length).toBeGreaterThanOrEqual(5);
    expect(parsedArg.prepSteps.length).toBeGreaterThanOrEqual(1);
    expect(parsedArg.cookSteps.length).toBeGreaterThanOrEqual(1);
  });

  it('parses custom pasted text entered by user', () => {
    const onApplyParsedDraft = jest.fn();

    render(
      <StudioFastStart
        onOpenVoiceModal={jest.fn()}
        onApplyParsedDraft={onApplyParsedDraft}
        onDismiss={jest.fn()}
      />
    );

    fireEvent.click(screen.getByRole('button', { name: /Paste Text Recipe/i }));
    const textarea = screen.getByLabelText(/Paste recipe text/i);
    fireEvent.change(textarea, {
      target: {
        value: 'Ginger Tea\nServes 2\n\nIngredients:\n2 cups milk\n1 tsp tea powder\n\nMethod:\nBoil milk with tea powder for 5 mins.',
      },
    });

    fireEvent.click(screen.getByRole('button', { name: /Parse into Recipe Builder/i }));
    expect(onApplyParsedDraft).toHaveBeenCalledWith(
      expect.objectContaining({
        recipeName: 'Ginger Tea',
        baseYield: 2,
      })
    );
  });
});
