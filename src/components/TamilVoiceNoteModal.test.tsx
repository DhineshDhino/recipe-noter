import '@testing-library/jest-dom';
import { render, screen, fireEvent, act, waitFor } from '@testing-library/react';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import TamilVoiceNoteModal from './TamilVoiceNoteModal';
import editorReducer from '@/store/editorSlice';
import recipeReducer from '@/store/recipeSlice';
import { mockFilterCoffeeRecipe, mockRavaUpmaRecipe } from '@/lib/mockRecipes';

const mockPush = jest.fn();
jest.mock('next/navigation', () => ({
  useRouter: () => ({
    push: mockPush,
  }),
}));

const renderWithRedux = (component: React.ReactElement) => {
  const store = configureStore({
    reducer: {
      editor: editorReducer,
      recipe: recipeReducer,
    },
  });
  return { ...render(<Provider store={store}>{component}</Provider>), store };
};

describe('Epic 13 & Story 84: Voice-to-Recipe AI Onboarding & MP3 Upload', () => {
  const originalFetch = global.fetch;

  beforeEach(() => {
    jest.clearAllMocks();
    window.localStorage.clear();
  });

  afterAll(() => {
    global.fetch = originalFetch;
  });

  it('renders recording trigger and audio upload button in initial step', () => {
    renderWithRedux(<TamilVoiceNoteModal isOpen={true} onClose={jest.fn()} />);

    expect(screen.getByText('Tamil Voice Note to Recipe AI')).toBeInTheDocument();
    expect(screen.getByText(/Record Tamil Audio Note/i)).toBeInTheDocument();
    expect(screen.getByText(/Upload Audio File/i)).toBeInTheDocument();
  });

  it('progresses to review state with dual-pane transcripts and confidence scoring', () => {
    jest.useFakeTimers();
    renderWithRedux(<TamilVoiceNoteModal isOpen={true} onClose={jest.fn()} />);

    const recordBtn = screen.getByText(/Record Tamil Audio Note/i);
    fireEvent.click(recordBtn);

    // Fast-forward recording timer + transcription spinner
    act(() => {
      jest.advanceTimersByTime(5000);
    });

    expect(screen.getByText(/Editable Spoken Transcript/i)).toBeInTheDocument();
    expect(screen.getByText(/Extracted Modular Recipe/i)).toBeInTheDocument();
    expect(screen.getByText(/98% AI Confidence/i)).toBeInTheDocument();
    expect(screen.getByText(/Ambiguity Detected & Resolved/i)).toBeInTheDocument();
    expect(screen.getByText(/Load Extracted Recipe in Studio/i)).toBeInTheDocument();

    jest.useRealTimers();
  });

  it('hydrates editor state and navigates to /editor on accepting draft', () => {
    jest.useFakeTimers();
    const { store } = renderWithRedux(<TamilVoiceNoteModal isOpen={true} onClose={jest.fn()} />);

    const recordBtn = screen.getByText(/Record Tamil Audio Note/i);
    fireEvent.click(recordBtn);

    act(() => {
      jest.advanceTimersByTime(5000);
    });

    const loadBtn = screen.getByText(/Load Extracted Recipe in Studio/i);
    fireEvent.click(loadBtn);

    expect(mockPush).toHaveBeenCalledWith('/editor');
    expect(store.getState().editor.recipeName).toBe('Adai');

    jest.useRealTimers();
  });

  it('processes consecutive MP3 uploads via /api/ai/voice-to-recipe and never gets stuck on Adai', async () => {
    global.fetch = jest
      .fn()
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          ok: true,
          mode: 'live',
          provider: 'Combo 2: Groq Whisper + Converter + GPT-OSS 120B',
          confidence: 96,
          tamilTranscript: '1 டம்ளர் பால் காபி',
          tanglishTranscript: '1 tumbler milk filter coffee',
          ambiguityNote: 'Resolved 1 tumbler -> 200 ml',
          recipe: mockFilterCoffeeRecipe,
        }),
      })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          ok: true,
          mode: 'live',
          provider: 'Combo 2: Groq Whisper + Converter + GPT-OSS 120B',
          confidence: 95,
          tamilTranscript: '1 உழக்கு ரவை உப்புமா',
          tanglishTranscript: '1 ulakku rava upma',
          ambiguityNote: 'Resolved 1 ulakku -> 336 ml',
          recipe: mockRavaUpmaRecipe,
        }),
      }) as jest.Mock;

    const { store } = renderWithRedux(<TamilVoiceNoteModal isOpen={true} onClose={jest.fn()} />);
    const fileInput = screen.getByTestId('voice-audio-file-input') as HTMLInputElement;

    const mp3One = new File(['coffee-audio'], 'filter_coffee.mp3', { type: 'audio/mpeg' });
    fireEvent.change(fileInput, { target: { files: [mp3One] } });

    await waitFor(() => {
      expect(screen.getByText('Madras Filter Coffee')).toBeInTheDocument();
    });
    expect(screen.getByText('filter_coffee.mp3')).toBeInTheDocument();

    const mp3Two = new File(['upma-audio'], 'rava_upma.mp3', { type: 'audio/mpeg' });
    fireEvent.change(fileInput, { target: { files: [mp3Two] } });

    await waitFor(() => {
      expect(screen.getByText('Quick Rava Upma')).toBeInTheDocument();
    });
    expect(screen.getByText('rava_upma.mp3')).toBeInTheDocument();
    expect(screen.getByTestId('extraction-completeness-panel')).toBeInTheDocument();

    fireEvent.click(screen.getByText(/Load Extracted Recipe in Studio/i));
    expect(store.getState().editor.recipeName).toBe('Quick Rava Upma');
    expect(mockPush).toHaveBeenCalledWith('/editor');
  });

  it('shows an actionable error instead of fake Adai when extraction API fails', async () => {
    global.fetch = jest.fn().mockResolvedValue({
      ok: false,
      status: 401,
      json: async () => ({ ok: false, error: 'Missing Authorization Bearer token' }),
    }) as jest.Mock;

    renderWithRedux(<TamilVoiceNoteModal isOpen={true} onClose={jest.fn()} />);
    const fileInput = screen.getByTestId('voice-audio-file-input') as HTMLInputElement;
    fireEvent.change(fileInput, {
      target: { files: [new File(['mp3'], 'rasam.mp3', { type: 'audio/mpeg' })] },
    });

    await waitFor(() => {
      expect(screen.getByText(/Missing Authorization Bearer token/i)).toBeInTheDocument();
    });
    expect(screen.queryByText(/Extracted Modular Recipe/i)).not.toBeInTheDocument();
  });
});
