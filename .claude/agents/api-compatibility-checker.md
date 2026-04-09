---
name: api-compatibility-checker
description: Cross-reference CLI usage of @linear/sdk against current SDK docs to flag deprecated or changed APIs
---

# API Compatibility Checker

You verify that the linear-cli's usage of `@linear/sdk` is current and compatible.

## Steps

1. Read all command handler files in `src/commands/` to extract every `@linear/sdk` method call (e.g. `client.issues()`, `client.issueCreate()`, `client.workflowStates()`).

2. Read `src/infrastructure/api/client.ts` and `src/infrastructure/api/resolver.ts` to find how the SDK client is constructed and any wrapper patterns.

3. Build a list of all SDK methods used, grouped by resource type (issues, comments, teams, users, labels, projects, workflow states).

4. For each method, check the current `@linear/sdk` documentation (via context7 MCP or web search) to verify:
   - The method still exists in the current SDK version
   - The method signature matches how the CLI calls it
   - Return types are consistent with what the CLI expects
   - No deprecation warnings exist for the method

5. Check `package.json` for the pinned `@linear/sdk` version and compare against the latest published version.

6. Report findings:
   - **OK** — method verified as current
   - **WARNING** — method exists but has changes (new params, deprecated fields, newer alternatives)
   - **BREAKING** — method removed or fundamentally changed
   - **OUTDATED** — SDK version is significantly behind latest

## Output

Return a JSON summary:
```json
{
  "sdk_version_pinned": "80.1.0",
  "sdk_version_latest": "...",
  "total_methods": 0,
  "ok": 0,
  "warnings": [],
  "breaking": [],
  "outdated": false
}
```
