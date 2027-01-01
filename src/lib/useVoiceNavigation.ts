'use client';

import { useState, useEffect, useCallback, useRef } from 'react';

export type VoiceCommandAction =
  | 'next'
  | 'previous'
  | 'complete'
  | 'startTimer'
  | 'pauseTimer'
  | 'setCustomTimer';

export interface ParsedVoiceCommand {
  matched: boolean;
  action: VoiceCommandAction | null;
  reason?: 'missing_wake_word' | 'unknown_command';
  wakePhraseUsed?: string;
  timerMinutes?: number;
  timerLabel?: string;
}

const escapeRegex = (value: string) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export function getWakeWordAliases(wakeWord: string): string[] {
  const normalized = wakeWord.trim().toLowerCase() || 'chef';
  const aliases = new Set<string>([normalized]);
  if (normalized.includes('sous')) {
    aliases.add(normalized.replace(/\bsous\b/g, 'so'));
    aliases.add(normalized.replace(/\bsous\b/g, 'sue'));
    aliases.add(normalized.replace(/\bsous\b/g, 'sauce'));
  }
  return Array.from(aliases).sort((a, b) => b.length - a.length);
}

/**
 * Strictly requires the configured wake word (e.g., "Chef", "Sous Chef")
 * before dispatching any Focus Mode command so bare words in ambient
 * kitchen conversation ("next", "done") never trigger accidental skips.
 */
export function parseVoiceCommand(
  rawTranscript: string,
  wakeWord: string = 'Chef'
): ParsedVoiceCommand {
  const normalized = rawTranscript
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  if (!normalized) {
    return { matched: false, action: null, reason: 'unknown_command' };
  }

  const aliases = getWakeWordAliases(wakeWord);
  let matchedAlias: string | undefined;
  let remainder = normalized;

  for (const alias of aliases) {
    const regex = new RegExp(`(?:^|\\s)(?:(?:hey|ok|okay|hi)\\s+)?(${escapeRegex(alias)})(?:\\s|$)`, 'i');
    const hit = normalized.match(regex);
    if (hit) {
      matchedAlias = hit[1];
      remainder = normalized.replace(hit[0], ' ').replace(/\s+/g, ' ').trim();
      break;
    }
  }

  if (!matchedAlias) {
    return { matched: false, action: null, reason: 'missing_wake_word' };
  }

  const customTimerMatch = remainder.match(
    /(?:set\s+)?timer\s+(?:for\s+)?(\d+)\s*(?:min|mins|minute|minutes)(?:\s+for\s+(.+))?/i
  );
  if (customTimerMatch) {
    const mins = Math.max(1, Math.min(180, parseInt(customTimerMatch[1], 10) || 1));
    const label = customTimerMatch[2]?.trim();
    return {
      matched: true,
      action: 'setCustomTimer',
      wakePhraseUsed: matchedAlias,
      timerMinutes: mins,
      ...(label ? { timerLabel: label } : {}),
    };
  }

  if (
    remainder.includes('start timer') ||
    remainder.includes('play timer') ||
    remainder.includes('timer start') ||
    remainder.includes('begin timer')
  ) {
    return { matched: true, action: 'startTimer', wakePhraseUsed: matchedAlias };
  }

  if (
    remainder.includes('pause timer') ||
    remainder.includes('stop timer') ||
    remainder === 'pause' ||
    remainder.includes('pause ')
  ) {
    return { matched: true, action: 'pauseTimer', wakePhraseUsed: matchedAlias };
  }

  if (
    remainder.includes('complete') ||
    remainder.includes('done') ||
    remainder.includes('mudithu') ||
    remainder.includes('finished') ||
    remainder.includes('finish')
  ) {
    return { matched: true, action: 'complete', wakePhraseUsed: matchedAlias };
  }

  if (
    remainder.includes('next') ||
    remainder.includes('forward') ||
    remainder.includes('continue') ||
    remainder.includes('adutha')
  ) {
    return { matched: true, action: 'next', wakePhraseUsed: matchedAlias };
  }

  if (
    remainder.includes('previous') ||
    remainder.includes('prev') ||
    remainder.includes('back') ||
    remainder.includes('munnadi')
  ) {
    return { matched: true, action: 'previous', wakePhraseUsed: matchedAlias };
  }

  return {
    matched: false,
    action: null,
    reason: 'unknown_command',
    wakePhraseUsed: matchedAlias,
  };
}

