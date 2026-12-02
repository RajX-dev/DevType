import {
  CheckCircle2,
  Code2,
  History,
  Moon,
  PanelRight,
  RotateCcw,
  Shuffle,
  Sun,
} from 'lucide-react';
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
  CommandShortcut,
} from '@/components/ui/command';
import { ALL_SNIPPETS } from '@/data/snippets';
import { LANGUAGE_MAP } from '@/data/snippets/languages';
import type { CodeSnippet } from '@/types/snippet';

interface CommandMenuProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  theme: 'dark' | 'light';
  masteredIds: string[];
  onSelectSnippet: (snippet: CodeSnippet) => void;
  onRandomize: () => void;
  onReset: () => void;
  onToggleTheme: () => void;
  onToggleSidePanel: () => void;
  onToggleSmartIndent: () => void;
  onOpenHistory: () => void;
}

export function CommandMenu({
  open,
  onOpenChange,
  theme,
  masteredIds,
  onSelectSnippet,
  onRandomize,
  onReset,
  onToggleTheme,
  onToggleSidePanel,
  onToggleSmartIndent,
  onOpenHistory,
}: CommandMenuProps) {
  const runAction = (fn: () => void) => {
    fn();
    onOpenChange(false);
  };

  return (
    <CommandDialog open={open} onOpenChange={onOpenChange}>
      <CommandInput placeholder="Jump to snippet, language, or studio action..." />
      <CommandList>
        <CommandEmpty>No matching snippets or commands.</CommandEmpty>

        <CommandGroup heading="Actions">
          <CommandItem onSelect={() => runAction(onRandomize)}>
            <Shuffle className="mr-2 h-4 w-4" />
            <span>Load Random Snippet</span>
          </CommandItem>
          <CommandItem onSelect={() => runAction(onReset)}>
            <RotateCcw className="mr-2 h-4 w-4" />
            <span>Reset Current Run</span>
            <CommandShortcut>Esc</CommandShortcut>
          </CommandItem>
          <CommandItem onSelect={() => runAction(onOpenHistory)}>
            <History className="mr-2 h-4 w-4" />
            <span>View Run History</span>
          </CommandItem>
          <CommandItem onSelect={() => runAction(onToggleSidePanel)}>
            <PanelRight className="mr-2 h-4 w-4" />
            <span>Toggle Logic & Resources Panel</span>
          </CommandItem>
          <CommandItem onSelect={() => runAction(onToggleSmartIndent)}>
            <Code2 className="mr-2 h-4 w-4" />
            <span>Toggle Smart Indent</span>
          </CommandItem>
          <CommandItem onSelect={() => runAction(onToggleTheme)}>
            {theme === 'dark' ? (
              <Sun className="mr-2 h-4 w-4" />
            ) : (
              <Moon className="mr-2 h-4 w-4" />
            )}
            <span>Switch to {theme === 'dark' ? 'Paper' : 'Night'} Theme</span>
          </CommandItem>
        </CommandGroup>

        <CommandSeparator />

        <CommandGroup heading="Snippets">
          {ALL_SNIPPETS.map((item) => {
            const mastered = masteredIds.includes(item.id);
            const langLabel = LANGUAGE_MAP[item.language].label;
            return (
              <CommandItem
                key={item.id}
                value={`${item.title} ${langLabel} ${item.category} ${item.difficulty}`}
                onSelect={() => runAction(() => onSelectSnippet(item))}
              >
                <Code2 className="mr-2 h-4 w-4 text-muted-foreground" />
                <span className="flex-1 truncate">{item.title}</span>
                <span className="mr-2 font-mono text-[10px] uppercase text-muted-foreground">
                  {langLabel} · {item.category}
                </span>
                {mastered && <CheckCircle2 className="h-3.5 w-3.5 text-champagne" />}
              </CommandItem>
            );
          })}
        </CommandGroup>
      </CommandList>
    </CommandDialog>
  );
}
