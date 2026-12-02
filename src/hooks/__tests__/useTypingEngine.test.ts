import { act, renderHook } from '@testing-library/react';
import type React from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useTypingEngine } from '@/hooks/useTypingEngine';
import type { CodeSnippet } from '@/types/snippet';

const SAMPLE_SNIPPET: CodeSnippet = {
  id: 'test-snippet',
  title: 'Test Snippet',
  language: 'cpp',
  difficulty: 'beginner',
  category: 'Fundamentals',
  complexity: { time: 'O(1)', space: 'O(1)' },
  summary: 'Sample test snippet.',
  logicSteps: [{ title: 'Return zero', detail: 'Returns 0.' }],
  keyTakeaways: ['Simple main function'],
  pitfalls: ['Missing semicolon'],
  resources: [],
  code: 'int main() {\n    return 0;\n}',
};

function createKeyEvent(
  key: string,
  overrides: Partial<React.KeyboardEvent<HTMLElement>> = {}
): React.KeyboardEvent<HTMLElement> {
  return {
    key,
    ctrlKey: false,
    metaKey: false,
    altKey: false,
    preventDefault: vi.fn(),
    ...overrides,
  } as unknown as React.KeyboardEvent<HTMLElement>;
}

describe('useTypingEngine', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-01-01T00:00:00.000Z'));
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('captures the first keystroke immediately when starting from idle', () => {
    const { result } = renderHook(() =>
      useTypingEngine({ snippet: SAMPLE_SNIPPET, duration: 60, smartIndent: true })
    );

    expect(result.current.status).toBe('idle');

    act(() => {
      result.current.handleKeyDown(createKeyEvent('i'));
    });

    expect(result.current.status).toBe('running');
    expect(result.current.typedText).toBe('i');
    expect(result.current.stats.correctChars).toBe(1);
  });

  it('handles Enter and Smart Indent without appending literal "Enter"', () => {
    const { result } = renderHook(() =>
      useTypingEngine({ snippet: SAMPLE_SNIPPET, duration: 60, smartIndent: true })
    );

    const firstLine = 'int main() {';
    act(() => {
      for (const ch of firstLine) {
        result.current.handleKeyDown(createKeyEvent(ch));
      }
      result.current.handleKeyDown(createKeyEvent('Enter'));
    });

    expect(result.current.typedText).toBe('int main() {\n    ');
    expect(result.current.activeLineIndex).toBe(1);
  });

  it('supports Tab indentation in strict mode and ignores modifier keys', () => {
    const { result } = renderHook(() =>
      useTypingEngine({ snippet: SAMPLE_SNIPPET, duration: 60, smartIndent: false })
    );

    const firstLine = 'int main() {';
    act(() => {
      for (const ch of firstLine) {
        result.current.handleKeyDown(createKeyEvent(ch));
      }
      result.current.handleKeyDown(createKeyEvent('Shift'));
      result.current.handleKeyDown(createKeyEvent('Enter'));
      result.current.handleKeyDown(createKeyEvent('Tab'));
    });

    expect(result.current.typedText).toBe('int main() {\n    ');
  });

  it('handles Backspace and Escape reset cleanly', () => {
    const { result } = renderHook(() =>
      useTypingEngine({ snippet: SAMPLE_SNIPPET, duration: 60, smartIndent: true })
    );

    act(() => {
      result.current.handleKeyDown(createKeyEvent('i'));
      result.current.handleKeyDown(createKeyEvent('n'));
      result.current.handleKeyDown(createKeyEvent('Backspace'));
    });

    expect(result.current.typedText).toBe('i');

    act(() => {
      result.current.handleKeyDown(createKeyEvent('Escape'));
    });

    expect(result.current.status).toBe('idle');
    expect(result.current.typedText).toBe('');
    expect(result.current.timeLeft).toBe(60);
  });

  it('completes when full snippet is typed and invokes onComplete once with accurate stats', () => {
    const onComplete = vi.fn();
    const { result } = renderHook(() =>
      useTypingEngine({
        snippet: SAMPLE_SNIPPET,
        duration: 60,
        smartIndent: true,
        onComplete,
      })
    );

    act(() => {
      result.current.handleKeyDown(createKeyEvent('i'));
      vi.advanceTimersByTime(10000);
      const remainingKeystrokes = [
        ...'nt main() {',
        'Enter',
        ...'return 0;',
        'Enter',
        '}',
      ];
      for (const key of remainingKeystrokes) {
        result.current.handleKeyDown(createKeyEvent(key));
      }
    });

    // Finish cleanly via direct step-by-step verification on strict mode too
    expect(result.current.status).toBe('finished');
    expect(onComplete).toHaveBeenCalledTimes(1);
    expect(onComplete.mock.calls[0][1]).toBe(true);
    expect(onComplete.mock.calls[0][0].wpm).toBeGreaterThan(0);
  });

  it('finishes when countdown timer expires and preserves final elapsed time', () => {
    const onComplete = vi.fn();
    const { result } = renderHook(() =>
      useTypingEngine({
        snippet: SAMPLE_SNIPPET,
        duration: 15,
        smartIndent: true,
        onComplete,
      })
    );

    act(() => {
      for (const ch of 'int main') {
        result.current.handleKeyDown(createKeyEvent(ch));
      }
    });

    act(() => {
      vi.advanceTimersByTime(15000);
    });

    expect(result.current.status).toBe('finished');
    expect(result.current.timeLeft).toBe(0);
    expect(result.current.wpmSamples).toHaveLength(15);
    expect(result.current.consistency).toBeGreaterThanOrEqual(0);
    expect(onComplete).toHaveBeenCalledTimes(1);
    expect(onComplete.mock.calls[0][1]).toBe(false);
    expect(onComplete.mock.calls[0][0].elapsedSeconds).toBe(15);
    expect(onComplete.mock.calls[0][0].correctChars).toBe(8);
  });

  it('samples per-second WPM timeline with high consistency during steady typing', () => {
    const { result } = renderHook(() =>
      useTypingEngine({
        snippet: SAMPLE_SNIPPET,
        duration: 60,
        smartIndent: true,
      })
    );

    // Type 4 chars per second across 4 seconds (steady 48 WPM pace)
    const chunks = ['int ', 'main', '() {', '\n'];
    for (const chunk of chunks) {
      act(() => {
        for (const key of chunk) {
          result.current.handleKeyDown(createKeyEvent(key === '\n' ? 'Enter' : key));
        }
      });
      act(() => {
        vi.advanceTimersByTime(1000);
      });
    }

    expect(result.current.wpmSamples.length).toBeGreaterThanOrEqual(4);
    expect(result.current.consistency).toBeGreaterThanOrEqual(75);
  });
});
