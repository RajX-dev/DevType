import { ArrowUpRight, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { ALL_SNIPPETS } from '@/data/snippets';
import { LANGUAGE_MAP } from '@/data/snippets/languages';
import type { CodeSnippet } from '@/types/snippet';
import type { SessionRecord } from '@/types/telemetry';

interface HistoryDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  history: SessionRecord[];
  onSelectSnippet: (snippet: CodeSnippet) => void;
  onClearHistory: () => void;
}

function formatRunDate(timestamp: number): string {
  const date = new Date(timestamp);
  return date.toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
  });
}

export function HistoryDialog({
  open,
  onOpenChange,
  history,
  onSelectSnippet,
  onClearHistory,
}: HistoryDialogProps) {
  const totalRuns = history.length;
  const bestWpm = totalRuns > 0 ? Math.max(...history.map((item) => item.wpm)) : 0;
  const avgWpm =
    totalRuns > 0
      ? Math.round(history.reduce((sum, item) => sum + item.wpm, 0) / totalRuns)
      : 0;
  const avgAcc =
    totalRuns > 0
      ? Math.round(history.reduce((sum, item) => sum + item.accuracy, 0) / totalRuns)
      : 0;

  const snippetMap = new Map(ALL_SNIPPETS.map((item) => [item.id, item]));

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-xl border bg-background p-0">
        <DialogHeader className="px-6 pt-6 pb-4">
          <DialogTitle className="font-mono text-sm uppercase tracking-[0.12em] text-muted-foreground">
            Run History // Local Telemetry
          </DialogTitle>
          <DialogDescription className="text-xs text-muted-foreground">
            Recent sessions saved locally in your browser. Click any entry to load that snippet.
          </DialogDescription>
        </DialogHeader>

        {/* Summary Row */}
        <div className="grid grid-cols-4 gap-4 px-6 pb-4">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
              runs
            </p>
            <p className="mt-0.5 font-mono text-2xl text-champagne tabular-nums">
              {totalRuns}
            </p>
          </div>
          <div>
            <p className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
              best wpm
            </p>
            <p className="mt-0.5 font-mono text-2xl text-champagne tabular-nums">
              {bestWpm}
            </p>
          </div>
          <div>
            <p className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
              avg wpm
            </p>
            <p className="mt-0.5 font-mono text-2xl text-foreground tabular-nums">
              {avgWpm}
            </p>
          </div>
          <div>
            <p className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
              avg acc
            </p>
            <p className="mt-0.5 font-mono text-2xl text-foreground tabular-nums">
              {avgAcc}%
            </p>
          </div>
        </div>

        <Separator />

        <ScrollArea className="max-h-[340px]">
          {history.length === 0 ? (
            <div className="px-6 py-12 text-center font-mono text-xs text-muted-foreground">
              No completed runs yet. Finish a typing session to record telemetry.
            </div>
          ) : (
            <div className="divide-y divide-border/60 px-6">
              {history.map((record) => {
                const matchedSnippet = snippetMap.get(record.snippetId);
                const langLabel =
                  LANGUAGE_MAP[record.language]?.label.toLowerCase() ?? record.language;

                return (
                  <button
                    key={record.id}
                    type="button"
                    disabled={!matchedSnippet}
                    onClick={() => {
                      if (!matchedSnippet) return;
                      onSelectSnippet(matchedSnippet);
                      onOpenChange(false);
                    }}
                    className="group flex w-full items-center justify-between gap-4 py-3 text-left transition-colors hover:text-champagne disabled:cursor-default disabled:opacity-60"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-foreground group-hover:text-champagne">
                        {record.snippetTitle}
                      </p>
                      <p className="font-mono text-[11px] text-muted-foreground">
                        {langLabel} · {record.duration === 0 ? 'zen' : `${record.duration}s`} ·{' '}
                        {formatRunDate(record.timestamp)}
                      </p>
                    </div>

                    <div className="flex shrink-0 items-center gap-4 font-mono text-xs tabular-nums">
                      <span className="text-champagne">{record.wpm} wpm</span>
                      <span className="text-muted-foreground">
                        {record.accuracy.toFixed(0)}%
                      </span>
                      {matchedSnippet && (
                        <ArrowUpRight className="h-3.5 w-3.5 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100" />
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </ScrollArea>

        {history.length > 0 && (
          <>
            <Separator />
            <div className="flex items-center justify-between px-6 py-3">
              <span className="font-mono text-[11px] text-muted-foreground">
                Showing latest {history.length} saved runs
              </span>
              <Button
                variant="ghost"
                size="sm"
                onClick={onClearHistory}
                className="h-7 gap-1.5 px-2 font-mono text-xs text-muted-foreground hover:text-destructive"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>clear</span>
              </Button>
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
