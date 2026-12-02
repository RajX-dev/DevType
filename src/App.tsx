import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { CommandMenu } from '@/components/layout/CommandMenu';
import { HistoryDialog } from '@/components/layout/HistoryDialog';
import { StudioHeader } from '@/components/layout/StudioHeader';
import { ResourcesPanel, type ResourceTab } from '@/components/resources/ResourcesPanel';
import { ConfigBar } from '@/components/typing/ConfigBar';
import { ResultsCard } from '@/components/typing/ResultsCard';
import { TypingArena } from '@/components/typing/TypingArena';
import { Kbd } from '@/components/ui/kbd';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet';
import { TooltipProvider } from '@/components/ui/tooltip';
import { ALL_SNIPPETS, getRandomSnippet } from '@/data/snippets';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import { useTypingEngine } from '@/hooks/useTypingEngine';
import {
  appendHistory,
  clearHistory,
  loadHistory,
  loadMasteredIds,
  loadPreferences,
  markSnippetMastered,
  savePreferences,
} from '@/lib/storage';
import { cn } from '@/lib/utils';
import type { CodeSnippet, Difficulty, LanguageId } from '@/types/snippet';
import type { SessionRecord, TestDuration, TypingStats, UserPreferences } from '@/types/telemetry';

export function App() {
  const isWideDesktop = useMediaQuery('(min-width: 1280px)', true);
  const [prefs, setPrefs] = useState<UserPreferences>(() => loadPreferences());
  const [history, setHistory] = useState<SessionRecord[]>(() => loadHistory());
  const [masteredIds, setMasteredIds] = useState<string[]>(() => loadMasteredIds());

  const [snippet, setSnippet] = useState<CodeSnippet>(() =>
    getRandomSnippet({ language: prefs.language, difficulty: prefs.difficulty })
  );
  const [lastRunMeta, setLastRunMeta] = useState<{
    completedFullSnippet: boolean;
    isNewBest: boolean;
  }>({ completedFullSnippet: false, isNewBest: false });

  const [mobileResourcesOpen, setMobileResourcesOpen] = useState(false);
  const [commandOpen, setCommandOpen] = useState(false);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [resourceTab, setResourceTab] = useState<ResourceTab>('logic');
  const editorRef = useRef<HTMLDivElement>(null);

  // Sync theme class with document root
  useEffect(() => {
    const root = document.documentElement;
    if (prefs.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    savePreferences(prefs);
  }, [prefs]);

  const updatePref = useCallback(
    <K extends keyof UserPreferences>(key: K, value: UserPreferences[K]) => {
      setPrefs((prev) => ({ ...prev, [key]: value }));
    },
    []
  );

  // Global shortcuts: Ctrl/Cmd+K (Command Menu) and Ctrl/Cmd+\ (Resources Side Panel)
  useEffect(() => {
    const onGlobalKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCommandOpen((open) => !open);
        return;
      }
      if ((e.metaKey || e.ctrlKey) && e.key === '\\') {
        e.preventDefault();
        if (isWideDesktop) {
          setPrefs((prev) => ({ ...prev, showSidePanel: !prev.showSidePanel }));
        } else {
          setMobileResourcesOpen((open) => !open);
        }
      }
    };
    window.addEventListener('keydown', onGlobalKeyDown);
    return () => window.removeEventListener('keydown', onGlobalKeyDown);
  }, [isWideDesktop]);

  const bestForCurrentLanguage = useMemo(() => {
    const matching = history.filter((item) => item.language === snippet.language);
    if (matching.length === 0) return null;
    return Math.max(...matching.map((item) => item.wpm));
  }, [history, snippet.language]);

  const handleComplete = useCallback(
    (finalStats: TypingStats, completedFullSnippet: boolean, consistency: number) => {
      const priorBest = history
        .filter((item) => item.language === snippet.language)
        .reduce((max, item) => Math.max(max, item.wpm), 0);

      const isNewBest = finalStats.wpm > 0 && finalStats.wpm > priorBest;
      setLastRunMeta({ completedFullSnippet, isNewBest });

      const record: SessionRecord = {
        id: `${snippet.id}-${Date.now()}`,
        snippetId: snippet.id,
        snippetTitle: snippet.title,
        language: snippet.language,
        duration: prefs.duration,
        wpm: finalStats.wpm,
        rawWpm: finalStats.rawWpm,
        accuracy: finalStats.accuracy,
        consistency,
        completedFullSnippet,
        timestamp: Date.now(),
      };

      setHistory(appendHistory(record));
      if (completedFullSnippet && finalStats.accuracy >= 85) {
        setMasteredIds(markSnippetMastered(snippet.id));
      }
    },
    [history, prefs.duration, snippet.id, snippet.language, snippet.title]
  );

  const engine = useTypingEngine({
    snippet,
    duration: prefs.duration,
    smartIndent: prefs.smartIndent,
    onComplete: handleComplete,
  });

  // Monkeytype-style global key capture: pressing any printable key on body focuses & starts typing
  useEffect(() => {
    const onWindowKeyDown = (e: KeyboardEvent) => {
      if (commandOpen || mobileResourcesOpen || historyOpen || engine.status === 'finished') return;
      if (e.ctrlKey || e.metaKey || e.altKey) return;

      const activeEl = document.activeElement;
      if (activeEl === editorRef.current) return;
      if (
        activeEl instanceof HTMLInputElement ||
        activeEl instanceof HTMLTextAreaElement ||
        activeEl instanceof HTMLButtonElement
      ) {
        return;
      }

      if (e.key.length === 1 || e.key === 'Escape') {
        editorRef.current?.focus();
        engine.handleKeyDown(e as unknown as React.KeyboardEvent<HTMLElement>);
      }
    };

    window.addEventListener('keydown', onWindowKeyDown);
    return () => window.removeEventListener('keydown', onWindowKeyDown);
  }, [commandOpen, engine, historyOpen, mobileResourcesOpen]);

  const handleRandomize = useCallback(() => {
    const next = getRandomSnippet(
      { language: prefs.language, difficulty: prefs.difficulty },
      snippet.id
    );
    setSnippet(next);
    setLastRunMeta({ completedFullSnippet: false, isNewBest: false });
  }, [prefs.difficulty, prefs.language, snippet.id]);

  const handleLanguageChange = useCallback(
    (nextLang: LanguageId | 'all') => {
      updatePref('language', nextLang);
      const next = getRandomSnippet(
        { language: nextLang, difficulty: prefs.difficulty },
        snippet.id
      );
      setSnippet(next);
      setLastRunMeta({ completedFullSnippet: false, isNewBest: false });
    },
    [prefs.difficulty, snippet.id, updatePref]
  );

  const handleDifficultyChange = useCallback(
    (nextDifficulty: Difficulty | 'all') => {
      updatePref('difficulty', nextDifficulty);
      const next = getRandomSnippet(
        { language: prefs.language, difficulty: nextDifficulty },
        snippet.id
      );
      setSnippet(next);
      setLastRunMeta({ completedFullSnippet: false, isNewBest: false });
    },
    [prefs.language, snippet.id, updatePref]
  );

  const handleSelectSnippet = useCallback((selected: CodeSnippet) => {
    setSnippet(selected);
    setLastRunMeta({ completedFullSnippet: false, isNewBest: false });
    setMobileResourcesOpen(false);
  }, []);

  const handleDurationChange = useCallback(
    (nextDuration: TestDuration) => {
      updatePref('duration', nextDuration);
    },
    [updatePref]
  );

  const toggleTheme = useCallback(() => {
    updatePref('theme', prefs.theme === 'dark' ? 'light' : 'dark');
  }, [prefs.theme, updatePref]);

  const handleClearHistory = useCallback(() => {
    clearHistory();
    setHistory([]);
  }, []);

  const isTypingActive = engine.status === 'running';
  const showDesktopRail = isWideDesktop && prefs.showSidePanel;

  return (
    <TooltipProvider delayDuration={250}>
      <div className="flex min-h-screen flex-col bg-background text-foreground">
        <StudioHeader
          theme={prefs.theme}
          onToggleTheme={toggleTheme}
          showSidePanel={prefs.showSidePanel}
          onToggleSidePanel={() => updatePref('showSidePanel', !prefs.showSidePanel)}
          onOpenMobileResources={() => setMobileResourcesOpen(true)}
          onOpenCommandMenu={() => setCommandOpen(true)}
          onOpenHistory={() => setHistoryOpen(true)}
          masteredCount={masteredIds.length}
          totalSnippets={ALL_SNIPPETS.length}
          isTypingActive={isTypingActive}
        />

        <main className="mx-auto flex w-full max-w-[1320px] flex-1 gap-10 px-5 py-4 sm:px-8 sm:py-6">
          {/* Open Center Stage (Config Bar + Typing Canvas / Results) */}
          <div className="flex min-w-0 flex-1 flex-col">
            {engine.status !== 'finished' && (
              <div className="mb-5 pt-1 sm:mb-8 sm:pt-2">
                <ConfigBar
                  language={prefs.language}
                  onLanguageChange={handleLanguageChange}
                  duration={prefs.duration}
                  onDurationChange={handleDurationChange}
                  difficulty={prefs.difficulty}
                  onDifficultyChange={handleDifficultyChange}
                  smartIndent={prefs.smartIndent}
                  onSmartIndentChange={(val) => updatePref('smartIndent', val)}
                  isTypingActive={isTypingActive}
                />
              </div>
            )}

            <div className="my-auto flex w-full flex-col">
              {engine.status === 'finished' ? (
                <ResultsCard
                  snippet={snippet}
                  duration={prefs.duration}
                  stats={engine.stats}
                  wpmSamples={engine.wpmSamples}
                  consistency={engine.consistency}
                  errorBreakdown={engine.errorBreakdown}
                  completedFullSnippet={lastRunMeta.completedFullSnippet}
                  bestWpm={bestForCurrentLanguage}
                  isNewBest={lastRunMeta.isNewBest}
                  onRetry={engine.reset}
                  onNextRandom={handleRandomize}
                  onOpenResources={() => {
                    if (isWideDesktop) {
                      updatePref('showSidePanel', true);
                    } else {
                      setMobileResourcesOpen(true);
                    }
                  }}
                />
              ) : (
                <TypingArena
                  snippet={snippet}
                  duration={prefs.duration}
                  isMastered={masteredIds.includes(snippet.id)}
                  status={engine.status}
                  typedText={engine.typedText}
                  targetCode={engine.targetCode}
                  timeLeft={engine.timeLeft}
                  elapsedMs={engine.elapsedMs}
                  stats={engine.stats}
                  activeLineIndex={engine.activeLineIndex}
                  onReset={engine.reset}
                  onRandomize={handleRandomize}
                  onKeyDown={engine.handleKeyDown}
                  editorRef={editorRef}
                />
              )}
            </div>
          </div>

          {/* Sleek Borderless-Style Side Learning Companion (Wide Desktop) */}
          {showDesktopRail && (
            <div
              className={cn(
                'hidden w-[330px] shrink-0 border-l border-border/60 pl-7 pt-2 transition-opacity duration-300 xl:block',
                isTypingActive ? 'opacity-45' : 'opacity-100'
              )}
            >
              <ResourcesPanel
                snippet={snippet}
                activeLineIndex={engine.activeLineIndex}
                isRunning={isTypingActive}
                onSelectSnippet={handleSelectSnippet}
                activeTab={resourceTab}
                onTabChange={setResourceTab}
              />
            </div>
          )}
        </main>

        {/* Quiet Monkeytype-Style Shortcut Footer */}
        <footer
          className={cn(
            'pb-8 pt-4 transition-opacity duration-300 sm:pb-6 sm:pt-3',
            isTypingActive && 'pointer-events-none opacity-0'
          )}
        >
          <div className="mx-auto flex max-w-[1320px] flex-col items-center gap-3 px-5 sm:px-8">
            <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 font-mono text-[11px] text-muted-foreground">
              <span className="inline-flex items-center gap-1.5">
                <Kbd className="h-4 bg-muted-foreground/25 px-1.5 font-mono text-[10px] text-foreground">
                  esc
                </Kbd>
                <span>- restart</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Kbd className="h-4 bg-muted-foreground/25 px-1.5 font-mono text-[10px] text-foreground">
                  ctrl
                </Kbd>
                <span>+</span>
                <Kbd className="h-4 bg-muted-foreground/25 px-1.5 font-mono text-[10px] text-foreground">
                  k
                </Kbd>
                <span>- snippets</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Kbd className="h-4 bg-muted-foreground/25 px-1.5 font-mono text-[10px] text-foreground">
                  ctrl
                </Kbd>
                <span>+</span>
                <Kbd className="h-4 bg-muted-foreground/25 px-1.5 font-mono text-[10px] text-foreground">
                  \
                </Kbd>
                <span>- logic & docs</span>
              </span>
            </div>

            <div className="flex w-full items-center justify-between font-mono text-[11px] text-muted-foreground/80">
              <span>devtype · built by raj</span>
              <span>
                {prefs.theme === 'dark' ? 'night theme' : 'paper theme'} · {ALL_SNIPPETS.length} snippets
              </span>
            </div>
          </div>
        </footer>

        {/* Side Learning Sheet Drawer (< 1280px viewports) */}
        <Sheet open={mobileResourcesOpen} onOpenChange={setMobileResourcesOpen}>
          <SheetContent side="right" className="w-[92vw] border-l p-0 sm:max-w-md">
            <SheetHeader className="sr-only">
              <SheetTitle>{snippet.title} Logic & Resources</SheetTitle>
              <SheetDescription>
                Algorithm walkthrough, complexity analysis, and reference documentation.
              </SheetDescription>
            </SheetHeader>
            <ResourcesPanel
              snippet={snippet}
              activeLineIndex={engine.activeLineIndex}
              isRunning={isTypingActive}
              onSelectSnippet={handleSelectSnippet}
              activeTab={resourceTab}
              onTabChange={setResourceTab}
              inDrawer
            />
          </SheetContent>
        </Sheet>

        {/* Cmd/Ctrl+K Palette */}
        <CommandMenu
          open={commandOpen}
          onOpenChange={setCommandOpen}
          theme={prefs.theme}
          masteredIds={masteredIds}
          onSelectSnippet={handleSelectSnippet}
          onRandomize={handleRandomize}
          onReset={engine.reset}
          onToggleTheme={toggleTheme}
          onToggleSidePanel={() => updatePref('showSidePanel', !prefs.showSidePanel)}
          onToggleSmartIndent={() => updatePref('smartIndent', !prefs.smartIndent)}
          onOpenHistory={() => setHistoryOpen(true)}
        />

        {/* Local Run History Dialog */}
        <HistoryDialog
          open={historyOpen}
          onOpenChange={setHistoryOpen}
          history={history}
          onSelectSnippet={handleSelectSnippet}
          onClearHistory={handleClearHistory}
        />
      </div>
    </TooltipProvider>
  );
}

export default App;
