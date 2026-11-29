import { AtSign } from 'lucide-react';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { cn } from '@/lib/utils';
import type { Difficulty, LanguageId } from '@/types/snippet';
import type { TestDuration } from '@/types/telemetry';

const LANGUAGE_ITEMS: Array<{ id: LanguageId | 'all'; label: string }> = [
  { id: 'all', label: 'all' },
  { id: 'cpp', label: 'cpp' },
  { id: 'python', label: 'py' },
  { id: 'typescript', label: 'ts' },
  { id: 'java', label: 'java' },
  { id: 'c', label: 'c' },
];

const DURATION_ITEMS: Array<{ value: TestDuration; label: string }> = [
  { value: 15, label: '15' },
  { value: 30, label: '30' },
  { value: 60, label: '60' },
  { value: 120, label: '120' },
  { value: 0, label: 'zen' },
];

const DIFFICULTY_ITEMS: Array<{ id: Difficulty | 'all'; label: string }> = [
  { id: 'all', label: 'any' },
  { id: 'beginner', label: 'easy' },
  { id: 'intermediate', label: 'med' },
  { id: 'advanced', label: 'hard' },
];

interface ConfigBarProps {
  language: LanguageId | 'all';
  onLanguageChange: (value: LanguageId | 'all') => void;
  duration: TestDuration;
  onDurationChange: (value: TestDuration) => void;
  difficulty: Difficulty | 'all';
  onDifficultyChange: (value: Difficulty | 'all') => void;
  smartIndent: boolean;
  onSmartIndentChange: (value: boolean) => void;
  isTypingActive: boolean;
}

export function ConfigBar({
  language,
  onLanguageChange,
  duration,
  onDurationChange,
  difficulty,
  onDifficultyChange,
  smartIndent,
  onSmartIndentChange,
  isTypingActive,
}: ConfigBarProps) {
  return (
    <div
      className={cn(
        'mx-auto flex w-fit max-w-full flex-wrap items-center justify-center gap-1 rounded-lg bg-card px-2.5 py-1 font-mono text-xs transition-opacity duration-300',
        isTypingActive && 'pointer-events-none opacity-0'
      )}
    >
      {/* Smart Indent Toggle */}
      <Tooltip>
        <TooltipTrigger asChild>
          <button
            type="button"
            onClick={() => onSmartIndentChange(!smartIndent)}
            className={cn(
              'inline-flex items-center gap-1.5 rounded px-2.5 py-1.5 transition-colors',
              smartIndent
                ? 'text-champagne'
                : 'text-muted-foreground hover:text-foreground'
            )}
          >
            <AtSign className="h-3.5 w-3.5" />
            <span>indent</span>
          </button>
        </TooltipTrigger>
        <TooltipContent side="bottom" className="max-w-xs font-sans text-xs">
          {smartIndent
            ? 'Smart Indent ON: pressing Enter aligns leading spaces automatically.'
            : 'Strict Mode: type indentation manually with Tab or spaces.'}
        </TooltipContent>
      </Tooltip>

      <span aria-hidden="true" className="mx-1 h-4 w-[2px] rounded-full bg-background/70" />

      {/* Language Selector */}
      <div className="flex flex-wrap items-center justify-center">
        {LANGUAGE_ITEMS.map((item) => {
          const active = language === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onLanguageChange(item.id)}
              aria-pressed={active}
              className={cn(
                'rounded px-2.5 py-1.5 transition-colors',
                active
                  ? 'font-medium text-champagne'
                  : 'text-muted-foreground hover:text-foreground'
              )}
            >
              {item.label}
            </button>
          );
        })}
      </div>

      <span aria-hidden="true" className="mx-1 hidden h-4 w-[2px] rounded-full bg-background/70 sm:inline-block" />

      {/* Timer Modes */}
      <div className="flex items-center">
        {DURATION_ITEMS.map((item) => {
          const active = duration === item.value;
          return (
            <button
              key={item.value}
              type="button"
              onClick={() => onDurationChange(item.value)}
              aria-pressed={active}
              className={cn(
                'rounded px-2.5 py-1.5 tabular-nums transition-colors',
                active
                  ? 'font-medium text-champagne'
                  : 'text-muted-foreground hover:text-foreground'
              )}
            >
              {item.label}
            </button>
          );
        })}
      </div>

      <span aria-hidden="true" className="mx-1 hidden h-4 w-[2px] rounded-full bg-background/70 md:inline-block" />

      {/* Difficulty Filter */}
      <div className="hidden items-center md:flex">
        {DIFFICULTY_ITEMS.map((item) => {
          const active = difficulty === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onDifficultyChange(item.id)}
              aria-pressed={active}
              className={cn(
                'rounded px-2.5 py-1.5 transition-colors',
                active
                  ? 'font-medium text-champagne'
                  : 'text-muted-foreground hover:text-foreground'
              )}
            >
              {item.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
