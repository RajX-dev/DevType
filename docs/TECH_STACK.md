# DevType — Tech Stack & Architecture Specification

> **Status:** Draft v1.0 (Docs-First Gate — awaiting approval before implementation)  
> **Deployment Target:** Vercel (Static Vite SPA)

---

## 1. Current Baseline vs. Target Stack

### Current Repository Baseline (Observed)
- **Framework / Bundler:** React `^18.3.1`, Vite `^7.0.6` (`@vitejs/plugin-react ^4.6.0`), JavaScript/JSX
- **Styling / UI:** Tailwind CSS `^3.3.6`, PostCSS `^8.4.32`, `@headlessui/react ^1.7.19`, `react-icons ^4.12.0`
- **Tooling & Hosting:** ESLint `^9.30.1`, Node `24.x` (`package.json`), Vercel SPA rewrite (`vercel.json`)
- **Testing:** None configured yet

### Target Production Stack (Phase 1+)

| Layer | Choice | Version / Notes | Rationale |
| :--- | :--- | :--- | :--- |
| **Runtime & Build** | **Vite + React** | Vite `7.x`, React `18.3.x` | Already configured, instant HMR, fast static build for Vercel |
| **Language** | **TypeScript** (recommended migration from JS/JSX) | TS `5.x` (`strict: true`, `allowJs: true` during gradual migration) | Required for clean `shadcn/ui` TSX ergonomics, strict snippet/resource schemas, and bug-free typing-engine state |
| **Design System** | **shadcn/ui** | `style: "new-york"`, `cssVariables: true`, `@/*` path alias | Copy-owned accessible primitives (Radix-backed), crisp developer aesthetic, full token control |
| **Styling** | **Tailwind CSS v3** + `tailwindcss-animate` | Keep `tailwindcss ^3.3.6` (v3) initially + `clsx` + `tailwind-merge` + `class-variance-authority` | Compatible out-of-the-box with existing Vite 7/PostCSS setup and shadcn/ui v3 templates without migration churn |
| **Icons** | **lucide-react** | Latest compatible | Native icon library for `shadcn/ui` `new-york`; replaces `react-icons` for uniform 1.5px/2px stroke aesthetics |
| **Syntax Highlighting** | **prism-react-renderer** | Lightweight client tokenizer | Synchronous, zero-WASM, small bundle; tokenize each snippet **once on load** into a per-character color map so keystrokes stay O(1) |
| **Fonts** | **Plus Jakarta Sans** (UI) + **JetBrains Mono** (Code & Telemetry) | Google Fonts (`index.html`) + CSS variables | Matches `rajx-dev.space` Swiss-minimalist systems aesthetic with crisp `tabular-nums` alignment |
| **State & Persistence** | React hooks + `localStorage` | Versioned keys (`devtype:v1:*`) | No backend needed for MVP/v1; zero-latency local preferences, bests, and snippet mastery |
| **Testing** | **Vitest** + **@testing-library/react** + `jsdom` | Phase 1 setup | Deterministic unit tests for typing math, `Enter`/`Tab`/indent logic, timer edge cases, and component flows |
| **Linting & Formatting** | ESLint `9.x` + TypeScript ESLint | Updated `eslint.config.js` | Enforce clean hooks usage, no unused vars, consistent imports |

---

## 2. `shadcn/ui` Component Mapping

All UI surfaces will be composed from `shadcn/ui` primitives in `src/components/ui/`:

