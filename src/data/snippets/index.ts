import type { CodeSnippet, Difficulty, LanguageId, SnippetCategory } from '@/types/snippet';
import { cSnippets } from './c';
import { cppSnippets } from './cpp';
import { javaSnippets } from './java';
import { pythonSnippets } from './python';
import { typescriptSnippets } from './typescript';

export const ALL_SNIPPETS: CodeSnippet[] = [
  ...cppSnippets,
  ...pythonSnippets,
  ...typescriptSnippets,
  ...javaSnippets,
  ...cSnippets,
];

export interface SnippetFilter {
  language?: LanguageId | 'all';
  difficulty?: Difficulty | 'all';
  category?: SnippetCategory | 'all';
}

export function filterSnippets(filter: SnippetFilter = {}): CodeSnippet[] {
  return ALL_SNIPPETS.filter((snippet) => {
    if (filter.language && filter.language !== 'all' && snippet.language !== filter.language) {
      return false;
    }
    if (filter.difficulty && filter.difficulty !== 'all' && snippet.difficulty !== filter.difficulty) {
      return false;
    }
    if (filter.category && filter.category !== 'all' && snippet.category !== filter.category) {
      return false;
    }
    return true;
  });
}

export function getRandomSnippet(
  filter: SnippetFilter = {},
  excludeId?: string
): CodeSnippet {
  const matches = filterSnippets(filter);
  const pool = matches.length > 0 ? matches : ALL_SNIPPETS;
  const nonRepeating =
    excludeId && pool.length > 1
      ? pool.filter((item) => item.id !== excludeId)
      : pool;
  const index = Math.floor(Math.random() * nonRepeating.length);
  return nonRepeating[index];
}

export function getRelatedSnippets(snippet: CodeSnippet, limit = 3): CodeSnippet[] {
  return ALL_SNIPPETS.filter(
    (item) =>
      item.id !== snippet.id &&
      (item.category === snippet.category || item.language === snippet.language)
  ).slice(0, limit);
}
