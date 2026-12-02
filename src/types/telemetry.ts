import type { Difficulty, LanguageId } from './snippet';

export type TestDuration = 15 | 30 | 60 | 120 | 0;

export type TestStatus = 'idle' | 'running' | 'finished';

export interface WpmSample {
  second: number;
  wpm: number;
  rawWpm: number;
}

export interface CharErrorBreakdown {
  identifierErrors: number;
  identifierTotal: number;
  symbolErrors: number;
  symbolTotal: number;
  whitespaceErrors: number;
  whitespaceTotal: number;
}

export interface TypingStats {
  wpm: number;
  rawWpm: number;
  accuracy: number;
  correctChars: number;
  incorrectChars: number;
  totalTyped: number;
  correctWords: number;
  incorrectWords: number;
  elapsedSeconds: number;
  completionPercent: number;
}

export interface SessionRecord {
  id: string;
  snippetId: string;
  snippetTitle: string;
  language: LanguageId;
  duration: TestDuration;
  wpm: number;
  rawWpm: number;
  accuracy: number;
  consistency?: number;
  completedFullSnippet: boolean;
  timestamp: number;
}

export interface UserPreferences {
  theme: 'dark' | 'light';
  language: LanguageId | 'all';
  difficulty: Difficulty | 'all';
  duration: TestDuration;
  smartIndent: boolean;
  focusMode: boolean;
  showSidePanel: boolean;
}
