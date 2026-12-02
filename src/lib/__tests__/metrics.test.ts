import { describe, expect, it } from 'vitest';
import {
  analyzeCharacterErrors,
  computeConsistency,
  evaluateTyping,
  getEnterInsertSlice,
  getLineIndexAtOffset,
  getTabInsertSlice,
  normalizeCode,
} from '@/lib/metrics';

describe('metrics helpers', () => {
  it('normalizes CRLF line endings to LF', () => {
    expect(normalizeCode('int a = 1;\r\nreturn a;\r\n')).toBe('int a = 1;\nreturn a;\n');
  });

  it('calculates exact line index for character offsets', () => {
    const code = 'line0\n  line1\n    line2';
    expect(getLineIndexAtOffset(code, 0)).toBe(0);
    expect(getLineIndexAtOffset(code, 6)).toBe(1);
    expect(getLineIndexAtOffset(code, 14)).toBe(2);
  });

  it('returns newline + matching indent spaces on Enter when smartIndent is enabled', () => {
    const code = 'int main() {\n    return 0;\n}';
    const newlineOffset = code.indexOf('\n');
    expect(getEnterInsertSlice(code, newlineOffset, true)).toBe('\n    ');
    expect(getEnterInsertSlice(code, newlineOffset, false)).toBe('\n');
    // When cursor is not at a newline, inserts plain newline even in smartIndent
    expect(getEnterInsertSlice(code, 0, true)).toBe('\n');
  });

  it('returns matching indent block on Tab in strict mode', () => {
    const fourSpace = 'int main() {\n    return 0;\n}';
    expect(getTabInsertSlice(fourSpace, fourSpace.indexOf('\n') + 1)).toBe('    ');

    const twoSpace = 'function run() {\n  return 1;\n}';
    expect(getTabInsertSlice(twoSpace, twoSpace.indexOf('\n') + 1)).toBe('  ');
    expect(getTabInsertSlice(twoSpace, 0)).toBe('  ');
  });

  it('guards division by zero when elapsedMs is 0 or typedText is empty', () => {
    const stats = evaluateTyping('int x = 1;', '', 0);
    expect(stats.wpm).toBe(0);
    expect(stats.rawWpm).toBe(0);
    expect(stats.accuracy).toBe(100);
    expect(stats.totalTyped).toBe(0);
    expect(stats.completionPercent).toBe(0);
  });

  it('computes WPM, raw WPM, accuracy, and word counts accurately', () => {
    const target = 'int x = 10;\nreturn x;';
    // 60_000ms = 1 minute; exact match -> 21 chars => 21/5 = 4.2 -> 4 WPM
    const exact = evaluateTyping(target, target, 60_000);
    expect(exact.wpm).toBe(4);
    expect(exact.rawWpm).toBe(4);
    expect(exact.accuracy).toBe(100);
    expect(exact.correctChars).toBe(target.length);
    expect(exact.incorrectChars).toBe(0);
    expect(exact.correctWords).toBe(6);
    expect(exact.incorrectWords).toBe(0);
    expect(exact.completionPercent).toBe(100);

    // Introduce 2 wrong chars in 15s (0.25 min)
    const partial = 'int y = 90';
    const partialStats = evaluateTyping(target, partial, 15_000);
    expect(partialStats.correctChars).toBe(8);
    expect(partialStats.incorrectChars).toBe(2);
    expect(partialStats.accuracy).toBe(80);
    expect(partialStats.wpm).toBe(Math.round(8 / 5 / 0.25));
    expect(partialStats.rawWpm).toBe(Math.round(10 / 5 / 0.25));
  });

  it('categorizes errors across identifiers, symbols, and whitespace', () => {
    const target = 'int a = 1;\n';
    const typed = 'inx a ! 1;\n';
    const breakdown = analyzeCharacterErrors(target, typed);

    expect(breakdown.identifierTotal).toBe(5);
    expect(breakdown.identifierErrors).toBe(1);
    expect(breakdown.symbolTotal).toBe(2);
    expect(breakdown.symbolErrors).toBe(1);
    expect(breakdown.whitespaceTotal).toBe(4);
    expect(breakdown.whitespaceErrors).toBe(0);
  });

  it('computes WPM consistency score across timeline samples', () => {
    expect(computeConsistency([])).toBe(0);
    expect(computeConsistency([{ second: 1, wpm: 60, rawWpm: 60 }])).toBe(100);
    expect(
      computeConsistency([
        { second: 1, wpm: 60, rawWpm: 62 },
        { second: 2, wpm: 60, rawWpm: 62 },
        { second: 3, wpm: 60, rawWpm: 62 },
      ])
    ).toBe(100);
    expect(
      computeConsistency([
        { second: 1, wpm: 40, rawWpm: 45 },
        { second: 2, wpm: 80, rawWpm: 85 },
      ])
    ).toBeLessThan(80);
  });
});
