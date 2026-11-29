import { describe, expect, it } from 'vitest';
import { ALL_SNIPPETS } from '@/data/snippets';
import { LANGUAGE_MAP } from '@/data/snippets/languages';
import { normalizeCode } from '@/lib/metrics';
import { tokenizeSnippetCode } from '@/lib/syntax';

describe('syntax tokenization integrity', () => {
  it('preserves exact 1:1 character indices across every snippet and language', () => {
    for (const snippet of ALL_SNIPPETS) {
      const normalized = normalizeCode(snippet.code);
      const prismLang = LANGUAGE_MAP[snippet.language].prismLanguage;
      const lines = tokenizeSnippetCode(normalized, prismLang);

      let reconstructed = '';
      let expectedIndex = 0;

      for (const line of lines) {
        for (const tokenChar of line.chars) {
          expect(tokenChar.index).toBe(expectedIndex);
          reconstructed += tokenChar.char;
          expectedIndex++;
        }
        if (line.newlineIndex !== null) {
          expect(line.newlineIndex).toBe(expectedIndex);
          reconstructed += '\n';
          expectedIndex++;
        }
      }

      expect(reconstructed).toBe(normalized);
      expect(expectedIndex).toBe(normalized.length);
    }
  });
});
