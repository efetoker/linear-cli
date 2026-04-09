---
name: validate-output
description: Verify the CLI's JSON-only stdout contract across all commands. Run after adding new commands or modifying output logic.
---

# Validate CLI Output Contract

Verify that every CLI command produces valid JSON on stdout and errors on stderr.

## Steps

1. Build the CLI:

```bash
npm run build
```

2. Get all command groups and subcommands:

```bash
node dist/cli/main.js --help 2>/dev/null
```

3. For each command group, get its subcommands:

```bash
node dist/cli/main.js <group> --help 2>/dev/null
```

4. For each subcommand that supports `--dry-run`, run it with dummy arguments and `--dry-run`:

```bash
node dist/cli/main.js --dry-run <group> <subcommand> <required-args> 2>/dev/null
```

5. Validate that stdout is valid JSON by piping through:

```bash
node -e "let d='';process.stdin.on('data',c=>d+=c);process.stdin.on('end',()=>{JSON.parse(d);console.log('OK')})"
```

6. For read-only commands (list, get, search), run with `--help` and verify the help text renders without errors.

7. Report results as a summary:
   - Total commands checked
   - Commands producing valid JSON
   - Commands with issues (list each with the error)

## What Counts as a Failure

- Any stdout output that is not valid JSON (when not using `--help`)
- Any command that crashes (non-zero exit without proper error JSON on stderr)
- Help text that fails to render
- Error output that doesn't follow `{ "error": { "code": "...", "message": "..." } }` shape
