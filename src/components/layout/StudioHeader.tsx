import { BookOpen, Command as CommandIcon, History, Keyboard, Moon, PanelRight, Sun } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { cn } from '@/lib/utils';

interface StudioHeaderProps {
  theme: 'dark' | 'light';
  onToggleTheme: () => void;
  showSidePanel: boolean;
  onToggleSidePanel: () => void;
  onOpenMobileResources: () => void;
  onOpenCommandMenu: () => void;
  onOpenHistory: () => void;
  masteredCount: number;
  totalSnippets: number;
  isTypingActive: boolean;
}

export function StudioHeader({
  theme,
  onToggleTheme,
  showSidePanel,
  onToggleSidePanel,
  onOpenMobileResources,
  onOpenCommandMenu,
  onOpenHistory,
  masteredCount,
  totalSnippets,
  isTypingActive,
}: StudioHeaderProps) {
  return (
    <header className="w-full pt-5 sm:pt-7">
      <div className="mx-auto flex max-w-[1320px] items-center justify-between gap-4 px-5 sm:px-8">
        {/* Monkeytype-style Logo + Quick Borderless Icon Nav */}
        <div className="flex items-center gap-5">
          <div className="flex items-center gap-2.5">
            <Keyboard
              className={cn(
                'h-6 w-6 transition-colors duration-300',
                isTypingActive ? 'text-muted-foreground' : 'text-champagne'
              )}
            />
            <div className="leading-none">
              <span
                className={cn(
                  'block font-mono text-[10px] tracking-[0.12em] text-muted-foreground transition-opacity duration-300',
                  isTypingActive ? 'opacity-0' : 'opacity-100'
                )}
              >
                code + logic
              </span>
              <span
                className={cn(
                  'text-2xl font-semibold tracking-tight transition-colors duration-300',
                  isTypingActive ? 'text-muted-foreground' : 'text-foreground'
                )}
              >
                devtype
              </span>
            </div>
          </div>

          <div
            className={cn(
              'flex items-center gap-1 transition-opacity duration-300',
              isTypingActive && 'pointer-events-none opacity-0'
            )}
          >
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={onOpenCommandMenu}
                  aria-label="Open snippets and commands menu"
                  className="h-8 w-8 text-muted-foreground hover:bg-transparent hover:text-foreground"
                >
                  <CommandIcon className="h-4 w-4" />
                </Button>
              </TooltipTrigger>
              <TooltipContent side="bottom" className="text-xs">
                Snippets & commands (Ctrl+K)
              </TooltipContent>
            </Tooltip>

            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={onOpenHistory}
                  aria-label="Open run history"
                  className="h-8 w-8 text-muted-foreground hover:bg-transparent hover:text-foreground"
                >
                  <History className="h-4 w-4" />
                </Button>
              </TooltipTrigger>
              <TooltipContent side="bottom" className="text-xs">
                Run history
              </TooltipContent>
            </Tooltip>

            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={onToggleSidePanel}
                  aria-label="Toggle logic and resources panel"
                  className={cn(
                    'hidden h-8 w-8 hover:bg-transparent xl:inline-flex',
                    showSidePanel
                      ? 'text-champagne hover:text-champagne/80'
                      : 'text-muted-foreground hover:text-foreground'
                  )}
                >
                  <PanelRight className="h-4 w-4" />
                </Button>
              </TooltipTrigger>
              <TooltipContent side="bottom" className="text-xs">
                Toggle Logic & Resources side panel (Ctrl+\)
              </TooltipContent>
            </Tooltip>
          </div>
        </div>

        {/* Right Quiet Telemetry & Theme / Drawer Triggers */}
        <div
          className={cn(
            'flex items-center gap-3 transition-opacity duration-300',
            isTypingActive && 'pointer-events-none opacity-0'
          )}
        >
          <span className="hidden font-mono text-xs text-muted-foreground tabular-nums sm:inline">
            {masteredCount}/{totalSnippets} mastered
          </span>

          <Button
            variant="ghost"
            size="sm"
            onClick={onOpenMobileResources}
            className="h-8 gap-1.5 px-2 font-mono text-xs text-muted-foreground hover:bg-transparent hover:text-foreground xl:hidden"
          >
            <BookOpen className="h-4 w-4" />
            <span>logic & docs</span>
          </Button>

          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="sm"
                onClick={onToggleTheme}
                aria-label="Toggle theme"
                className="h-8 gap-1.5 px-2 font-mono text-xs text-muted-foreground hover:bg-transparent hover:text-foreground"
              >
                {theme === 'dark' ? (
                  <>
                    <Sun className="h-3.5 w-3.5" />
                    <span className="hidden sm:inline">paper</span>
                  </>
                ) : (
                  <>
                    <Moon className="h-3.5 w-3.5" />
                    <span className="hidden sm:inline">night</span>
                  </>
                )}
              </Button>
            </TooltipTrigger>
            <TooltipContent side="bottom" className="text-xs">
              Switch between Night and Paper theme
            </TooltipContent>
          </Tooltip>
        </div>
      </div>
    </header>
  );
}
