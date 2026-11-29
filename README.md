# DevType

**Code & Logic Typing Studio** for developers — practice real programming snippets with syntax highlighting, multi-line indentation support, live telemetry, and a synchronized **Logic & Resources Side Panel**.

## Features

- **5 Languages, 23 Curated Snippets:** `C++`, `Python`, `TypeScript`, `Java`, and `C` covering Searching, Sorting, Data Structures, Recursion, and Core Algorithms.
- **Side Learning Companion (`Tabs` / `Sheet`):** Step-by-step logic breakdown (with active-line highlighting while typing), time & space complexity summary, key takeaways, common pitfalls, and official reference links.
- **Developer Typing Ergonomics:** Instant first-keystroke capture, `Enter` newline + toggleable Smart Indent (`Tab` strict mode), zero-lag pre-tokenized Prism syntax highlighting, and `Esc` quick reset.
- **Keyboard-First Studio:** `Ctrl/Cmd + K` Command Palette (`CommandDialog`) to jump to any snippet or studio toggle; `15s`, `30s`, `60s`, `120s`, and untimed `Zen` modes.
- **Night & Paper Themes:** Matte obsidian dark mode (`#0f0f11` / `#1a1a1d`) and archival paper light mode (`#e9e9e6`), built with `shadcn/ui` (`new-york`) and `lucide-react`.
- **Local Progress Persistence:** Saves preferences, language personal bests, and mastered snippets in `localStorage`.

## Tech Stack

- **React 18** + **TypeScript** + **Vite 7**
- **Tailwind CSS v3** + **shadcn/ui** + **Lucide Icons**
- **prism-react-renderer** (pre-tokenized once per snippet load)
- **Vitest** + **React Testing Library**

## Getting Started

```bash
npm install
npm run dev
```

## Verification Commands

```bash
npm run typecheck
npm run lint
npm test
npm run build
```

## Documentation

See [`docs/README.md`](./docs/README.md) for the **Docs-First** governance index ([PRD](./docs/PRD.md), [Tech Stack](./docs/TECH_STACK.md), and [Rules](./docs/RULES.md)).
