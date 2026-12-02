# Semantic Versioning Setup

This document explains how Servobill's semantic versioning system works and how to use it effectively.

## Overview

Forgejo runs the checks for changes to ServoBill. The GitHub mirror uses [semantic-release](https://semantic-release.gitbook.io/) to analyze commits on `main` and calculate the next version. The GitHub workflow reserves the tag, builds and pushes its Docker images, then publishes the release with its notes and assets.

## Commit Message Convention

Use conventional commit messages to trigger appropriate version bumps:

### Commit Types

| Type | Description | Version Bump |
|------|-------------|--------------|
| `feat:` | New features | Minor |
| `fix:` | Bug fixes | Patch |
| `docs:` | Documentation changes | No release |
| `style:` | Code style changes (formatting, etc.) | Patch |
| `refactor:` | Code refactoring | Patch |
| `perf:` | Performance improvements | Patch |
| `test:` | Adding or updating tests | No release |
| `build:` | Build system changes | Patch |
| `ci:` | CI/CD changes | Patch |
| `chore:` | Maintenance tasks | Patch |
| `revert:` | Reverting previous commits | Patch |

### Breaking Changes

To indicate a breaking change that requires a major version bump, include `BREAKING CHANGE:` in your commit message:

```
feat: redesign user interface

BREAKING CHANGE: API endpoints have changed and are no longer backward compatible
```

### Examples

```bash
# Patch release (1.0.0 -> 1.0.1)
git commit -m "fix: resolve login authentication issue"

# Minor release (1.0.0 -> 1.1.0)
git commit -m "feat: add invoice template customization"

# Major release (1.0.0 -> 2.0.0)
git commit -m "feat: redesign user interface

BREAKING CHANGE: API endpoints have changed and require migration"
```

## Workflow

### 1. Development

1. Create a feature branch from main
2. Make your changes
3. Use conventional commit messages
4. Push to your branch

### 2. Release Process

1. Merge the branch to `main` after the Forgejo checks pass.
2. The GitHub workflow analyzes the commits and reserves a release tag when they qualify for a version bump.
3. The Docker job builds and publishes the images for that tag.
4. The GitHub workflow publishes the hosted release after the image build succeeds.

### 3. Deployment

After a release is created, you can deploy using:

```bash
# Deploy latest version
./deploy/dockerized/deploy.sh

# Deploy specific version
VERSION=1.2.3 ./deploy/dockerized/deploy.sh
```

## Configuration

The semantic versioning is configured in `.releaserc.json`:

- **Branches**: Only the `main` branch triggers releases
- **Plugins**: Commit analysis and release-note generation.
- **GitHub**: The workflow reserves or recovers the tag and uses `gh` to publish the hosted release with its notes, Compose file, `env.example`, and deployment guide.
- **No release commits**: GitHub is a mirror of the Forgejo repository, so
  semantic-release does not commit a changelog or version bump there (that
  made the two diverge). The version lives in the tag and the release notes.

The GitHub workflow installs release tooling from [`scripts/release/pnpm-lock.yaml`](../scripts/release/pnpm-lock.yaml). Its [pnpm configuration](../scripts/release/pnpm-workspace.yaml) removes the npm and GitHub publishing plugins from the installed dependency tree. The application uses its own npm lockfile.

To preview the release locally, use a full checkout of the GitHub mirror and credentials that can pass GitHub release verification. Install the pinned tools, then run the preview.

```bash
pnpm --dir scripts/release install --frozen-lockfile --ignore-scripts
pnpm --dir scripts/release preview
```

## CI: Forgejo and GitHub

The repository runs CI on two systems, each with its own workflow folder:

| Where | Folder | What runs |
|---|---|---|
| Forgejo (primary) | `.forgejo/workflows/` | `checks.yml`: lint, type check, build, unit and Postgres tests on every pull request and branch push |
| GitHub (mirror) | `.github/workflows/` | `release.yml`: tag reservation on `main`, Docker images, then the hosted release. |

Forgejo only reads `.forgejo/workflows/` as soon as that folder exists, and
GitHub only reads `.github/workflows/`, so neither runs the other's jobs.

## Docker Images

`weekly-docker-build.yml` ("Docker Images") builds three images for
`linux/amd64` and `linux/arm64`, each on a native runner:

- `ghcr.io/kellertobias/servobill/app` - Next.js application
- `ghcr.io/kellertobias/servobill/workers` - background workers
- `ghcr.io/kellertobias/servobill/backup` - backup and restore

Tags: the release (`v1.2.3`), the major version (`v1`) and `latest`.

It runs after every release, every Sunday (rebuilds the latest release with
current base images) and by hand (Actions → Docker Images → Run workflow, with
an option to only build without pushing).

## Troubleshooting

### No Release Created

If no release is created, check:

1. **Commit Messages**: Ensure you're using conventional commit format
2. **Branch**: Only pushes to `main` trigger releases
3. **Workflow**: Check GitHub Actions for any failures

### Manual Release

To create a release manually:

1. Go to GitHub Actions
2. Select the "Semantic Release" workflow
3. Click "Run workflow"
4. Select the main branch

### Version Conflicts

If you need to force a specific version:

1. Create a commit with the desired version in the message
2. Use `BREAKING CHANGE:` for major versions
3. Use `feat:` for minor versions
4. Use `fix:` for patch versions

## Best Practices

1. **Use Conventional Commits**: Always use the conventional commit format
2. **Small, Focused Commits**: Make small, focused commits with clear messages
3. **Test Before Release**: Ensure all tests pass before merging to main
4. **Review Release Notes**: Check the generated release notes for accuracy
5. **Tag Important Releases**: Consider manually tagging important releases

## Migration from Manual Versioning

If you're migrating from manual versioning:

1. Set the current version in `package.json`
2. Create a commit with the current version as a tag
3. Start using conventional commits
4. The system will automatically handle future releases

## Support

For issues with semantic versioning:

1. Check the [semantic-release documentation](https://semantic-release.gitbook.io/)
2. Review GitHub Actions logs
3. Check the `.releaserc.json` configuration
4. Ensure commit messages follow the convention
