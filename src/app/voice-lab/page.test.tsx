import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { Provider } from 'react-redux';
import { createStore } from '@/store/store';
import VoiceLabPage from './page';
import { runVoiceBenchmarkPipelines } from '@/lib/ai/benchmarkPipelines';

const mockPush = jest.fn();

jest.mock('next/navigation', () => ({
  useRouter: () => ({ push: mockPush }),
}));

describe('Story 87 & 88: /voice-lab Blind Benchmarking Arena', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    window.localStorage.clear();
  });

  it('renders prompt cards, runs 3-combo blind benchmark, reveals models on vote, and opens Studio', async () => {
    const mockResults = await runVoiceBenchmarkPipelines({
      promptId: 'prompt_adai',
      transcriptHint: '2 aazhakku pacha arisi, 1 sittigai perungayam',
    });

    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        ok: true,
        results: mockResults,
      }),
    }) as jest.Mock;

    const store = createStore(undefined, false);
    render(
      <Provider store={store}>
        <VoiceLabPage />
      </Provider>
    );

    expect(screen.getByText(/Tamil Voice AI Benchmarking Lab/i)).toBeInTheDocument();

    const runBtn = screen.getByRole('button', { name: /Run 3-Combo Benchmark/i });
    fireEvent.click(runBtn);

    await waitFor(() => {
      expect(screen.getByText('Option A')).toBeInTheDocument();
      expect(screen.getByText('Option B')).toBeInTheDocument();
      expect(screen.getByText('Option C')).toBeInTheDocument();
    });

    // Model names should be hidden while in blind mode prior to voting
    expect(screen.queryByText('Combo 1: Gemini 2.5 Flash Direct')).not.toBeInTheDocument();

    // Pick Option A as winner and submit rating
    fireEvent.click(screen.getByRole('button', { name: /Pick Option A as Winner/i }));
    fireEvent.click(screen.getByRole('button', { name: /Submit Rating & Reveal Models/i }));

    await waitFor(() => {
      expect(screen.getByText('Combo 1: Gemini 2.5 Flash Direct')).toBeInTheDocument();
      expect(screen.getByText(/Evaluation saved to Voice Lab Leaderboard/i)).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole('button', { name: /Open Winner in Studio/i }));
    expect(mockPush).toHaveBeenCalledWith('/editor');
  });
});
