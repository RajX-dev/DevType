import type { CharErrorBreakdown, TypingStats, WpmSample } from '@/types/telemetry';

export function normalizeCode(code: string): string {
  return code.replace(/\r\n/g, '\n');
}

export function getLineIndexAtOffset(code: string, offset: number): number {
  const clamped = Math.max(0, Math.min(offset, code.length));
  let line = 0;
  for (let i = 0; i < clamped; i++) {
    if (code[i] === '\n') {
      line++;
    }
  }
  return line;
}

/**
 * Returns the string to insert on Enter.
 * When smartIndent is active and the expected next char is '\n',
 * it automatically includes the next line's leading spaces so users
 * maintain flow without counting indentation spaces manually.
 */
export function getEnterInsertSlice(
  targetCode: string,
  cursorIndex: number,
  smartIndent: boolean
): string {
  if (!smartIndent || targetCode[cursorIndex] !== '\n') {
    return '\n';
  }

  let slice = '\n';
  let idx = cursorIndex + 1;
  while (idx < targetCode.length && targetCode[idx] === ' ') {
    slice += ' ';
    idx++;
  }
  return slice;
}

/**
 * Returns spaces to insert on Tab in Strict mode.
 * If the cursor sits at leading spaces in the target snippet, matches up to
 * the indent block (max 4 spaces); otherwise falls back to 2 or 4 spaces.
 */
export function getTabInsertSlice(targetCode: string, cursorIndex: number): string {
  let spaces = '';
  let idx = cursorIndex;
  while (idx < targetCode.length && targetCode[idx] === ' ' && spaces.length < 4) {
    spaces += ' ';
    idx++;
  }
  if (spaces.length > 0) {
    return spaces;
  }

  const usesTwoSpaces = /\n {2}[^\s]/.test(targetCode);
  return usesTwoSpaces ? '  ' : '    ';
}

export function evaluateTyping(
  targetCode: string,
  typedText: string,
  elapsedMs: number
): TypingStats {
  const safeTarget = normalizeCode(targetCode);
  const len = Math.min(typedText.length, safeTarget.length);

  let correctChars = 0;
  let incorrectChars = 0;
  let correctWords = 0;
  let incorrectWords = 0;
  let inWord = false;
  let currentWordCorrect = true;

  for (let i = 0; i < len; i++) {
    const typedChar = typedText[i];
    const targetChar = safeTarget[i];
    const isMatch = typedChar === targetChar;

    if (isMatch) {
      correctChars++;
    } else {
      incorrectChars++;
    }

    const isWhitespace = targetChar === ' ' || targetChar === '\n';
    if (isWhitespace) {
      if (inWord) {
        if (currentWordCorrect && isMatch) {
          correctWords++;
        } else if (currentWordCorrect) {
          // Word chars matched, trailing delimiter mismatched
          incorrectWords++;
        } else {
          incorrectWords++;
        }
        inWord = false;
        currentWordCorrect = true;
      }
    } else {
      inWord = true;
      if (!isMatch) {
        currentWordCorrect = false;
      }
    }
  }

  if (inWord) {
    if (currentWordCorrect) {
      correctWords++;
    } else {
      incorrectWords++;
    }
  }

  const totalTyped = len;
  const elapsedSeconds = Math.max(0, elapsedMs / 1000);
  const elapsedMinutes = elapsedSeconds / 60;

  const wpm =
    elapsedMinutes > 0 ? Math.round(correctChars / 5 / elapsedMinutes) : 0;
  const rawWpm =
    elapsedMinutes > 0 ? Math.round(totalTyped / 5 / elapsedMinutes) : 0;
  const accuracy =
    totalTyped > 0 ? Number(((correctChars / totalTyped) * 100).toFixed(2)) : 100;
  const completionPercent =
    safeTarget.length > 0
      ? Math.min(100, Math.round((totalTyped / safeTarget.length) * 100))
      : 0;

  return {
    wpm: Number.isFinite(wpm) ? wpm : 0,
    rawWpm: Number.isFinite(rawWpm) ? rawWpm : 0,
    accuracy: Number.isFinite(accuracy) ? accuracy : 100,
    correctChars,
    incorrectChars,
    totalTyped,
    correctWords,
    incorrectWords,
    elapsedSeconds,
    completionPercent,
  };
}

export function analyzeCharacterErrors(
  targetCode: string,
  typedText: string
): CharErrorBreakdown {
  const safeTarget = normalizeCode(targetCode);
  const len = Math.min(typedText.length, safeTarget.length);

  let identifierErrors = 0;
  let identifierTotal = 0;
  let symbolErrors = 0;
  let symbolTotal = 0;
  let whitespaceErrors = 0;
  let whitespaceTotal = 0;

  for (let i = 0; i < len; i++) {
    const targetChar = safeTarget[i];
    const isMatch = typedText[i] === targetChar;

    if (targetChar === ' ' || targetChar === '\n') {
      whitespaceTotal++;
      if (!isMatch) whitespaceErrors++;
    } else if (/[a-zA-Z0-9_]/.test(targetChar)) {
      identifierTotal++;
      if (!isMatch) identifierErrors++;
    } else {
      symbolTotal++;
      if (!isMatch) symbolErrors++;
    }
  }

  return {
    identifierErrors,
    identifierTotal,
    symbolErrors,
    symbolTotal,
    whitespaceErrors,
    whitespaceTotal,
  };
}

export function computeConsistency(samples: WpmSample[]): number {
  if (samples.length === 0) return 0;
  if (samples.length === 1) return samples[0].wpm > 0 ? 100 : 0;

  const values = samples.map((s) => s.wpm);
  const mean = values.reduce((sum, val) => sum + val, 0) / values.length;
  if (mean <= 0) return 0;

  const variance =
    values.reduce((sum, val) => sum + (val - mean) ** 2, 0) / values.length;
  const stdDev = Math.sqrt(variance);
  const score = Math.round(100 * (1 - stdDev / mean));
  return Math.max(0, Math.min(100, score));
}
