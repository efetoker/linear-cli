---
name: linear-cli
description: Use the linear CLI to manage Linear issues, comments, projects, teams, labels, states, and users from the command line. JSON output, dry-run support.
---

# Linear CLI Skill

You have access to the `linear` CLI for managing Linear workspaces.

## Discovery

Always start by discovering available commands:

```bash
linear --help                    # list all command groups
linear <group> --help            # list subcommands in a group
linear <group> <command> --help  # full usage for a specific command
```

## Safety

Before any mutating command (create, update, delete, assign, state), use `--dry-run`:

```bash
linear --dry-run issues create --team Engineering --title "New feature"
```

Global flags (`--pretty`, `--dry-run`, `--debug`) can appear before or after the command group.

## Output

- Successful output is always JSON on stdout
- Errors go to stderr as JSON with non-zero exit code (`{ "error": { "code": "...", "message": "..." } }`)
- Use `--pretty` for indented JSON when reading output
- Debug info goes to stderr with `--debug`

## Common Workflows

### Find and read an issue
```bash
linear issues search "payment bug" --team Engineering
linear issues get ENG-123
```

### Create an issue
```bash
linear --dry-run issues create --team Engineering --title "Bug report" --description "Details"
linear issues create --team ENG --title "Bug report" --priority high --label "bug"
```

### Update an issue
```bash
linear issues update ENG-123 --state Done
linear issues assign ENG-123 jane@co.com
linear issues state ENG-123 "In Progress"
```

### Comments
```bash
linear comments list ENG-123
linear comments add ENG-123 --body "Work complete"
linear comments reply <comment-id> --body "Thanks"
```

### Discover workspace structure
```bash
linear teams list
linear teams get Engineering
linear users list
linear labels list --team Engineering
linear states list --team Engineering
linear projects list
linear projects get <project-id>
```

## Configuration

Config file at `~/Library/Preferences/linear-cli/config.json` (macOS) or platform-specific path.

Run `linear init` for interactive setup. Requires a Linear API key (Personal API keys from Linear Settings > API).

## Key Behaviors

- All identifiers support both human-readable keys (ENG-123) and UUIDs
- Positional args have `--flag` aliases: `linear issues get ENG-123` = `linear issues get --issue-id ENG-123`
- `--label` is repeatable: `--label "bug" --label "urgent"`
- Priority values: `urgent`, `high`, `normal`, `low`, `no` (no priority)
- Delete requires `--yes` in non-interactive mode
- Pagination via `--limit` and `--after <cursor>` (cursor returned in response)