interface VoiceNavigationProps {
  onNext?: () => void;
  onPrevious?: () => void;
  onComplete?: () => void;
  onStartTimer?: () => void;
  onPauseTimer?: () => void;
  onSetCustomTimer?: (minutes: number, label?: string) => void;
  wakeWord?: string;
  enabled?: boolean;
}

export function useVoiceNavigation({
  onNext,
  onPrevious,
  onComplete,
  onStartTimer,
  onPauseTimer,
  onSetCustomTimer,
  wakeWord = 'Chef',
  enabled = true,
}: VoiceNavigationProps) {
  const [isListening, setIsListening] = useState(false);
  const [lastCommand, setLastCommand] = useState<string>('');
  const [lastStatus, setLastStatus] = useState<'idle' | 'executed' | 'missing_wake_word' | 'unknown_command'>('idle');
  const [isSupported, setIsSupported] = useState(false);
  const recognitionRef = useRef<any>(null);
  const wakeWordRef = useRef(wakeWord);
  const callbacksRef = useRef({
    onNext,
    onPrevious,
    onComplete,
    onStartTimer,
    onPauseTimer,
    onSetCustomTimer,
  });

  useEffect(() => {
    wakeWordRef.current = wakeWord;
  }, [wakeWord]);

  useEffect(() => {
    callbacksRef.current = {
      onNext,
      onPrevious,
      onComplete,
      onStartTimer,
      onPauseTimer,
      onSetCustomTimer,
    };
  }, [onNext, onPrevious, onComplete, onStartTimer, onPauseTimer, onSetCustomTimer]);

  useEffect(() => {
    if (typeof window === 'undefined' || !enabled) return;
    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (SpeechRecognition) {
      setIsSupported(true);
      const recognition = new SpeechRecognition();
      recognition.continuous = true;
      recognition.interimResults = false;
      recognition.lang = 'en-US';

      recognition.onresult = (event: any) => {
        const lastIndex = event.results.length - 1;
        const transcript = event.results[lastIndex][0].transcript.trim();
        setLastCommand(transcript);

        const parsed = parseVoiceCommand(transcript, wakeWordRef.current);
        if (!parsed.matched || !parsed.action) {
          setLastStatus(parsed.reason || 'unknown_command');
          return;
        }

        setLastStatus('executed');
        if (parsed.action === 'next') {
          callbacksRef.current.onNext?.();
        } else if (parsed.action === 'previous') {
          callbacksRef.current.onPrevious?.();
        } else if (parsed.action === 'complete') {
          callbacksRef.current.onComplete?.();
        } else if (parsed.action === 'startTimer') {
          callbacksRef.current.onStartTimer?.();
        } else if (parsed.action === 'pauseTimer') {
          callbacksRef.current.onPauseTimer?.();
        } else if (parsed.action === 'setCustomTimer' && parsed.timerMinutes) {
          callbacksRef.current.onSetCustomTimer?.(parsed.timerMinutes, parsed.timerLabel);
        }
      };

      recognition.onerror = () => {
        setIsListening(false);
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current = recognition;
      return () => {
        try {
          recognition.stop();
        } catch {
          // Ignore already stopped error
        }
      };
    }
  }, [enabled]);

  const startListening = useCallback(() => {
    if (!recognitionRef.current || isListening) return;
    try {
      recognitionRef.current.start();
      setIsListening(true);
    } catch (err) {
      console.warn('SpeechRecognition start failed', err);
    }
  }, [isListening]);

  const stopListening = useCallback(() => {
    if (!recognitionRef.current || !isListening) return;
    try {
      recognitionRef.current.stop();
      setIsListening(false);
    } catch (err) {
      console.warn('SpeechRecognition stop failed', err);
    }
  }, [isListening]);

  const toggleListening = useCallback(() => {
    if (isListening) {
      stopListening();
    } else {
      startListening();
    }
  }, [isListening, startListening, stopListening]);

  return {
    isListening,
    lastCommand,
    lastStatus,
    isSupported,
    startListening,
    stopListening,
    toggleListening,
  };
}
