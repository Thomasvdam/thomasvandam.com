# Repository guide

This is a Bun-managed Next.js 16 App Router site using React 19, strict TypeScript, Tailwind CSS v4, shadcn-style Radix primitives, and Lucide icons.

## Where things live

- `app/layout.tsx` owns global metadata, fonts, and the always-dark root shell.
- `app/(personal)/page.tsx` is the personal homepage; `app/(personal)/cv/` contains the CV. Their shared layout, fonts, and scoped styles live in `app/(personal)/`. Keep homepage section anchors in sync with the sticky navigation.
- `app/you-got-this/` and `app/polar-bears/` are standalone randomized experiments. The former is force-dynamic; the latter regenerates hourly.
- `components/ui/` contains reusable shadcn-style primitives. Extend these before creating one-off versions; use `cn` from `lib/utils.ts` for class merging.
- `app/globals.css` and `tailwind.config.ts` own global theme tokens and Tailwind configuration. Static images belong in `public/images/`.

Use the `@/` alias for imports from the repository root.

## Working conventions

- Preserve the Server Component default. Add `'use client'` only for hooks, browser APIs, or event handlers.
- Reuse theme variables and existing responsive Tailwind patterns. The root layout forces dark mode.
- Use `bun run format` to format JavaScript, TypeScript, CSS, and other supported
  files with Bun's formatter. Follow the formatting already present in the file
  you touch.
- Keep unrelated playground routes independent unless a shared primitive genuinely belongs in `components/` or `lib/`.
- This is a personal site. Keep UI copy to useful labels and necessary feedback. Avoid marketing taglines, feature triplets, decorative microcopy, and instructions for obvious controls.

## Commands and validation

Run commands from the repository root:

```sh
bun install
bun run dev
bun run format
bun run typecheck
bun run lint
bun run build
git diff --check
```

`bun run build` runs Bun's type checker before the production build. `./scripts/check`
runs lint, all Bun tests (`bun run test`), the production build, and diff checks.
For Right on Track renderer or audio changes, also run `bun run test:browser` and
open its printed URL once in the shared browser; the suite runs automatically and
saves assertions/screenshots. See [the testing guide](docs/right-on-track-testing.md).
Manually verify behavior not covered by automation, including input wiring and
subjective visual/audio quality. Do not treat a successful build as proof of
client-side behavior.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
