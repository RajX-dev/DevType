import type { SessionRecord, UserPreferences } from '@/types/telemetry';

const PREFERENCES_KEY = 'devtype:v1:preferences';
const HISTORY_KEY = 'devtype:v1:history';
const MASTERED_KEY = 'devtype:v1:mastered';
const MAX_HISTORY_RECORDS = 40;

export const DEFAULT_PREFERENCES: UserPreferences = {
  theme: 'dark',
  language: 'all',
  difficulty: 'all',
  duration: 60,
  smartIndent: true,
  focusMode: false,
  showSidePanel: true,
};

function safeReadJson<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function safeWriteJson<T>(key: string, value: T): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota / privacy mode failures
  }
}

export function loadPreferences(): UserPreferences {
  const parsed = safeReadJson<Partial<UserPreferences>>(PREFERENCES_KEY, {});
  return {
    ...DEFAULT_PREFERENCES,
    ...parsed,
  };
}

export function savePreferences(prefs: UserPreferences): void {
  safeWriteJson(PREFERENCES_KEY, prefs);
}

export function loadHistory(): SessionRecord[] {
  const parsed = safeReadJson<SessionRecord[]>(HISTORY_KEY, []);
  return Array.isArray(parsed) ? parsed : [];
}

export function appendHistory(record: SessionRecord): SessionRecord[] {
  const current = loadHistory();
  const next = [record, ...current].slice(0, MAX_HISTORY_RECORDS);
  safeWriteJson(HISTORY_KEY, next);
  return next;
}

export function clearHistory(): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(HISTORY_KEY);
  } catch {
    // Ignore storage errors
  }
}

export function loadMasteredIds(): string[] {
  const parsed = safeReadJson<string[]>(MASTERED_KEY, []);
  return Array.isArray(parsed) ? parsed : [];
}

export function markSnippetMastered(snippetId: string): string[] {
  const current = loadMasteredIds();
  if (current.includes(snippetId)) return current;
  const next = [...current, snippetId];
  safeWriteJson(MASTERED_KEY, next);
  return next;
}
