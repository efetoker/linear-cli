# linear-cli

Agent-first CLI for Linear. TypeScript 6, ESM, Node >= 22.

## Commands

```bash
npm run build        # tsc → dist/
npm run dev          # tsx src/cli/main.ts (no build needed)
npm test             # vitest run (101 tests, pool: forks)
npm run test:watch   # vitest
npm run lint         # biome check src
npm run format       # biome format --write src
```

## Architecture

```
src/
  bin/linear.ts              # Entrypoint (shebang, imports main.ts)
  cli/main.ts                # Commander program, registers all command groups
  cli/globals.ts             # --pretty, --dry-run, --debug resolution
  commands/{group}/index.ts  # Each group builds a Commander subcommand
  commands/{group}/{verb}.ts # Individual command handlers
  contracts/                 # Shared types: SuccessEnvelope, DryRunEnvelope, ErrorCode, PRIORITY_MAP
  infrastructure/
    api/client.ts            # LinearClient factory (reads config or accepts --api-key)
    api/resolver.ts          # Fuzzy name→ID resolution for teams, users, states, labels, projects, issues
    config/loader.ts         # Zod-validated config at env-paths("linear-cli") → ~/Library/Preferences/linear-cli/config.json
    output/success.ts        # emitSuccess() → JSON envelope on stdout
    output/error.ts          # emitError() → structured error on stderr, exits 1
    output/dry-run.ts        # emitDryRun() → preview envelope on stdout
    logging/debug.ts         # --debug stderr logging
```

Command groups: `init`, `issues`, `comments`, `teams`, `users`, `labels`, `states`, `projects`.

## Output Contract

All commands emit structured JSON. This is the core design constraint — never print free-form text to stdout.

- **Success:** `{ ok: true, data: T, meta: { command } }` via `emitSuccess()`
- **Dry run:** `{ ok: true, dryRun: true, data: { operation, target, input } }` via `emitDryRun()`
- **Errors:** `error [CODE]: message` on stderr via `emitError()` — exits with code 1

Error codes: `CONFIG_ERROR`, `AUTH_ERROR`, `NOT_FOUND`, `AMBIGUOUS_MATCH`, `VALIDATION_ERROR`, `RATE_LIMITED`, `API_ERROR`, `INTERNAL_ERROR`.

## Adding a New Command

1. Create `src/commands/{group}/{verb}.ts` — export a function that takes `(program: Command)` context
2. Wire it in `src/commands/{group}/index.ts`
3. Use `resolveGlobals(program)` for `--pretty`/`--dry-run`/`--debug`
4. Use `createClient()` for API access
5. Use resolvers (`resolveTeam`, `resolveUser`, etc.) for fuzzy name→ID lookups
6. Emit output via `emitSuccess()` / `emitDryRun()` / `emitError()` — never `console.log`

## Testing

- **Contract tests** (`tests/contract/`): invoke the built CLI via `execa`, assert JSON output shape and exit codes
- **Unit tests** (`tests/unit/`): test infrastructure modules in isolation
- **Integration tests** (`tests/integration/`): test flows like `init`

Contract tests are the primary test type. They verify the CLI's public interface without mocking.

## Key Patterns

- **Resolver pattern:** All name-based lookups go through `src/infrastructure/api/resolver.ts` — fetches up to 250 items, filters by case-insensitive match, errors on 0 or >1 matches
- **Priority names:** `PRIORITY_MAP` in `src/contracts/priority.ts` maps `urgent`/`high`/`normal`/`low`/`no` → `1`/`2`/`3`/`4`/`0`
- **Biome** (not ESLint/Prettier): spaces, double quotes, trailing commas, recommended rules
- **Strict TS:** `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`, `verbatimModuleSyntax`
