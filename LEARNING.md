# LEARNING.md

Learning log for Retail Copilot: what I learned at each stage, which decisions were made and why,
and questions an interviewer could ask.

---

## Stage 1 — Project skeleton

### What was built

- Node 22 (pinned via `.nvmrc`, managed by `fnm`), pnpm (pinned via `packageManager` + corepack)
- Strict TypeScript, ESLint (type-aware) + Prettier, Vitest
- `src/config.ts`: env config validated with Zod, fail-fast on startup
- GitHub Actions CI: typecheck → lint → format check → tests

### Python → TypeScript map

| Python                             | TypeScript / Node                          |
| ---------------------------------- | ------------------------------------------ |
| `pyproject.toml` / `poetry.lock`   | `package.json` / `pnpm-lock.yaml`          |
| `pyenv` + `.python-version`        | `fnm` + `.nvmrc`                           |
| dev dependency group               | `devDependencies` (`pnpm add -D`)          |
| `mypy --strict`                    | `tsc --noEmit` with `strict: true`         |
| ruff / pylint                      | ESLint (+ typescript-eslint)               |
| black                              | Prettier                                   |
| pytest, `@pytest.mark.parametrize` | Vitest, `it.each`                          |
| Pydantic / pydantic-settings       | Zod (`z.object`, `safeParse`, `z.infer`)   |
| `Literal["a", "b"]`                | `"a" \| "b"` or `z.enum(["a", "b"])`       |
| `Optional[T]`                      | `T \| undefined`                           |
| `if TYPE_CHECKING:` imports        | `import type { ... }`                      |
| type hints ignored at runtime      | Node type stripping: runs `.ts` directly   |
| awaitable (lazy coroutine)         | Promise (**already running** when created) |

### Decisions and why

1. **TypeScript 6.0, not 7.0.** TS 7 (Go rewrite) is faster, but `typescript-eslint` supports only
   `<6.1`. Toolchain compatibility beats being on the latest version.
2. **No build step / no `tsx`.** Node 22 strips types natively. Cost: only erasable syntax is
   allowed (`erasableSyntaxOnly`) — no `enum`, use union types instead.
3. **Max strictness.** `noUncheckedIndexedAccess` makes `arr[i]` return `T | undefined` — JS
   returns `undefined` silently where Python raises `IndexError`.
4. **Type-aware lint (`strictTypeChecked`).** Catches floating promises (forgotten `await`) —
   in JS an un-awaited promise still runs, and its error escapes `try/catch`.
5. **Prettier for formatting, ESLint for correctness.** Separation of concerns; formatting is
   never discussed in code review.
6. **Config via Zod with fail-fast.** Invalid env crashes at startup with all errors listed.
   `loadConfig(env)` takes `env` as a parameter (dependency injection) so tests don't touch
   `process.env`.
7. **CI with `--frozen-lockfile`** so CI installs exactly what is in the lockfile.
8. **Local LLM (Ollama) behind our own interface** — free evals; later compare with a cloud model.

### Interview questions

- What does `strict` include? Why add `noUncheckedIndexedAccess` on top?
- Difference between a Python coroutine and a JS Promise? What is a floating promise and why is
  it dangerous in an agent loop?
- Why validate at runtime with Zod if TypeScript already has types?
- Why `z.coerce.number()` for env vars?
- `dependencies` vs `devDependencies` — what ends up in the production image?
- Why is the lockfile committed, and what does `--frozen-lockfile` protect against?
- Why not use the newest TypeScript?
