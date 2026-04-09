---
name: add-command
description: Step-by-step workflow for adding a new CLI command to linear-cli, with verification at each step.
---

# Add a New CLI Command

Follow these steps in order when adding a new command or subcommand.

## 1. Create or extend the command module

- If this is a new command group, create `src/commands/<group>/index.ts` and individual handler files
- If extending an existing group, add the handler in a new file under the existing group directory
- Handler pattern: async function that takes `(client, opts, globals)` and calls `emitSuccess()` or `emitError()`
- Import shared types from `src/contracts/` (ErrorCode, CommandResult)
- Use the resolver pattern from `src/infrastructure/api/resolver.ts` for name-to-ID lookups

## 2. Wire up the Commander subcommand in the group's index.ts

- Add the subcommand inside the existing `build<Group>Command()` function
- Follow the established pattern:
  - `.command("name [positional]")` with `.description()`
  - `.option("--flag <value>", "description")` for each option
  - Positional args always have a `--flag` alias (e.g. `--issue-id`)
  - `.addHelpText("after", ...)` with at least 2 examples
  - `.action()` that resolves globals, creates client, and calls the handler
- For mutating commands, `--dry-run` is handled globally via `globals.dryRun`

## 3. Register new command groups in main.ts (new groups only)

- If this is a new command group, open `src/cli/main.ts`
- Import `build<Group>Command` from the new module
- Call `program.addCommand(build<Group>Command(program))` alongside the others

## 4. Write help text

- The `--help` output must be self-sufficient for an agent to use the command correctly
- Include concrete examples in the `addHelpText("after", ...)` epilog
- Never use real workspace data in examples — use placeholders like `ENG-123`, `jane@co.com`

## 5. Add tests

- Add contract tests in `tests/contract/<group>.test.ts`
- Follow the existing execa-based pattern: build first, run via `node dist/cli/main.js`
- Test:
  - `--help` exits 0 and shows expected flags
  - Missing API key exits 1 with `AUTH_ERROR`
  - `--dry-run` returns preview JSON without calling API (for mutating commands)
  - Required arg validation exits 1 with `VALIDATION_ERROR`

## 6. Verify

Run these commands and confirm all pass:

```bash
# Lint + format
npx biome check src/

# Build
npm run build

# Tests
npx vitest run

# Help text renders correctly
node dist/cli/main.js <group> <command> --help
```

## 7. Update the skill (if needed)

If the new command adds a new workflow pattern, update `.claude/skills/linear-cli.md` with a usage example.
