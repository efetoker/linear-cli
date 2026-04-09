---
name: release
description: Bump version, validate, tag, build, and publish an npm release
disable-model-invocation: true
---

# Release Workflow

Follow these steps to publish a new release of linear-cli.

## 1. Pre-flight checks

```bash
npx biome check src/
npx vitest run
npm run build
node dist/cli/main.js --help  # smoke test
```

All must pass before proceeding.

## 2. Bump version

The version is in `package.json`. Update it following semver:
- **patch** (0.x.Y): bug fixes
- **minor** (0.X.0): new commands or features
- **major** (X.0.0): breaking changes

## 3. Update changelog

If `CHANGELOG.md` exists, add an entry for the new version with a summary of changes since the last tag:

```bash
git log $(git describe --tags --abbrev=0)..HEAD --oneline
```

## 4. Commit and tag

```bash
git add package.json CHANGELOG.md
git commit -m "release: v<version>"
git tag v<version>
```

## 5. Build for publish

```bash
npm run build
```

Verify the dist/ output looks correct.

## 6. Publish (requires user confirmation)

**Ask the user before running this step.**

```bash
npm publish
```

## 7. Push

```bash
git push origin main --tags
```

## 8. GitHub release (optional)

```bash
gh release create v<version> --title "v<version>" --notes "$(git log $(git describe --tags --abbrev=0 HEAD~1)..HEAD --oneline)"
```
