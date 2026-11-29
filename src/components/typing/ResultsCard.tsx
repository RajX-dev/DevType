import { useState } from 'react';
import { ArrowRight, ArrowUpRight, BookOpen, Code2, RotateCcw } from 'lucide-react';
import { Separator } from '@/components/ui/separator';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { LANGUAGE_MAP } from '@/data/snippets/languages';
import type { CodeSnippet } from '@/types/snippet';
import type { TestDuration, TypingStats } from '@/types/telemetry';

interface ResultsCardProps {
  snippet: CodeSnippet;
  duration: TestDuration;
  stats: TypingStats;
  completedFullSnippet: boolean;
  bestWpm: number | null;
  isNewBest: boolean;
  onRetry: () => void;
  onNextRandom: () => void;
  onOpenResources: () => void;
}

export function ResultsCard({
  snippet,
  duration,
  stats,
  completedFullSnippet,
  bestWpm,
  isNewBest,
  onRetry,
  onNextRandom,
  onOpenResources,
}: ResultsCardProps) {
  const [showCodePreview, setShowCodePreview] = useState(false);
  const langLabel = LANGUAGE_MAP[snippet.language].label.toLowerCase();

  return (
    <div className="mx-auto flex w-full max-w-[860px] flex-col gap-8 py-4">
      {/* Monkeytype Hero Split: Giant Left Numerals + Clean Right Breakdown */}
      <div className="flex flex-col gap-8 md:flex-row md:items-center md:gap-14">
        {/* Left Hero WPM & Accuracy */}
        <div className="flex flex-row gap-10 md:flex-col md:gap-4">
          <div>
            <p className="font-mono text-2xl leading-none text-muted-foreground">wpm</p>
            <p className="mt-1 font-mono text-5xl font-medium leading-none tracking-tight text-champagne tabular-nums sm:text-6xl">
              {stats.wpm}
            </p>
          </div>
          <div>
            <p className="font-mono text-2xl leading-none text-muted-foreground">acc</p>
            <p className="mt-1 font-mono text-5xl font-medium leading-none tracking-tight text-champagne tabular-nums sm:text-6xl">
              {stats.accuracy.toFixed(0)}%
            </p>
          </div>
        </div>

        {/* Right Breakdown Grid */}
        <div className="grid flex-1 grid-cols-2 gap-x-8 gap-y-5 sm:grid-cols-3">
          <div>
            <p className="font-mono text-xs text-muted-foreground">test type</p>
            <p className="mt-1 font-mono text-sm text-champagne">
              {langLabel} · {duration === 0 ? 'zen' : `${duration}s`}
            </p>
            <p className="font-mono text-xs text-muted-foreground">
              {snippet.title.toLowerCase()}
            </p>
          </div>

          <div>
            <p className="font-mono text-xs text-muted-foreground">raw</p>
            <p className="mt-1 font-mono text-2xl text-champagne tabular-nums">
              {stats.rawWpm}
            </p>
          </div>

          <div>
            <p className="font-mono text-xs text-muted-foreground">characters</p>
            <p className="mt-1 font-mono text-2xl text-champagne tabular-nums">
              {stats.correctChars}
              <span className="text-muted-foreground">/</span>
              <span className={stats.incorrectChars > 0 ? 'text-destructive' : 'text-champagne'}>
                {stats.incorrectChars}
              </span>
            </p>
          </div>

          <div>
            <p className="font-mono text-xs text-muted-foreground">words</p>
            <p className="mt-1 font-mono text-2xl text-champagne tabular-nums">
              {stats.correctWords}/{stats.incorrectWords}
            </p>
          </div>

          <div>
            <p className="font-mono text-xs text-muted-foreground">time</p>
            <p className="mt-1 font-mono text-2xl text-champagne tabular-nums">
              {stats.elapsedSeconds.toFixed(0)}s
            </p>
            {completedFullSnippet && (
              <p className="font-mono text-[11px] text-muted-foreground">full snippet</p>
            )}
          </div>

          <div>
            <p className="font-mono text-xs text-muted-foreground">
              {isNewBest ? 'new best' : `best (${langLabel})`}
            </p>
            <p className="mt-1 font-mono text-2xl text-champagne tabular-nums">
              {bestWpm ?? stats.wpm}
            </p>
          </div>
        </div>
      </div>

      <Separator className="opacity-50" />

      {/* Inline Logic & Resources Recap */}
      <div className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="font-mono text-xs uppercase tracking-wider text-muted-foreground">
            logic recap · {snippet.complexity.time} time · {snippet.complexity.space} space
          </p>
          <button
            type="button"
            onClick={onOpenResources}
            className="inline-flex items-center gap-1.5 font-mono text-xs text-champagne transition-opacity hover:opacity-80"
          >
            <BookOpen className="h-3.5 w-3.5" />
            <span>open full walkthrough</span>
          </button>
        </div>

        <p className="text-sm leading-relaxed text-secondary-foreground">
          {snippet.summary}
        </p>

        {snippet.resources.length > 0 && (
          <div className="flex flex-wrap items-center gap-4 pt-1">
            {snippet.resources.map((res) => (
              <a
                key={res.url + res.label}
                href={res.url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 font-mono text-xs text-muted-foreground transition-colors hover:text-champagne"
              >
                <span>{res.label}</span>
                <ArrowUpRight className="h-3 w-3" />
              </a>
            ))}
          </div>
        )}
      </div>

      {/* Optional Reference Code Peek */}
      {showCodePreview && (
        <pre className="no-ligatures overflow-x-auto rounded-lg bg-card p-4 font-mono text-xs leading-relaxed text-secondary-foreground">
          {snippet.code}
        </pre>
      )}

      {/* Centered Monkeytype Borderless Action Strip */}
      <div className="flex items-center justify-center gap-4 pt-2">
        <Tooltip>
          <TooltipTrigger asChild>
            <button
              type="button"
              onClick={onNextRandom}
              aria-label="Next random snippet"
              className="rounded-md px-5 py-2.5 text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
            >
              <ArrowRight className="h-5 w-5" />
            </button>
          </TooltipTrigger>
          <TooltipContent side="bottom" className="text-xs">
            Next random snippet
          </TooltipContent>
        </Tooltip>

        <Tooltip>
          <TooltipTrigger asChild>
            <button
              type="button"
              onClick={onRetry}
              aria-label="Retry same snippet"
              className="rounded-md px-5 py-2.5 text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
            >
              <RotateCcw className="h-5 w-5" />
            </button>
          </TooltipTrigger>
          <TooltipContent side="bottom" className="text-xs">
            Retry same snippet (Esc)
          </TooltipContent>
        </Tooltip>

        <Tooltip>
          <TooltipTrigger asChild>
            <button
              type="button"
              onClick={() => setShowCodePreview((prev) => !prev)}
              aria-label="Toggle snippet code preview"
              className="rounded-md px-5 py-2.5 text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
            >
              <Code2 className="h-5 w-5" />
            </button>
          </TooltipTrigger>
          <TooltipContent side="bottom" className="text-xs">
            {showCodePreview ? 'Hide snippet code' : 'View snippet code'}
          </TooltipContent>
        </Tooltip>
      </div>
    </div>
  );
}
