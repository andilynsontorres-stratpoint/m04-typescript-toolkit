# M04 — TypeScript toolkit

The M02 async toolkit (`sleep`, `retry`, `withTimeout`, `mapLimit`) ported to strict TypeScript
with generics, plus the Task domain types and a discriminated-union `Result<T, E>`. Zero
`tsc --noEmit` errors; 12/12 self-checks green. Evidence: [`EVIDENCE.md`](./EVIDENCE.md).

Pinned runtime: Node 24 LTS (`.nvmrc` = `24`), TypeScript 7.0.2, `@types/node` 24.19.2, tsx 4.23.15.

## Quick start

```bash
nvm use                 # reads .nvmrc → Node 24
npm install
npm run typecheck       # tsc --noEmit — the only type gate
npm run verify          # 12 self-checks via tsx
npm start               # checks + Task domain demo via tsx
npm run strip           # the same demo through Node's native type stripping
```

## Layout

| Path | Purpose |
| --- | --- |
| `src/types.ts` | `Task`, derived `CreateTaskInput`/`UpdateTaskInput`, `Result<T, E>`, `assertNever` |
| `src/toolkit.ts` | `sleep`, `retry<T>`, `withTimeout<T>`, `mapLimit<T, R>` and their typed errors |
| `src/checks.ts` | the ported `node:assert` self-checks; runnable on its own |
| `src/main.ts` | demo entrypoint: runs the checks, then narrows a `Result` through the Task domain |
| `tsconfig.json` | strict config, `noEmit`; see the flag table below |

## Three ways to run TypeScript on Node

| Command | What runs | What it does and does not do |
| --- | --- | --- |
| `npx tsx src/main.ts` | tsx | Transpiles with esbuild, reads `tsconfig.json`, supports watch mode. The course dev runner. |
| `node src/main.ts` | Node 24 type stripping | Strips annotations and runs; needs erasable syntax and real `.ts` specifiers; **ignores `tsconfig.json` entirely**, so it is not a type check. |
| `tsc` | the compiler | With `noEmit` it only type-checks. This project deliberately produces no build output. |

## `tsconfig.json` flags that matter

| Flag | Why it is on |
| --- | --- |
| `strict` | The module's Definition of Done. `catch` gives `unknown`, not `any`. |
| `module`/`moduleResolution: NodeNext` | Real Node ESM semantics; no bundler assumptions. |
| `allowImportingTsExtensions` | Imports are `./types.ts`; Node's type stripping cannot resolve extensionless specifiers. |
| `verbatimModuleSyntax` | Forces `import type` for type-only imports so nothing is erased by accident. |
| `erasableSyntaxOnly` | Bans `enum`, parameter properties and `namespace`, so `node src/main.ts` can run the same file. |
| `noUncheckedIndexedAccess` | `items[i]` is `T \| undefined`; the port keeps one local, commented assertion instead of weakening the flag. |
| `noEmit` + `skipLibCheck` | `tsc` is the type gate, not a build step; library `.d.ts` files are not re-checked. |

## Design notes

- **Union, not `enum`.** `TaskStatus = "todo" | "in_progress" | "done"` is erasable and matches the
  scaffold's Zod enum. `describeTaskStatus` ends in `assertNever`, so adding a status without
  handling it is a compile error.
- **Deriving inputs with utility types.** `CreateTaskInput` is `Omit<Task, "id" | "status" |
  "createdAt" | "updatedAt"> & { status?: TaskStatus }` — server-owned fields removed, defaulted
  field made optional. `UpdateTaskInput` is `Partial<Pick<Task, "title" | "description" | "status" |
  "dueDate" | "priority">>`, an explicit allow-list, so `id`, `userId` and timestamps cannot be
  patched by accident.
- **`Result<T, E>`** is `{ ok: true; value: T } | { ok: false; error: E }`. Checking `ok` narrows
  both branches; no throwing across the domain boundary and no casts.
- **The `mapLimit` failure flag stays a boolean.** `throw undefined` is legal JavaScript. Tracking
  failure with `failure === undefined` would resolve with holes; the check suite still throws
  `undefined` to prove the port did not regress that (see `knowledge/patterns/async-pitfalls.md`).
- **No ESLint on `.ts`.** `typescript-eslint` peer-requires TypeScript `<6.1`; this stack pins 7.
  The compiler is the gate (arch decision A2).

Deliberately absent: Express, Prisma/Zod runtime imports, database access, task CRUD and UI. M04
only types the domain and ports the toolkit.
