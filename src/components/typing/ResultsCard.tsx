import { useMemo, useState } from 'react';
import { ArrowRight, ArrowUpRight, BookOpen, Code2, RotateCcw } from 'lucide-react';
import { Separator } from '@/components/ui/separator';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { LANGUAGE_MAP } from '@/data/snippets/languages';
import type { CodeSnippet } from '@/types/snippet';
import type {
  CharErrorBreakdown,
  TestDuration,
  TypingStats,
  WpmSample,
} from '@/types/telemetry';

interface ResultsCardProps {
  snippet: CodeSnippet;
  duration: TestDuration;
  stats: TypingStats;
  wpmSamples: WpmSample[];
  consistency: number;
  errorBreakdown: CharErrorBreakdown;
  completedFullSnippet: boolean;
  bestWpm: number | null;
  isNewBest: boolean;
  onRetry: () => void;
  onNextRandom: () => void;
  onOpenResources: () => void;
}

function formatCategoryStat(errors: number, total: number): string {
  if (total === 0) return '—';
  const pct = Math.round(((total - errors) / total) * 100);
  return errors > 0 ? `${pct}% (${errors} err)` : `${pct}%`;
}

function WpmTimelineChart({ samples }: { samples: WpmSample[] }) {
  const chart = useMemo(() => {
    if (samples.length < 2) return null;

    const width = 560;
    const height = 148;
    const padX = 12;
    const padY = 14;
    const innerW = width - padX * 2;
    const innerH = height - padY * 2;

    const maxVal = Math.max(
      20,
      ...samples.map((s) => Math.max(s.wpm, s.rawWpm))
    );
    const yMax = Math.ceil(maxVal / 10) * 10;

    const toX = (idx: number) =>
      padX + (idx / Math.max(1, samples.length - 1)) * innerW;
    const toY = (val: number) =>
      padY + innerH - (Math.min(yMax, Math.max(0, val)) / yMax) * innerH;

    const wpmPoints = samples
      .map((s, idx) => `${toX(idx).toFixed(1)},${toY(s.wpm).toFixed(1)}`)
      .join(' ');
    const rawPoints = samples
      .map((s, idx) => `${toX(idx).toFixed(1)},${toY(s.rawWpm).toFixed(1)}`)
      .join(' ');

    return {
      width,
      height,
      padX,
      padY,
      innerH,
      yMax,
      wpmPoints,
      rawPoints,
      lastX: toX(samples.length - 1),
      lastY: toY(samples[samples.length - 1].wpm),
    };
  }, [samples]);

  if (!chart) return null;

  return (
    <div className="flex flex-1 flex-col gap-1.5">
      <svg
        viewBox={`0 0 ${chart.width} ${chart.height}`}
        role="img"
        aria-label="Words per minute timeline chart"
        className="h-[148px] w-full overflow-visible"
      >
        {[0, 0.5, 1].map((ratio) => {
          const y = chart.padY + ratio * chart.innerH;
          return (
            <line
              key={ratio}
              x1={chart.padX}
              x2={chart.width - chart.padX}
              y1={y}
              y2={y}
              className="stroke-border/60"
              strokeWidth={1}
            />
          );
        })}

        <polyline
          fill="none"
          points={chart.rawPoints}
          className="stroke-muted-foreground/45"
          strokeWidth={1.75}
          strokeDasharray="4 4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        <polyline
          fill="none"
          points={chart.wpmPoints}
          className="stroke-champagne"
          strokeWidth={2.25}
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        <circle
          cx={chart.lastX}
          cy={chart.lastY}
          r={3.5}
          className="fill-champagne"
        />
      </svg>

      <div className="flex items-center justify-between font-mono text-[10px] text-muted-foreground tabular-nums">
        <span>1s</span>
        <div className="flex items-center gap-4">
          <span className="inline-flex items-center gap-1.5">
            <span className="inline-block h-[2px] w-3 bg-champagne" />
            wpm
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="inline-block h-[2px] w-3 border-t border-dashed border-muted-foreground/60" />
            raw
          </span>
          <span>peak {chart.yMax}</span>
        </div>
        <span>{samples[samples.length - 1].second}s</span>
      </div>
    </div>
  );
}

export function ResultsCard({
  snippet,
  duration,
  stats,
  wpmSamples,
  consistency,
  errorBreakdown,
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
    <div className="mx-auto flex w-full max-w-[860px] flex-col gap-7 py-4">
      {/* Monkeytype Hero Split: Giant Left Numerals + Timeline Chart */}
      <div className="flex flex-col gap-8 md:flex-row md:items-center md:gap-12">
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

        <WpmTimelineChart samples={wpmSamples} />
      </div>

      {/* Clean Secondary Typographic Metrics Row */}
      <div className="grid grid-cols-2 gap-x-8 gap-y-4 sm:grid-cols-3 lg:grid-cols-6">
        <div>
          <p className="font-mono text-xs text-muted-foreground">test type</p>
          <p className="mt-1 font-mono text-sm text-champagne">
            {langLabel} · {duration === 0 ? 'zen' : `${duration}s`}
          </p>
          <p className="truncate font-mono text-[11px] text-muted-foreground">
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
          <p className="font-mono text-xs text-muted-foreground">consistency</p>
          <p className="mt-1 font-mono text-2xl text-champagne tabular-nums">
            {consistency}%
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

      {/* Keystroke Category Accuracy Breakdown */}
      <div className="flex flex-wrap items-center gap-x-6 gap-y-2 font-mono text-xs text-muted-foreground tabular-nums">
        <span className="uppercase tracking-wider text-muted-foreground/75">
          keystroke profile:
        </span>
        <span>
          identifiers{' '}
          <strong
            className={
              errorBreakdown.identifierErrors > 0
                ? 'font-medium text-destructive'
                : 'font-medium text-foreground'
            }
          >
            {formatCategoryStat(
              errorBreakdown.identifierErrors,
              errorBreakdown.identifierTotal
            )}
          </strong>
        </span>
        <span>
          symbols{' '}
          <strong
            className={
              errorBreakdown.symbolErrors > 0
                ? 'font-medium text-destructive'
                : 'font-medium text-foreground'
            }
          >
            {formatCategoryStat(errorBreakdown.symbolErrors, errorBreakdown.symbolTotal)}
          </strong>
        </span>
        <span>
          whitespace{' '}
          <strong
            className={
              errorBreakdown.whitespaceErrors > 0
                ? 'font-medium text-destructive'
                : 'font-medium text-foreground'
            }
          >
            {formatCategoryStat(
              errorBreakdown.whitespaceErrors,
              errorBreakdown.whitespaceTotal
            )}
          </strong>
        </span>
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
