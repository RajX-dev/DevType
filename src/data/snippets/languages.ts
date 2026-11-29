import type { LanguageId, LanguageOption } from '@/types/snippet';

export const LANGUAGES: LanguageOption[] = [
  { id: 'cpp', label: 'C++', prismLanguage: 'cpp', extension: '.cpp' },
  { id: 'java', label: 'Java', prismLanguage: 'java', extension: '.java' },
  { id: 'c', label: 'C', prismLanguage: 'c', extension: '.c' },
  { id: 'python', label: 'Python', prismLanguage: 'python', extension: '.py' },
  { id: 'typescript', label: 'TypeScript', prismLanguage: 'typescript', extension: '.ts' },
];

export const LANGUAGE_MAP: Record<LanguageId, LanguageOption> = LANGUAGES.reduce(
  (acc, item) => {
    acc[item.id] = item;
    return acc;
  },
  {} as Record<LanguageId, LanguageOption>
);
