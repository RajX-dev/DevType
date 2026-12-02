import { useEffect, useMemo, useRef, useState } from 'react';
import { MousePointer, RotateCcw, Shuffle } from 'lucide-react';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { LANGUAGE_MAP } from '@/data/snippets/languages';
import { getTokenColorClass, tokenizeSnippetCode } from '@/lib/syntax';
import { cn } from '@/lib/utils';
import type { CodeSnippet } from '@/types/snippet';
import type { TestDuration, TestStatus, TypingStats } from '@/types/telemetry';

function formatClock(seconds: number): string {
  const safe = Math.max(0, Math.floor(seconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return mins > 0
    ? `${mins}:${String(secs).padStart(2, '0')}`
    : `${secs}`;
}

interface TypingArenaProps {
  snippet: CodeSnippet;
  duration: TestDuration;
  isMastered: boolean;
  status: TestStatus;
  typedText: string;
  targetCode: string;
  timeLeft: number;
  elapsedMs: number;
  stats: TypingStats;
  activeLineIndex: number;
  onReset: () => void;
  onRandomize: () => void;
  onKeyDown: (e: React.KeyboardEvent<HTMLElement>) => void;
  editorRef?: React.RefObject<HTMLDivElement>;
}

export function TypingArena({
  snippet,
  duration,
  isMastered,
  status,
  typedText,
  targetCode,
  timeLeft,
  elapsedMs,
  stats,
  activeLineIndex,
  onReset,
  onRandomize,
  onKeyDown,
  editorRef: externalEditorRef,
}: TypingArenaProps) {
  const [isFocused, setIsFocused] = useState(true);
  const internalEditorRef = useRef<HTMLDivElement>(null);
  const editorRef = externalEditorRef ?? internalEditorRef;
  const activeLineRef = useRef<HTMLDivElement>(null);

  const langMeta = LANGUAGE_MAP[snippet.language];

  const tokenizedLines = useMemo(
    () => tokenizeSnippetCode(targetCode, langMeta.prismLanguage),
    [targetCode, langMeta.prismLanguage]
  );

  // Focus code canvas cleanly when a snippet resets or changes
  const isIdle = status === 'idle';
  useEffect(() => {
    if (isIdle) {
      editorRef.current?.focus();
    }
  }, [editorRef, snippet.id, isIdle]);

  // Keep active cursor line comfortably visible
  useEffect(() => {
    const lineEl = activeLineRef.current;
    if (lineEl && typeof lineEl.scrollIntoView === 'function') {
      lineEl.scrollIntoView({ block: 'nearest' });
    }
  }, [activeLineIndex]);

  const activeLogicStep = useMemo(() => {
    const oneBased = activeLineIndex + 1;
    return snippet.logicSteps.find(
      (step) => step.lines && oneBased >= step.lines[0] && oneBased <= step.lines[1]
    );
  }, [activeLineIndex, snippet.logicSteps]);

  const isTypingActive = status === 'running';
  const displayWpm = elapsedMs >= 1000 || status === 'finished' ? stats.wpm : 0;
  const clockSeconds = duration > 0 ? timeLeft : Math.floor(elapsedMs / 1000);

  return (
    <div className="mx-auto flex w-full max-w-[860px] flex-col">
      {/* Flush-Left Monkeytype Live Timer + Quiet Snippet Meta */}
      <div className="mb-4 flex flex-wrap items-baseline justify-between gap-3">
        <div className="flex items-baseline gap-5">
          <span
            className={cn(
              'font-mono text-2xl font-normal tracking-tight tabular-nums sm:text-[30px]',
              duration > 0 && timeLeft <= 10 && isTypingActive
                ? 'text-destructive'
                : 'text-champagne'
            )}
          >
            {duration === 0 ? `zen ${formatClock(clockSeconds)}s` : formatClock(clockSeconds)}
          </span>

          {isTypingActive ? (
            <span className="font-mono text-sm text-muted-foreground tabular-nums">
              {displayWpm} wpm · {stats.accuracy.toFixed(0)}%
            </span>
          ) : (
            <span className="font-mono text-xs text-muted-foreground">
              {langMeta.label.toLowerCase()} · {snippet.title.toLowerCase()}
              {isMastered ? ' · mastered' : ''}
            </span>
          )}
        </div>

        <span className="font-mono text-xs text-muted-foreground tabular-nums">
          {isTypingActive && activeLogicStep
            ? `${activeLogicStep.title.toLowerCase()} · ${typedText.length}/${targetCode.length}`
            : `${typedText.length}/${targetCode.length} chars`}
        </span>
      </div>

      {/* Open Borderless Typing Canvas */}
      <div className="relative">
        <div
          ref={editorRef}
          role="textbox"
          aria-label={`Code typing area for ${snippet.title}`}
          aria-multiline="true"
          tabIndex={0}
          onKeyDown={onKeyDown}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          onClick={() => editorRef.current?.focus()}
          className={cn(
            'no-ligatures relative max-h-[64vh] min-h-[220px] overflow-auto py-3 font-mono text-[17px] leading-[1.7] outline-none transition-[filter,opacity] duration-200 sm:text-[19px]',
            isTypingActive ? 'cursor-none' : 'cursor-text',
            !isFocused && status !== 'finished' && 'opacity-35 blur-[2px]'
          )}
        >
          <div className="min-w-max space-y-0.5">
            {tokenizedLines.map((line) => {
              const isCurrentLine = line.lineIndex === activeLineIndex && status !== 'finished';
              const oneBasedLine = line.lineIndex + 1;

              return (
                <div
                  key={line.lineIndex}
                  ref={isCurrentLine ? activeLineRef : undefined}
                  className="flex items-start"
                >
                  {/* Quiet Line Numbers */}
                  <span
                    aria-hidden="true"
                    className={cn(
                      'mr-5 w-5 shrink-0 select-none text-right text-xs leading-[1.7] tabular-nums transition-colors',
                      isCurrentLine
                        ? 'text-champagne/80'
                        : 'text-muted-foreground/30'
                    )}
                  >
                    {oneBasedLine}
                  </span>

                  {/* Code Characters */}
                  <div className="whitespace-pre">
                    {line.chars.map((tokenChar) => {
                      const isTyped = tokenChar.index < typedText.length;
                      const isCurrent =
                        tokenChar.index === typedText.length && status !== 'finished';
                      const isCorrect =
                        isTyped && typedText[tokenChar.index] === tokenChar.char;
                      const isIncorrect = isTyped && !isCorrect;
                      const syntaxClass = getTokenColorClass(tokenChar.types);

                      return (
                        <span
                          key={tokenChar.index}
                          className={cn(
                            'relative',
                            !isTyped && 'text-muted-foreground/65',
                            isCorrect && syntaxClass,
                            isIncorrect &&
                              (tokenChar.char === ' '
                                ? 'rounded-[2px] bg-destructive/30 text-destructive'
                                : 'text-destructive underline decoration-destructive/80 decoration-2 underline-offset-4')
                          )}
                        >
                          {isCurrent && (
                            <span
                              aria-hidden="true"
                              className={cn(
                                'pointer-events-none absolute -left-[1.5px] top-[0.14em] h-[1.22em] w-[2px] rounded-full bg-champagne',
                                isFocused && !isTypingActive && 'caret-blink'
                              )}
                            />
                          )}
                          {tokenChar.char}
                        </span>
                      );
                    })}

                    {/* End-of-Line Newline Caret / Return Marker */}
                    {line.newlineIndex !== null && (() => {
                      const nlIndex = line.newlineIndex;
                      const isNlTyped = nlIndex < typedText.length;
                      const isNlCurrent =
                        nlIndex === typedText.length && status !== 'finished';
                      const isNlWrong = isNlTyped && typedText[nlIndex] !== '\n';

                      if (!isNlCurrent && !isNlWrong) {
                        return null;
                      }

                      return (
                        <span className="relative ml-0.5 inline-block">
                          {isNlCurrent && (
                            <span
                              aria-hidden="true"
                              className={cn(
                                'pointer-events-none absolute -left-[1.5px] top-[0.14em] h-[1.22em] w-[2px] rounded-full bg-champagne',
                                isFocused && !isTypingActive && 'caret-blink'
                              )}
                            />
                          )}
                          <span
                            className={cn(
                              'pl-0.5 text-xs',
                              isNlWrong ? 'text-destructive' : 'text-muted-foreground/45'
                            )}
                          >
                            ↵
                          </span>
                        </span>
                      );
                    })()}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Monkeytype Unfocused Overlay */}
        {!isFocused && status !== 'finished' && (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
            <div className="flex items-center gap-2 font-mono text-sm text-foreground">
              <MousePointer className="h-4 w-4 text-champagne" />
              <span>Click here or press any key to focus</span>
            </div>
          </div>
        )}
      </div>

      {/* Centered Borderless Restart / Shuffle Strip */}
      <div
        className={cn(
          'mt-6 flex items-center justify-center gap-2 transition-opacity duration-300',
          isTypingActive && 'pointer-events-none opacity-0'
        )}
      >
        <Tooltip>
          <TooltipTrigger asChild>
            <button
              type="button"
              onClick={onReset}
              aria-label="Restart snippet"
              className="rounded-md px-5 py-2.5 text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
            >
              <RotateCcw className="h-4 w-4" />
            </button>
          </TooltipTrigger>
          <TooltipContent side="bottom" className="text-xs">
            Restart snippet (Esc)
          </TooltipContent>
        </Tooltip>

        <Tooltip>
          <TooltipTrigger asChild>
            <button
              type="button"
              onClick={onRandomize}
              aria-label="Next random snippet"
              className="rounded-md px-5 py-2.5 text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
            >
              <Shuffle className="h-4 w-4" />
            </button>
          </TooltipTrigger>
          <TooltipContent side="bottom" className="text-xs">
            Next random snippet
          </TooltipContent>
        </Tooltip>
      </div>
    </div>
  );
}
