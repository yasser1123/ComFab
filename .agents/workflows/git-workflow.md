---
description: How to use Git and GitHub for development — branching, commits, PRs
---

# Git & GitHub Workflow

This workflow defines how we use Git and GitHub for the ComFab project, following professional development practices.

## Branching Strategy (Git Flow Lite)

### Branches

| Branch | Purpose | Deploys To |
|---|---|---|
| `main` | Production-ready code | Vercel Production |
| `develop` | Integration branch for features | Vercel Preview (staging) |
| `feature/<name>` | New feature work | — |
| `bugfix/<name>` | Bug fix work | — |
| `hotfix/<name>` | Critical production fix | — |

### Rules

- **Never push directly** to `main` or `develop`
- All work happens in feature/bugfix branches
- Merge to `develop` via Pull Request
- Merge `develop` to `main` for releases

---

## Starting New Work

### 1. Create a Feature Branch

```bash
# Always branch from develop
git checkout develop
git pull origin develop
git checkout -b feature/product-catalog
```

### 2. Make Changes and Commit

Use **semantic commit messages**:

```
<type>(<scope>): <description>
```

| Type | When |
|---|---|
| `feat` | New feature |
| `fix` | Bug fix |
| `docs` | Documentation only |
| `style` | Formatting, no logic change |
| `refactor` | Code restructure, no feature change |
| `test` | Adding/updating tests |
| `chore` | Dependencies, config, tooling |
| `perf` | Performance improvement |
| `ci` | CI/CD pipeline changes |

**Examples:**
```bash
git commit -m "feat(products): add category filtering to product list"
git commit -m "fix(cart): resolve quantity sync issue on refresh"
git commit -m "docs(readme): add deployment instructions"
git commit -m "chore(deps): bump next to 16.1.6"
```

### 3. Push and Create Pull Request

```bash
git push origin feature/product-catalog
```

Then create a PR on GitHub targeting `develop`.

### 4. PR Review Checklist

Before merging, verify:
- [ ] TypeScript types are correct (`npm run type-check`)
- [ ] No lint errors (`npm run lint`)
- [ ] Build succeeds (`npm run build`)
- [ ] No `console.log` left in code
- [ ] Responsive on mobile
- [ ] SEO metadata updated (if new page)

### 5. Merge and Clean Up

After PR is approved and merged:
```bash
git checkout develop
git pull origin develop
git branch -d feature/product-catalog
```

---

## Releases

### Creating a Release

```bash
# On develop, when ready to release
git checkout main
git pull origin main
git merge develop
git tag v0.1.0
git push origin main --tags
```

### Hotfixes (Critical Production Bugs)

```bash
git checkout main
git checkout -b hotfix/fix-checkout-crash
# ... fix the bug ...
git commit -m "fix(checkout): resolve crash on empty cart"
git push origin hotfix/fix-checkout-crash
# Create PR to main AND develop
```

---

## Quick Reference

```bash
# Start feature
git checkout develop && git pull && git checkout -b feature/my-feature

# Commit
git add . && git commit -m "feat(scope): description"

# Push
git push origin feature/my-feature

# After PR merge, clean up
git checkout develop && git pull && git branch -d feature/my-feature
```
