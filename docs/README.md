# DevType Documentation Hub

Welcome to the **DevType** documentation directory. Per [RULES.md](./RULES.md), **all product, architectural, and UI changes follow a Docs-First workflow**: review and update these docs before modifying application code in `src/`.

## Documents

1. **[PRD.md](./PRD.md)** — Product vision, target personas, user flow, split typing + learning experience, phased feature scope, and success criteria.
2. **[TECH_STACK.md](./TECH_STACK.md)** — Baseline vs. target architecture (`Vite + React + TypeScript + Tailwind v3 + shadcn/ui + prism-react-renderer + Vitest`), component mapping, and folder layout.
3. **[RULES.md](./RULES.md)** — Mandatory engineering invariants, `shadcn/ui` & anti-AI-slop rules, portfolio visual alignment (`https://rajx-dev.space/`), typing-engine requirements, snippet/resource standards, and verification gates.

---

## Current Phase Status

- **Current Stage:** **Phase 1 — Completed**
- **Theme Alignment:** Matte obsidian Night mode (`#0f0f11` / `#1a1a1d` / `#e9e9e6`) & Paper light mode (`#e9e9e6` / `#dfdfda` / `#111`), `Plus Jakarta Sans` + `JetBrains Mono` (`tabular-nums`), hairline `1px` borders, inverted pill selectors, and inverted block caret.

## Phase 1 Implementation Checklist

- [x] Set up TypeScript (`tsconfig.json`), `@/*` path alias, and `Vitest` test runner.
- [x] Initialize `shadcn/ui` (`components.json`, `lucide-react`, `tailwindcss-animate`, semantic CSS variables) and remove `@headlessui/react` / `react-icons`.
- [x] Build pure typing engine & metrics helpers (`src/lib/metrics.ts`, `src/hooks/useTypingEngine.ts`) with unit tests fixing `Enter`, `Tab`, first-keypress capture, timer drift, and state resets.
- [x] Upgrade snippet & resource dataset (`src/data/snippets/*`) with logic breakdowns, complexity badges, pitfalls, and verified reference links across 5 languages.
- [x] Build the Monkeytype-inspired open-canvas UI (`ConfigBar`, borderless `TypingArena`, collapsible `ResourcesPanel` rail + mobile `Sheet`, `ResultsCard`, and `CommandMenu`).
- [x] Verify `npm run typecheck`, `npm run lint`, `npm test`, and `npm run build`.
