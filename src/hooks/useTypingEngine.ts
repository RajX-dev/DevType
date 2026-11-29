import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  evaluateTyping,
  getEnterInsertSlice,
  getLineIndexAtOffset,
  getTabInsertSlice,
  normalizeCode,
} from '@/lib/metrics';
import type { CodeSnippet } from '@/types/snippet';
import type { TestDuration, TestStatus, TypingStats } from '@/types/telemetry';

const IGNORED_KEYS = new Set([
  'Shift',
  'Control',
  'Alt',
  'Meta',
  'CapsLock',
  'NumLock',
  'ScrollLock',
  'Insert',
  'Delete',
  'Home',
  'End',
  'PageUp',
  'PageDown',
  'ContextMenu',
  'Pause',
  'Dead',
  'Process',
  'Unidentified',
]);

export interface UseTypingEngineOptions {
  snippet: CodeSnippet;
  duration: TestDuration;
  smartIndent: boolean;
  onComplete?: (stats: TypingStats, completedFullSnippet: boolean) => void;
}

export interface UseTypingEngineResult {
  status: TestStatus;
  typedText: string;
  targetCode: string;
  timeLeft: number;
  elapsedMs: number;
  stats: TypingStats;
  activeLineIndex: number;
  start: () => void;
  reset: () => void;
  handleKeyDown: (e: React.KeyboardEvent<HTMLElement>) => void;
}

export function useTypingEngine({
  snippet,
  duration,
  smartIndent,
  onComplete,
}: UseTypingEngineOptions): UseTypingEngineResult {
  const targetCode = useMemo(() => normalizeCode(snippet.code), [snippet.code]);

  const [status, setStatus] = useState<TestStatus>('idle');
  const [typedText, setTypedText] = useState('');
  const [timeLeft, setTimeLeft] = useState<number>(duration);
  const [elapsedMs, setElapsedMs] = useState<number>(0);

  // Synchronous refs keep rapid burst typing immune to stale React closures
  const statusRef = useRef<TestStatus>('idle');
  const typedTextRef = useRef<string>('');
  const startedAtRef = useRef<number | null>(null);
  const completedRunRef = useRef<boolean>(false);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  const reset = useCallback(() => {
    startedAtRef.current = null;
    completedRunRef.current = false;
    statusRef.current = 'idle';
    typedTextRef.current = '';
    setStatus('idle');
    setTypedText('');
    setTimeLeft(duration);
    setElapsedMs(0);
  }, [duration]);

  useEffect(() => {
    reset();
  }, [snippet.id, duration, reset]);

  const finalizeRun = useCallback(
    (finalTyped: string, finalElapsedMs: number, completedFullSnippet: boolean) => {
      if (completedRunRef.current) return;
      completedRunRef.current = true;
      statusRef.current = 'finished';
      setStatus('finished');
      setElapsedMs(finalElapsedMs);
      const finalStats = evaluateTyping(targetCode, finalTyped, finalElapsedMs);
      onCompleteRef.current?.(finalStats, completedFullSnippet);
    },
    [targetCode]
  );

  const start = useCallback(() => {
    if (statusRef.current === 'running' || statusRef.current === 'finished') return;
    startedAtRef.current = Date.now();
    completedRunRef.current = false;
    statusRef.current = 'running';
    setStatus('running');
    setTimeLeft(duration);
    setElapsedMs(0);
  }, [duration]);

  useEffect(() => {
    if (status !== 'running') return;

    const tick = window.setInterval(() => {
      if (startedAtRef.current === null || statusRef.current !== 'running') return;
      const nowElapsed = Date.now() - startedAtRef.current;

      if (duration > 0) {
        const remaining = Math.max(0, duration - Math.floor(nowElapsed / 1000));
        setTimeLeft(remaining);
        if (nowElapsed >= duration * 1000) {
          setTimeLeft(0);
          finalizeRun(typedTextRef.current, duration * 1000, false);
          return;
        }
      }

      setElapsedMs(nowElapsed);
    }, 100);

    return () => window.clearInterval(tick);
  }, [status, duration, finalizeRun]);

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLElement>) => {
      if (e.ctrlKey || e.metaKey || e.altKey || e.key === 'F5' || e.key === 'F12') {
        return;
      }

      if (e.key === 'Escape') {
        e.preventDefault();
        reset();
        return;
      }

      if (statusRef.current === 'finished') {
        return;
      }

      if (IGNORED_KEYS.has(e.key) || e.key.startsWith('Arrow') || /^F\d{1,2}$/.test(e.key)) {
        return;
      }

      if (e.key === 'Backspace') {
        e.preventDefault();
        if (statusRef.current !== 'running' || typedTextRef.current.length === 0) return;
        const nextTyped = typedTextRef.current.slice(0, -1);
        typedTextRef.current = nextTyped;
        setTypedText(nextTyped);
        if (startedAtRef.current !== null) {
          setElapsedMs(Date.now() - startedAtRef.current);
        }
        return;
      }

      const currentTyped = typedTextRef.current;
      let insertSlice: string | null = null;
      if (e.key === 'Enter') {
        insertSlice = getEnterInsertSlice(targetCode, currentTyped.length, smartIndent);
      } else if (e.key === 'Tab') {
        insertSlice = getTabInsertSlice(targetCode, currentTyped.length);
      } else if (e.key.length === 1) {
        insertSlice = e.key;
      }

      if (insertSlice === null) {
        return;
      }

      e.preventDefault();

      let currentElapsed = 0;
      if (statusRef.current === 'idle') {
        const now = Date.now();
        startedAtRef.current = now;
        completedRunRef.current = false;
        statusRef.current = 'running';
        setStatus('running');
        setTimeLeft(duration);
      } else if (startedAtRef.current !== null) {
        currentElapsed = Date.now() - startedAtRef.current;
      }

      const nextTyped = (currentTyped + insertSlice).slice(0, targetCode.length);
      typedTextRef.current = nextTyped;
      setTypedText(nextTyped);
      setElapsedMs(currentElapsed);

      if (nextTyped.length >= targetCode.length) {
        const completionElapsed =
          startedAtRef.current !== null ? Math.max(1, Date.now() - startedAtRef.current) : 1;
        finalizeRun(nextTyped, completionElapsed, true);
      }
    },
    [duration, finalizeRun, reset, smartIndent, targetCode]
  );

  const stats = useMemo(
    () => evaluateTyping(targetCode, typedText, elapsedMs),
    [targetCode, typedText, elapsedMs]
  );

  const activeLineIndex = useMemo(
    () => getLineIndexAtOffset(targetCode, typedText.length),
    [targetCode, typedText.length]
  );

  return {
    status,
    typedText,
    targetCode,
    timeLeft,
    elapsedMs,
    stats,
    activeLineIndex,
    start,
    reset,
    handleKeyDown,
  };
}
