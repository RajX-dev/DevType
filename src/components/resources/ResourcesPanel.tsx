import { AlertTriangle, ArrowUpRight, CheckCircle2, Compass, Layers } from 'lucide-react';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { getRelatedSnippets } from '@/data/snippets';
import { LANGUAGE_MAP } from '@/data/snippets/languages';
import { cn } from '@/lib/utils';
import type { CodeSnippet } from '@/types/snippet';

export type ResourceTab = 'logic' | 'concepts' | 'resources';

interface ResourcesPanelProps {
  snippet: CodeSnippet;
  activeLineIndex: number;
  isRunning: boolean;
  onSelectSnippet: (snippet: CodeSnippet) => void;
  activeTab?: ResourceTab;
  onTabChange?: (tab: ResourceTab) => void;
  inDrawer?: boolean;
  className?: string;
}

export function ResourcesPanel({
  snippet,
  activeLineIndex,
  isRunning,
  onSelectSnippet,
  activeTab = 'logic',
  onTabChange,
  inDrawer = false,
  className,
}: ResourcesPanelProps) {
  const related = getRelatedSnippets(snippet, 3);
  const currentLineOneBased = activeLineIndex + 1;
  const langMeta = LANGUAGE_MAP[snippet.language];

  return (
    <aside className={cn('flex h-full flex-col', className)}>
      {/* Minimal Header */}
      <div className={cn('space-y-2 pb-4', inDrawer && 'px-5 pt-5 pr-12')}>
        <div className="flex items-center justify-between gap-2 font-mono text-[11px] uppercase tracking-[0.1em] text-muted-foreground">
          <span>SIDE COMPANION</span>
          <span>{snippet.category}</span>
        </div>

        <h2 className="text-base font-semibold tracking-tight text-foreground">
          {snippet.title}
        </h2>

        <p className="text-xs leading-relaxed text-muted-foreground">
          {snippet.summary}
        </p>

        <div className="flex flex-wrap items-center gap-3 pt-1 font-mono text-[11px] text-muted-foreground">
          <span>
            time <strong className="font-medium text-champagne">{snippet.complexity.time}</strong>
          </span>
          <span className="text-border">·</span>
          <span>
            space <strong className="font-medium text-foreground">{snippet.complexity.space}</strong>
          </span>
        </div>
      </div>

      {/* Underline Tabs */}
      <Tabs
        value={activeTab}
        onValueChange={(value) => onTabChange?.(value as ResourceTab)}
        className="flex min-h-0 flex-1 flex-col"
      >
        <div className={cn('border-b', inDrawer && 'px-5')}>
          <TabsList className="h-9 w-full justify-start gap-5 rounded-none bg-transparent p-0">
            <TabsTrigger
              value="logic"
              className="h-9 rounded-none border-b-2 border-transparent bg-transparent px-0 font-mono text-xs text-muted-foreground shadow-none data-[state=active]:border-champagne data-[state=active]:bg-transparent data-[state=active]:text-foreground data-[state=active]:shadow-none"
            >
              logic
            </TabsTrigger>
            <TabsTrigger
              value="concepts"
              className="h-9 rounded-none border-b-2 border-transparent bg-transparent px-0 font-mono text-xs text-muted-foreground shadow-none data-[state=active]:border-champagne data-[state=active]:bg-transparent data-[state=active]:text-foreground data-[state=active]:shadow-none"
            >
              notes
            </TabsTrigger>
            <TabsTrigger
              value="resources"
              className="h-9 rounded-none border-b-2 border-transparent bg-transparent px-0 font-mono text-xs text-muted-foreground shadow-none data-[state=active]:border-champagne data-[state=active]:bg-transparent data-[state=active]:text-foreground data-[state=active]:shadow-none"
            >
              docs
            </TabsTrigger>
          </TabsList>
        </div>

        <ScrollArea className="flex-1">
          <div className={cn('py-4', inDrawer && 'px-5')}>
            <TabsContent value="logic" className="mt-0 space-y-4">
              <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                <span>Execution Steps</span>
                {isRunning && (
                  <span className="text-champagne tabular-nums">line {currentLineOneBased}</span>
                )}
              </div>

              <div className="space-y-3">
                {snippet.logicSteps.map((step, idx) => {
                  const isLineActive =
                    isRunning &&
                    step.lines !== undefined &&
                    currentLineOneBased >= step.lines[0] &&
                    currentLineOneBased <= step.lines[1];

                  return (
                    <div
                      key={step.title}
                      className={cn(
                        'border-l-2 pl-3 transition-colors',
                        isLineActive ? 'border-champagne' : 'border-border'
                      )}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={cn(
                            'text-xs font-medium',
                            isLineActive ? 'text-champagne' : 'text-foreground'
                          )}
                        >
                          <span className="mr-1.5 font-mono text-[10px] text-muted-foreground">
                            {String(idx + 1).padStart(2, '0')}
                          </span>
                          {step.title}
                        </span>
                        {step.lines && (
                          <span className="font-mono text-[10px] text-muted-foreground tabular-nums">
                            L{step.lines[0]}–{step.lines[1]}
                          </span>
                        )}
                      </div>
                      <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                        {step.detail}
                      </p>
                    </div>
                  );
                })}
              </div>
            </TabsContent>

            <TabsContent value="concepts" className="mt-0 space-y-5">
              <section className="space-y-2.5">
                <div className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  <span>Key Takeaways</span>
                </div>
                <ul className="space-y-2.5 border-l border-border pl-3">
                  {snippet.keyTakeaways.map((point) => (
                    <li key={point} className="text-xs leading-relaxed text-secondary-foreground">
                      {point}
                    </li>
                  ))}
                </ul>
              </section>

              <Separator />

              <section className="space-y-2.5">
                <div className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-champagne">
                  <AlertTriangle className="h-3.5 w-3.5" />
                  <span>Pitfalls</span>
                </div>
                <ul className="space-y-2.5 border-l border-champagne/40 pl-3">
                  {snippet.pitfalls.map((pitfall) => (
                    <li key={pitfall} className="text-xs leading-relaxed text-secondary-foreground">
                      {pitfall}
                    </li>
                  ))}
                </ul>
              </section>
            </TabsContent>

            <TabsContent value="resources" className="mt-0 space-y-5">
              <section className="space-y-2">
                <div className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                  <Compass className="h-3.5 w-3.5" />
                  <span>Official Reference ({langMeta.label})</span>
                </div>
                <div className="divide-y divide-border/70">
                  {snippet.resources.map((resource) => (
                    <a
                      key={resource.url + resource.label}
                      href={resource.url}
                      target="_blank"
                      rel="noreferrer"
                      className="group flex items-center justify-between gap-2 py-2.5 text-xs transition-colors hover:text-champagne"
                    >
                      <div className="min-w-0">
                        <p className="truncate font-medium">{resource.label}</p>
                        <p className="font-mono text-[10px] uppercase text-muted-foreground">
                          {resource.kind}
                        </p>
                      </div>
                      <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-muted-foreground group-hover:text-champagne" />
                    </a>
                  ))}
                </div>
              </section>

              {related.length > 0 && (
                <>
                  <Separator />
                  <section className="space-y-2">
                    <div className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                      <Layers className="h-3.5 w-3.5" />
                      <span>Practice Next</span>
                    </div>
                    <div className="divide-y divide-border/70">
                      {related.map((item) => (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => onSelectSnippet(item)}
                          className="group flex w-full items-center justify-between gap-2 py-2.5 text-left text-xs transition-colors hover:text-champagne"
                        >
                          <div className="min-w-0">
                            <p className="truncate font-medium">{item.title}</p>
                            <p className="font-mono text-[10px] text-muted-foreground">
                              {LANGUAGE_MAP[item.language].label} · {item.complexity.time}
                            </p>
                          </div>
                          <span className="font-mono text-[10px] uppercase text-muted-foreground group-hover:text-champagne">
                            {item.difficulty}
                          </span>
                        </button>
                      ))}
                    </div>
                  </section>
                </>
              )}
            </TabsContent>
          </div>
        </ScrollArea>
      </Tabs>
    </aside>
  );
}
