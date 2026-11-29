# DevType — Engineering, Design & Workflow Rules

> **Status:** Active Governance Document (v1.0)  
> Every contributor and coding agent working in `DevType` must follow these rules strictly.

---

## Rule 0 — Docs-First Workflow (Strict)

1. **Docs before code:** Never write or modify application source files (`src/`), build config, or dependencies for a new feature, UI overhaul, or architectural change until the corresponding specification is updated and approved in:
   - [PRD.md](./PRD.md) (scope, UX flow, acceptance criteria)
   - [TECH_STACK.md](./TECH_STACK.md) (libraries, architecture, directory structure)
   - [RULES.md](./RULES.md) (constraints, invariants)
2. **Keep docs truthful:** Documentation must accurately reflect the actual repository state—never list unbuilt components as implemented, and update stale references (e.g., keeping root [README.md](../README.md) synced with real file names and commands).
3. **Checkpoint before implementation:** When transitioning from docs to implementation, verify the phase checklist in [docs/README.md](./README.md) and confirm open design questions (such as visual theme alignment) first.

---

## Rule 1 — Design System & UI Craft (`shadcn/ui` + Hand-Crafted Aesthetic)

1. **Always pick the best-fitting elements from `https://ui.shadcn.com/`:**
   - All interactive UI controls and layout primitives must be selected directly from the official **`shadcn/ui`** catalog (`https://ui.shadcn.com/`) and placed under `src/components/ui/*`.
   - Always choose the highest-craft, purpose-built `shadcn/ui` element for each UI need (e.g., `Resizable` for split panes, `Command` for `Cmd+K` navigation, `Tabs` and `ScrollArea` for side-panel learning views, `Sheet` for responsive drawers, `Select`/`ToggleGroup` for mode controls, `Tooltip`, `Card`, `Badge`, `Separator`, `Switch`, `Progress`) instead of generic or hand-rolled widgets.
   - Do **not** build one-off custom `<select>`, modal, or button classes when a `shadcn/ui` component exists.
   - Remove legacy `@headlessui/react` and `react-icons` dependencies once migrated to `shadcn/ui` + `lucide-react`.
2. **Never make it look AI-generated ("Zero AI-Slop" Rule):**
   - The UI must look **deliberately hand-crafted for developers**—never like a generic AI-generated dashboard or template.
   - **Strictly forbidden:**
     - Gratuitous purple/cyan/indigo neon gradients, glowing aurora blobs, fake glassmorphism over busy backgrounds, or rainbow-colored stat cards.
     - AI clichés: sparkle (`✨`) icons, robotic marketing copy, decorative fluff cards, excessive rounded pill clutter, or flashy pulse/bounce animations on static UI.
   - **Required craft:**
     - Disciplined surface hierarchy (`background` -> `card` -> `muted`), crisp `1px` borders (`border-border`), restrained accent palette (one intentional accent role), sharp typography contrast (`tabular-nums` for timers/WPM), and purposeful whitespace where every visible element earns its pixels.
3. **Semantic CSS-variable tokens only:**
   - Style surfaces using shadcn/Tailwind semantic tokens (`bg-background`, `text-foreground`, `bg-card`, `text-muted-foreground`, `border-border`, `bg-primary`, `text-destructive`, etc.).
   - Never scatter hardcoded hex values or mismatched color utilities (like raw `bg-gray-800` alongside custom CSS vars) inside component JSX.
4. **Portfolio & Monkeytype Visual Alignment (`https://rajx-dev.space/` + `https://monkeytype.com/` — Verified):**
   - **Open-Canvas Restraint (Monkeytype Principle):** Never wrap the typing area or results screen in nested bordered `<Card>` boxes. Float code, config controls, and hero metrics cleanly on the matte canvas with generous negative space, borderless text controls inside a recessed sub-bar, thin vertical caret, and distraction fade while typing.
   - **Night / Dark Mode (Default):** Deep matte charcoal canvas (`#141416` / `#0f0f11` family), recessed config surface (`#1c1c20`), warm alabaster ink (`#e9e9e6`), muted secondary controls (`#686870`), muted crimson errors (`#ca4754`), and warm champagne-gold active/caret accent (`#ddb85c` / `#e2b714`).
   - **Paper / Light Mode:** Warm archival paper canvas (`#e9e9e6`), recessed sub-surface (`#dfdfda`), dark ink (`#161614`), muted (`#6e6e68`), deep amber-gold active accent (`#9e6d16`), and crimson error (`#b93845`).
   - **Typography & Telemetry:** `Plus Jakarta Sans` UI + `JetBrains Mono` (`tabular-nums`, `font-variant-ligatures: none` on the typing canvas) so every character, operator, and metric aligns cleanly.
