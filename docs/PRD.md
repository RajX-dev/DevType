# DevType — Product Requirements Document (PRD)

> **Status:** Draft v1.0 (Docs-First Gate — awaiting approval before Phase 1 implementation)  
> **Owner:** Raj Shekhar  
> **Repository:** `DevType` (`https://github.com/RajX-dev/DevType`)

---

## 1. Product Vision & Problem Statement

### Vision
**DevType** is a developer-first **code typing practice and interactive learning platform**. When a developer opens DevType, they land directly in a refined, tactile coding arena where they receive a randomized (or filtered) real code snippet to type—paired with a live **Logic & Resources Side Panel** that breaks down *how* the code works, *why* it is written that way, its time/space complexity, common pitfalls, and curated reference material.

Instead of mindlessly typing random English prose (like general typing trainers) or reading passive tutorials without muscle memory, DevType fuses **syntactic typing fluency** with **active code comprehension**.

### Problem Being Solved
1. **General typing tests don't build developer fluency:** Typing prose does not train brackets (`{}`, `[]`, `()`), pointers/references (`*`, `&`, `->`), scope operators (`::`), semicolons, indentation, or multi-line code rhythm.
2. **Existing code-typing sites miss the "learn the logic" layer:** Developers typing an unfamiliar algorithm (e.g., Quick Sort partitioning or Binary Search overflow-safe `mid`) finish a test without understanding the logic they just typed.
3. **High friction & unpolished UX break flow:** Current MVP code in `src/` has typing-mechanics bugs (e.g., `Enter` inserting `"Enter"`, `Tab` ignored, dropped first keypress, timer/reset desync) and lacks a cohesive design system (`shadcn/ui` + portfolio-grade dark UI craft).

---

## 2. Target Audience & Core Use Cases

| Persona | Goal on DevType | Key Needs |
| :--- | :--- | :--- |
| **CS / DSA Learner** | Build coding speed while reinforcing classic algorithms & data structures | Randomized DSA snippets, step-by-step logic walkthrough, Big-O badges, pitfall callouts |
| **Polyglot / Switching Developer** | Build muscle memory in a new or secondary language syntax | Language switcher (`C++`, `Java`, `C`, `Python`, `TypeScript`), idiom notes, official docs links |
| **Daily Warm-up / Interview Prep** | 30s–2min focused warmup before coding or interviews | Instant keyboard-first start, distraction-free mode, WPM + accuracy + weak-character telemetry |

---

## 3. Core Experience & User Flow

### 3.1 Zero-Friction Entry (Monkeytype Open Canvas + Side Learning Companion)
- Opening the app immediately loads a randomized snippet on an **open, borderless matte canvas**—**no login wall, no heavy card-inside-card boxes, no visual clutter**.
- **Top Minimal Header & Centered Recessed Config Bar (Monkeytype-Inspired):**
  - Minimal top header: `devtype` wordmark on the left with `Command` (`Ctrl+K`) shortcut; clean borderless toggles on the right (`Resources` side panel toggle, `Night / Paper` theme switch).
  - Centered recessed config bar (`#1c1c20` dark / `#dfdfda` paper, zero pill borders): borderless text toggles for `indent` (`Smart` vs `Strict`), Language (`all`, `cpp`, `py`, `ts`, `java`, `c`), Timer (`15`, `30`, `60`, `120`, `zen`), and Difficulty (`all`, `easy`, `med`, `hard`), where active options highlight cleanly in warm champagne-gold.
  - **Distraction Fade:** During active typing, non-essential chrome (header links, config bar, footer hints) subtly dims so only the active code, live timer/WPM, and caret command attention.
- **Primary Centerpiece — Open Typing Canvas:**
  - Clean `JetBrains Mono` code floating directly on the matte canvas (`no-ligatures` so multi-char operators like `->`, `<=`, `===` stay unmistakably legible), subtle line numbers, dimmed untyped text brightening on match, muted crimson error highlights, and a crisp vertical champagne-gold caret.
  - Unfocused blur overlay (`Click here or press any key to focus`) when the editor loses focus; zero layout shift.
  - **Typing starts immediately on the first valid keypress** (including capturing that first character cleanly).
