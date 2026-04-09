# Contributing

Thanks for your interest in linear-cli.

## Getting Started

```bash
git clone https://github.com/efetoker/linear-cli.git
cd linear-cli
npm install
npm run build
```

Node.js >= 22 required.

## Running Tests

```bash
npm test
```

All tests must pass before submitting a PR.

## Linting

```bash
npm run lint
npm run format
```

## Guidelines

- **JSON stdout, errors to stderr** — all commands follow this convention
- **Dry-run on mutations** — every mutating command must support `--dry-run`
- **Help text is documentation** — `--help` should be self-sufficient for discovering usage
- **Fuzzy name resolution** — use resolvers from `src/infrastructure/api/resolver.ts` for name-based lookups
- **No workspace-specific values** — help text and source must not contain hardcoded workspace IDs, team names, or user data
- **Tests required** — new commands need test coverage in `tests/`

## Adding a New Command

1. Create `src/commands/{group}/{verb}.ts` with a handler function
2. Wire it in `src/commands/{group}/index.ts`
3. Use `resolveGlobals(program)` for `--pretty`/`--dry-run`/`--debug`
4. Use `createClient()` for API access
5. Emit output via `emitSuccess()` / `emitDryRun()` / `emitError()` — never `console.log`
6. Add `--help` text with description and usage examples
7. Add tests in `tests/`

## Submitting Changes

1. Fork the repo and create a feature branch
2. Make your changes with tests
3. Run `npm test` and `npm run lint`
4. Open a PR with a clear description of what changed and why

## License

By contributing, you agree that your contributions will be licensed under the MIT License.