| UI Surface | `shadcn/ui` Component(s) | Purpose |
| :--- | :--- | :--- |
| **Top Bar & Config Bar** | `Button`, `ToggleGroup`, `Tooltip`, `Separator`, `Kbd` | Minimal header triggers and Monkeytype-style borderless recessed config bar |
| **Logic & Resources Companion** | `Tabs`, `ScrollArea`, `Separator`, `Button` | Sleek open side rail (underline tabs for `Logic`, `Notes`, `Docs`) collapsible with `Ctrl+\` |
| **Responsive Resources Drawer** | `Sheet` | Slide-over learning panel on `< 1280px` viewports |
| **Quick Navigation & History** | `Command` (`CommandDialog`), `Dialog`, `ScrollArea` | `Cmd/Ctrl + K` command palette and saved local run history viewer |
| **Post-Run Results View** | `Button`, `Tooltip`, `Separator` | Monkeytype-inspired hero metrics (`wpm`, `acc`), SVG WPM timeline sparkline, consistency & keystroke error breakdown |

---

## 3. Core Architecture & Rendering Strategy

### 3.1 High-Performance Syntax + Typing Overlay
Re-running a syntax parser on every keystroke causes unnecessary work and frame drops. Instead, DevType uses a **Two-Layer Pre-Tokenized Pipeline**:
1. **On Snippet Load (once per snippet):**
   - `prism-react-renderer` tokenizes `snippet.code` into lines and syntax tokens (`keyword`, `string`, `operator`, `comment`, `punctuation`, etc.).
   - Tokens are flattened into a character/segment structure that preserves exact indices (`0 .. code.length - 1`) and maps each line (`lineIndex`) for line numbers and logic-step highlighting.
2. **On Keystroke (every press):**
   - Only `typedText` (and optionally a cursor index / error count memo) updates.
   - Each character renders based on its state relative to `typedText`:
     - **Untyped (`i >= typedText.length`):** muted opacity (`opacity-45` or muted token tone).
     - **Typed Correct (`typedText[i] === code[i]`):** full-brightness syntax-highlighted token color.
     - **Typed Incorrect (`typedText[i] !== code[i]`):** error foreground + subtle error background/underline (`bg-destructive/20 text-destructive`).
     - **Active Caret (`i === typedText.length`):** smooth high-visibility caret indicator.

### 3.2 Indentation & Multi-Line Rules
- All snippet strings are normalized to `\n` line endings and space-based indentation (2 or 4 spaces).
- Two supported typing modes (user toggleable via `Switch`, default = **Smart Indent**):
  - **Smart Indent (Default):** Pressing `Enter` inserts `\n` and automatically consumes matching leading spaces of the next line (so developers don't get tripped up counting spaces after every brace while still typing real code rhythm).
  - **Strict Mode:** Developer types every space/indent manually (`Tab` inserts the line's expected indent step or 2/4 spaces).

### 3.3 Proposed Project Structure

```text
DevType/
├── docs/
│   ├── README.md                 # Docs index & phase tracker
│   ├── PRD.md                    # Product requirements & scope
│   ├── TECH_STACK.md             # Architecture & dependencies (this file)
│   └── RULES.md                  # Engineering, UI, & docs-first rules
├── public/
├── src/
│   ├── components/
│   │   ├── ui/                   # shadcn/ui generated primitives
│   │   ├── layout/               # Header, WorkspaceShell, CommandMenu
│   │   ├── typing/               # TypingArena, CodeDisplay, TimerBar, ResultsCard
│   │   └── resources/            # ResourcesPanel, LogicWalkthrough, ComplexityCard
│   ├── data/
│   │   └── snippets/             # Per-language typed snippet & resource modules
│   │       ├── index.ts
│   │       ├── cpp.ts
│   │       ├── java.ts
│   │       ├── c.ts
│   │       ├── python.ts
│   │       └── typescript.ts
│   ├── hooks/                    # useTypingEngine, useCountdown, useLocalStorage, useKeyboardShortcuts
│   ├── lib/                      # utils.ts (cn), syntax.ts, metrics.ts, storage.ts
│   ├── types/                    # snippet.ts, telemetry.ts
│   ├── App.tsx
│   ├── index.css                 # Tailwind base + CSS theme variables
│   └── main.tsx
├── components.json               # shadcn/ui CLI config
├── tailwind.config.js
├── tsconfig.json
├── vite.config.ts
└── package.json
```

---

## 4. Path Alias & `shadcn/ui` Setup Requirements (For Phase 1)

When Phase 1 begins (after doc approval), configuration requires:
1. `@/*` alias pointing to `./src/*` in both `vite.config.ts` (`resolve.alias`) and `tsconfig.json` (`paths`), plus `@types/node` for `path.resolve`.
2. `components.json` configured for Vite (`"rsc": false`), Tailwind v3 (`"config": "tailwind.config.js"`, `"css": "src/index.css"`), `"style": "new-york"`, `"iconLibrary": "lucide"`, and `"tsx": true`.
3. `tailwindcss-animate`, `clsx`, `tailwind-merge`, `class-variance-authority`, and `lucide-react` installed alongside `shadcn/ui` components added via `npx shadcn@latest add ...`.

---

## 5. Technical Risks & Mitigations

| Risk | Mitigation |
| :--- | :--- |
| **Tailwind v3 vs v4 shadcn CLI mismatch** | Ensure `components.json` explicitly references `tailwind.config.js` (Tailwind v3 mode) or lock compatible CLI flags when installing components. |
| **React 18 peer dependency conflicts** | Verify added Radix / `cmdk` / `react-resizable-panels` versions match React 18 cleanly during Phase 1 install. |
| **Timer drift with `setInterval`** | Drive countdown and WPM elapsed time from `Date.now()` / `performance.now()` delta rather than counting `setInterval` ticks. |
| **Mobile soft-keyboard capture on `div` `onKeyDown`** | Pair focusable container with an accessible visually-hidden `<textarea>` / input bridge if mobile soft keyboards fail to fire standard `keydown` events reliably. |