5. **Developer-Grade Restraint & Focus:**
   - Dark mode is the first-class default; light mode must remain clean and legible.
   - Zero visual noise around the typing canvas while a test is running (`prefers-reduced-motion` respected).

---

## Rule 2 — Typing Engine & Metric Invariants

1. **Never swallow valid user input:**
   - The first printable character typed from idle must both start the test **and** register as the first typed character.
   - `Enter` must map to `'\n'`.
   - `Tab` must never shift focus out of the active typing box; it either inserts expected indentation spaces (Strict mode) or triggers configured quick-action behavior only when combined (e.g., `Tab + Enter` restart).
   - Modifier/navigation keys (`Shift`, `Control`, `Alt`, `Meta`, `CapsLock`, `Arrow*`, `F1`–`F12`, `Escape`) must never append key names (e.g., `"Shift"`, `"Enter"`) to `typedText`.
2. **Accurate, Monotonic Metrics:**
   - Compute elapsed time from recorded start timestamp (`Date.now()` or `performance.now()`) rather than tick counting.
   - Standard WPM formula: `(correctChars / 5) / elapsedMinutes`.
   - Raw WPM formula: `(totalTypedChars / 5) / elapsedMinutes`.
   - Guard against division by zero (`elapsedSeconds <= 0`, `typedLength === 0`) so UI never displays `NaN` or `Infinity`.
3. **Single Source of Truth for Test Lifecycle:**
   - Test states must transition cleanly via an explicit state machine: `idle` -> `running` -> `finished` (and reset back to `idle`).
   - Changing language, difficulty, duration, or clicking `Reset` / `Next Random` / `Try Again` must synchronously reset timer, typed buffer, stats, and snippet state together.
4. **O(1) Keystroke Render Path:**
   - Never run syntax highlighting tokenization or Markdown parsing inside keystroke handlers or on every character update. Tokenize snippets once upon snippet selection.

---

## Rule 3 — Code Snippets & Learning Resources Quality

1. **Complete Snippet Schema (No Bare Code Strings):**
   - Every snippet must provide:
     - `id`, `title`, `language`, `difficulty`, `category`
     - `complexity: { time: string; space: string }`
     - `summary: string`
     - `logicSteps: { title: string; detail: string; lines?: [number, number] }[]`
     - `pitfalls: string[]`
     - `resources: { label: string; url: string; kind: 'docs' | 'visualizer' | 'guide' }[]`
     - `code: string`
2. **Code Formatting Hygiene:**
   - All snippets must be valid, idiomatic, compilable/runnable code in their target language.
   - Use spaces only (never `\t` tab characters) and `\n` line endings—no trailing spaces on lines.
   - Keep default timed snippets concise (roughly `8–45` lines) so developers can complete meaningful blocks within `30s–120s`.
3. **Verified External Resources Only:**
   - Every URL in `resources[]` must point to a real, authoritative, non-broken documentation or learning resource (e.g., `en.cppreference.com`, `docs.oracle.com`, `docs.python.org`, `developer.mozilla.org`, `typescriptlang.org`, `visualgo.net`). Never invent or guess URLs.

---

## Rule 4 — Codebase & Verification Discipline

1. **Separation of Concerns:**
   - Pure calculation & formatting helpers live in `src/lib/` (no React imports).
   - Stateful engine/timer/storage behavior lives in `src/hooks/`.
   - Presentational UI components live in `src/components/`.
2. **No Duplicate Logic:**
   - Character comparison, word scoring, and WPM/accuracy formulas live in one shared pure module (`src/lib/metrics.ts`), used by both live stats and final results.
3. **Testing & Build Gates:**
   - Every typing-engine fix or metric change requires unit tests (Vitest) covering edge cases (`Enter`, `Tab`, `Backspace`, first-key start, reset, `0s` guard).
   - Every implementation change must pass `npm run lint`, unit tests, and `npm run build` before being considered done.
4. **Repo Hygiene:**
   - Never commit temporary logs/artifacts (e.g., local tool logs like `n3mo.log`) or broken placeholder files.
