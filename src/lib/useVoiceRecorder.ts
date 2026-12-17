'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

const MAX_DURATION_SEC = 180; // 3-minute safety cap

export function pickSupportedAudioMimeType(): string {
  if (typeof window === 'undefined' || typeof MediaRecorder === 'undefined') {
    return 'audio/webm';
  }
  const candidates = [
    'audio/mp4',
    'audio/webm;codecs=opus',
    'audio/webm',
    'audio/ogg;codecs=opus',
  ];
  for (const mime of candidates) {
    if (typeof MediaRecorder.isTypeSupported === 'function' && MediaRecorder.isTypeSupported(mime)) {
      return mime;
    }
  }
  return 'audio/webm';
}

const blobToBase64 = (blob: Blob): Promise<string> =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      const base64 = result.includes(',') ? result.split(',')[1] : result;
      resolve(base64);
    };
    reader.onerror = () => reject(new Error('Failed to encode audio clip'));
    reader.readAsDataURL(blob);
  });

export function useVoiceRecorder() {
  const [isRecording, setIsRecording] = useState(false);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [mimeType, setMimeType] = useState<string>('audio/webm');
  const [error, setError] = useState<string | null>(null);
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [audioBase64, setAudioBase64] = useState<string | null>(null);

  const recorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<BlobPart[]>([]);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const audioUrlRef = useRef<string | null>(null);
  const recordingGenRef = useRef<number>(0);

  const isSupported =
    typeof window !== 'undefined' &&
    typeof navigator !== 'undefined' &&
    Boolean(navigator.mediaDevices?.getUserMedia) &&
    typeof MediaRecorder !== 'undefined';

  const cleanupStream = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
  }, []);

  // Unmount-only cleanup of active streams and object URLs
  useEffect(() => {
    return () => {
      cleanupStream();
      if (audioUrlRef.current) {
        URL.revokeObjectURL(audioUrlRef.current);
        audioUrlRef.current = null;
      }
    };
  }, [cleanupStream]);

  const stopRecording = useCallback(() => {
    if (recorderRef.current && recorderRef.current.state !== 'inactive') {
      recorderRef.current.stop();
    }
    setIsRecording(false);
    cleanupStream();
  }, [cleanupStream]);

  const startRecording = useCallback(async () => {
    if (isRecording) return;
    setError(null);
    if (!isSupported) {
      setError('Microphone recording is not supported in this browser.');
      return;
    }

    const gen = ++recordingGenRef.current;

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      const chosenMime = pickSupportedAudioMimeType();
      setMimeType(chosenMime);
      chunksRef.current = [];

      const recorder = new MediaRecorder(stream, { mimeType: chosenMime });
      recorderRef.current = recorder;

      recorder.ondataavailable = (event) => {
        if (event.data && event.data.size > 0) {
          chunksRef.current.push(event.data);
        }
      };

      recorder.onstop = async () => {
        if (gen !== recordingGenRef.current) return;
        const blob = new Blob(chunksRef.current, { type: chosenMime });
        if (audioUrlRef.current) {
          URL.revokeObjectURL(audioUrlRef.current);
        }
        const url = URL.createObjectURL(blob);
        audioUrlRef.current = url;
        setAudioBlob(blob);
        setAudioUrl(url);
        try {
          const b64 = await blobToBase64(blob);
          if (gen === recordingGenRef.current) {
            setAudioBase64(b64);
          }
        } catch {
          if (gen === recordingGenRef.current) {
            setAudioBase64(null);
          }
        }
      };

      recorder.start(250);
      setIsRecording(true);
      setElapsedSec(0);

      timerRef.current = setInterval(() => {
        setElapsedSec((prev) => {
          if (prev + 1 >= MAX_DURATION_SEC) {
            stopRecording();
            return MAX_DURATION_SEC;
          }
          return prev + 1;
        });
      }, 1000);
    } catch (err) {
      cleanupStream();
      setIsRecording(false);
      setError(
        err instanceof Error
          ? err.message
          : 'Microphone permission denied. Please allow mic access or use a sample prompt.'
      );
    }
  }, [cleanupStream, isRecording, isSupported, stopRecording]);

  const clearRecording = useCallback(() => {
    recordingGenRef.current += 1;
    if (audioUrlRef.current) {
      URL.revokeObjectURL(audioUrlRef.current);
      audioUrlRef.current = null;
    }
    setAudioBlob(null);
    setAudioUrl(null);
    setAudioBase64(null);
    setElapsedSec(0);
    setError(null);
  }, []);

  return {
    isSupported,
    isRecording,
    elapsedSec,
    mimeType,
    error,
    audioBlob,
    audioUrl,
    audioBase64,
    startRecording,
    stopRecording,
    clearRecording,
  };
}