- **Right Side — Logic & Resources Companion (Sleek Open Rail / Responsive `Sheet`):**
  - Sits quietly beside the typing canvas as a sleek hairline-separated column on wide screens (collapsible anytime via `Ctrl+\` or header button for pure Zen mode) and slides out via a `Sheet` drawer on smaller viewports:
    1. **Logic Tab:** Concise plain-English summary, numbered step-by-step algorithm walkthrough (active lines highlighted softly while typing), and Time/Space Big-O readout.
    2. **Notes Tab:** Key takeaways and common pitfalls.
    3. **Docs Tab:** Curated official documentation links (`cppreference`, `Oracle Java`, `Python Docs`, `TypeScript Handbook`, `MDN`, `VisuAlgo`) + related next snippets.

### 3.2 Keyboard-First Test Loop
- **Start:** Type first character directly, click the arena, or press `Start`.
- **During Run:**
  - `Enter` advances cleanly to the next line (`\n`).
  - `Tab` inserts snippet indentation spaces (or optional smart auto-indent mode jumps leading whitespace on `Enter` so developers can focus on logic or strict formatting).
  - `Backspace` reverts character state cleanly (even across line breaks).
  - Live caret auto-scrolls smoothly to keep the active line comfortable in view.
- **Quick Actions (No Mouse Required):**
  - `Esc` or `Tab + Enter` -> Quick restart / reset current snippet.
  - `Cmd/Ctrl + K` -> Open `Command` palette (switch language, jump to topic/difficulty, random snippet, toggle resources panel, toggle theme).
- **Completion:**
  - Ends automatically when the timer reaches `00:00` **or** when the final character of the snippet is typed.
  - Transitions smoothly to a **Monkeytype-Style Post-Run Results View** directly on the open canvas:
    - Hero `64px` numerals on the left (**WPM** & **Accuracy %**) paired with clean typographic breakdowns (`test type`, `raw wpm`, `characters`, `words`, `elapsed`, `personal best`).
    - Direct snippet summary + resource recap and centered borderless action buttons (**Next Random**, **Retry Snippet**, **Review Code**, **Open Logic & Docs**).

---

## 4. Functional Requirements (Phased Scope)

### Phase 1 — Core Engine Fix, `shadcn/ui` Studio & Side Resources Panel (MVP Upgrade)
1. **Fix Existing Typing Engine Bugs (from baseline `src/`):**
   - Map `Enter` -> `\n` and `Tab` -> indentation spaces; ignore non-printable modifier/function keys safely.
   - Capture the first keypress when starting from idle instead of dropping it.
   - Track elapsed time reliably via monotonic timestamps so WPM/accuracy never produce `NaN`, `0`, or stale calculations.
   - Synchronize `Timer`, `TypingBox`, `Navbar`, and `Stats` state cleanly on language change, timer duration change, `Reset`, `Try Again`, and `Next Random`.
2. **Design System & Split-Pane UI (`shadcn/ui`):**
   - Replace legacy `@headlessui/react` / ad-hoc CSS controls with `shadcn/ui` components (`Resizable`, `Tabs`, `Card`, `Badge`, `Button`, `Select`, `Sheet`, `Tooltip`, `ScrollArea`, `Separator`, `Progress`).
   - Dark-first developer aesthetic aligned with Raj's portfolio (`https://rajx-dev.space/`) design direction (with light mode toggle preserved cleanly via CSS variables).
3. **Structured Snippet + Resource Content Model:**
   - Upgrade `codeSnippets` from plain `{ id, title, code }` objects into rich curriculum items containing:
     - `id`, `title`, `language`, `difficulty` (`beginner` | `intermediate` | `advanced`), `category` (`Sorting`, `Searching`, `Recursion`, `Data Structures`, `Syntax`, etc.)
     - `complexity`: `{ time, space }`
     - `summary`, `logicSteps[]`, `keyTakeaways[]`, `pitfalls[]`
     - `resources[]`: `{ label, url, type }`
     - `code` (normalized indentation, `\n` newlines)
   - Expand baseline languages (`cpp`, `java`, `c`) and add `python` and `typescript` starter sets (minimum 5–8 curated snippets per active language).
4. **Randomization & Smart Filtering:**
   - Random snippet selection avoids immediately repeating the just-completed snippet when multiple exist.
   - Filter controls: Language, Difficulty, Category/Topic, and Timer Mode (`15s`, `30s`, `60s`, `120s`, plus `Practice / Untimed`).

### Phase 2 — Active Learning Intelligence & Personal Telemetry
1. **Line-Synced Logic Highlighting:**
   - Optionally map line ranges of a snippet (`lineRange: [start, end]`) to entries in `logicSteps[]` so the side panel subtly highlights the conceptual step currently being typed.
2. **Command Palette (`Cmd/Ctrl + K`):**
   - Instant fuzzy search across snippets, languages, categories, and quick settings using `shadcn/ui` `Command`.
3. **Local Persistence (`localStorage`):**
   - Persist user preferences (theme, language, timer duration, auto-indent toggle, font size, panel collapsed state).
   - Track personal best WPM per language/mode, recent session history, and per-snippet completion / "Mastered" badges.
4. **Richer Post-Run Analytics:**
   - WPM consistency/timeline readout and character-error breakdown (e.g., symbols vs identifiers).

### Phase 3 — Future Expansion (Out of Scope for MVP)
- Custom user snippet import / local collection.
- "Recall / Fill-in-the-Blank" coding challenge mode after typing a snippet.
- Optional cloud sync / developer profiles / shareable result cards.

---

## 5. Non-Functional Requirements

- **Responsiveness & Input Latency:** Keystroke handling to DOM update must stay under `16ms` (60fps+); syntax tokenization must be pre-computed per snippet load, never re-parsed per keystroke.
- **Zero Layout Shift:** Typing area uses stable monospace metrics (`tabular-nums`, fixed/bounded container height, predictable line heights) so typing or cursor movement never causes layout jitter.
- **Accessibility & Keyboard Ergonomics:** Full keyboard navigation across `shadcn/ui` controls, clear focus rings, high color contrast for syntax/errors, and `prefers-reduced-motion` support.
- **Static Deployment Ready:** Builds cleanly as a static Vite SPA (`npm run build`) with Vercel SPA routing (`vercel.json`).

---

## 6. Success Criteria

| Metric | Target |
| :--- | :--- |
| **Typing Mechanics Reliability** | 100% pass rate on automated typing-engine tests (`Enter`, `Tab`, `Backspace`, first-key capture, WPM/accuracy math, reset sync) |
| **Time to First Keystroke** | `< 2 seconds` from page load; zero modal gates |
| **Learning Side Panel Coverage** | 100% of shipped snippets have complete logic steps, Big-O metadata, pitfalls, and verified resource links |
| **Build & Lint Health** | Clean `npm run lint` and `npm run build` with zero errors |
