---
alwaysApply: true
name: frontend-design
description: >-
  Creates distinctive, production-grade UIs for the todoist-ui codebase using
  React (Vite + TypeScript), Tailwind CSS, shadcn/ui, React Router, Zustand,
  Axios, path aliases (@/~), react-hook-form with Zod or Yup, and modern fonts
  and icons. Use when building web components, pages, layouts, or styling tasks
  that must follow this stack and still avoid generic AI-looking interfaces.
license: Complete terms in LICENSE.txt
---

This skill guides creation of distinctive, production-grade frontend interfaces that avoid generic “AI slop” aesthetics, while **strictly matching** the project’s technical stack below.

The user provides frontend requirements: a component, page, application, or interface to build. They may include context about the purpose, audience, or technical constraints.

## Required technology stack

Implement features with this stack unless the repo already pins different versions—then follow the repo:

- **Bootstrap**: **React** with **Vite**, **JavaScript + TypeScript** (`.ts` / `.tsx` for app code).
- **UI**: **Tailwind CSS** + **shadcn/ui** (`src/components/ui`). Support **dark/light mode** (e.g. `next-themes` + `ThemeProvider`) and **responsive** layouts (mobile-first, Tailwind breakpoints).
- **Routing**: **React Router** (v6+) for in-app navigation; use layout routes for shell UI when appropriate.
- **Global state**: **Zustand** for shared client state; prefer small domain stores and `useXxxStore` hooks instead of large React Context trees.
- **HTTP**: **Axios** via a **single shared client** (`baseURL`, interceptors for auth/errors)—do not scatter raw `axios` imports across components.
- **Path aliases**: **`vite.config`** (`resolve.alias`) so **`@`** and **`~`** map to `src/`. Keep **`tsconfig.json`** `compilerOptions.paths` aligned; use **`jsconfig.json`** with the same `paths` only when the tooling setup requires it for JS/IDE resolution—avoid conflicting duplicate definitions.
- **Forms**: **react-hook-form** with **Zod** (preferred, `@hookform/resolvers/zod`) or **Yup** where the codebase already uses it; pair with shadcn **Form** primitives for accessible fields and messages.
- **Typography & icons**: Use **modern, widely trusted** choices seen on strong product UIs—e.g. **Inter**, **Geist Sans**, or **system-ui** stacks via `@fontsource` / CSS; icons via **Lucide React** (fits shadcn) or another consistent set—keep one system per surface.

## Product fit — todoist-ui

This repo is a **task/productivity** product: clarity, predictable hierarchy, and scannable lists matter. Treat bold visual direction as **optional seasoning**: do not break established tokens, shadcn patterns, or copy consistency. Prefer cohesion with existing screens over experimental chrome that hurts usability.

## Design thinking

Before coding, understand the context and commit to a clear aesthetic direction:

- **Purpose**: What problem does this interface solve? Who uses it?
- **Tone**: Minimal, dense productivity, calm editorial, playful, etc.—pick one and execute consistently with Tailwind + shadcn tokens.
- **Constraints**: Stack above (Vite, Router, Zustand, Axios, RHF + Zod/Yup), accessibility, performance.
- **Differentiation**: What makes this screen memorable without fighting the design system?

**CRITICAL**: Intentionality over intensity. Bold maximalism and refined minimalism both work when aligned with the product.

Then implement **working code** that is:

- Production-grade and functional on the mandated stack
- Visually cohesive and memorable within shadcn/Tailwind
- Meticulously refined in spacing, type scale, and motion

## Frontend aesthetics guidelines

Focus on:

- **Typography**: Prefer a **coherent pair** (e.g. one UI sans + optional display) and Tailwind type scale; avoid mixing too many families. Modern defaults (Inter, Geist) are acceptable when used with **distinctive layout, color, and motion**—not as a substitute for design intent.
- **Color & theme**: Use CSS variables / Tailwind theme and shadcn tokens; support light and dark. Commit to a cohesive palette with intentional accent use.
- **Motion**: CSS-first where possible; for React, use the project’s motion approach if present. Prefer **few, high-impact** transitions (staggered reveal, layout hover) over noisy micro-interactions everywhere.
- **Spatial composition**: Clear hierarchy, rhythm, and grid; optional asymmetry or overlap when it serves the UX—not default generic card stacks.
- **Backgrounds & details**: Depth via subtle gradients, borders, and noise only when they match the aesthetic—avoid clichéd purple-on-white hero gradients and filler decoration.

Avoid generic AI-looking tropes: **only** Inter with no hierarchy, purple-gradient-on-white clichés, identical card grids with no context, or cookie-cutter layouts that ignore this app’s structure.

Interpret creatively; vary light/dark, density, and composition **within** the stack. Match implementation depth to the vision: maximalist UIs need richer structure and motion; minimal UIs need precision in type, spacing, and states.

Remember: aim for work that feels **designed for todoist-ui**, not templated—while using React, Vite, Tailwind, shadcn, Router, Zustand, Axios, aliases, and forms as specified above.
