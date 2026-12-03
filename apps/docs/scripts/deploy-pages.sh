#!/usr/bin/env bash
#
#STELE UI — Publicizing the Doke in the Wave `gh-pages`
# ────────────────────────────────────────────────────────────────────────────
# Hand-to-hand publication on hostings with branches `gh-pages`I. Script
# Gather the dock and put the contents out `apps/docs/dist` separate branch
# `gh-pages` Same remote.
#
# Start from the root of the repository:
#
#     bash apps/docs/scripts/deploy-pages.sh              # assembly + publication
#     bash apps/docs/scripts/deploy-pages.sh --dry-run    # Assembly only
#     DOCS_BASE=/ bash apps/docs/scripts/deploy-pages.sh  # Publication at the root
#
# Changed:
# DOCS_SITE is the website’s canon address (by default)
# DOCS_BASE is a publication sub-catalogue (by default) `/<repo>`)
# DOCS_REMOTE - remote for push `origin`)
# DOCS_BRANCH - Publication branch (by default) `gh-pages`)
#
# Attention to: remote this repository - `.../stele-ui/ui.git`, so
# The car’s gonna be a good one `/ui`, and canonical in `astro.config.mjs`, `sitemap.xml` and
# `robots.txt` — `https://stele-ui.github.io/stele-ui/`. Publicize with the manifest
# values, otherwise canonical and real address will spread:
#
#     DOCS_SITE=https://stele-ui.github.io DOCS_BASE=/stele-ui \
#       bash apps/docs/scripts/deploy-pages.sh
#
# Why `git worktree`, not `git subtree`: Subtree rewrites history
# The main tree and it requires a clean index. Worktree gives a temporary worker
# Catalog on branch `gh-pages`, which is simply copied `dist` - Principal
# The branch doesn’t touch at all

set -euo pipefail

DRY_RUN=0
for arg in "$@"; do
  case "$arg" in
    --dry-run) DRY_RUN=1 ;;
    -h|--help) sed -n '2,30p' "$0"; exit 0 ;;
    *) echo "♪ Unknown argument: $arg" >&2; exit 2 ;;
  esac
done

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/../../.." && pwd)"
DIST="$ROOT/apps/docs/dist"
REMOTE="${DOCS_REMOTE:-origin}"
BRANCH="${DOCS_BRANCH:-gh-pages}"

cd "$ROOT"

# ── Address of publication ────────────────────────────────────────────────────────
# From remote view `ssh://git@host:port/<owner>/<repo>.git` We’ll take it `<repo>`:
# GitHub Pages for the project is from a sub-catalogue with the name of the repository.
remote_url="$(git remote get-url "$REMOTE" 2>/dev/null || echo "")"
repo_name="$(printf '%s' "$remote_url" | sed -E 's#.*/##; s#\.git$##')"
owner_name="$(printf '%s' "$remote_url" | sed -E 's#.*/([^/]+)/[^/]+$#\1#')"

if [ -z "$repo_name" ]; then
  echo "♪ Could not identify the name of the remote repository “$REMOTE»." >&2
  echo "  Hand-to-hand: DOCS_SITE =... DOCS_BASE =... $0" >&2
  exit 1
fi

if [ "$repo_name" = "${owner_name}.github.io" ]; then
  DEFAULT_BASE="/"
else
  DEFAULT_BASE="/${repo_name}"
fi

export DOCS_SITE="${DOCS_SITE:-https://${owner_name}.github.io}"
export DOCS_BASE="${DOCS_BASE:-$DEFAULT_BASE}"

echo "♪ Repository:  $remote_url"
echo "▪ Publication:   ${DOCS_SITE}${DOCS_BASE%/}/"
echo "♪ The branch:        $BRANCH"

# ── Building ──────────────────────────────────────────────────────────────────
echo "♪ Artifacts generation"
pnpm gen

# Clean the past assembly: `.prerender` Keeps the collected cups, and after the editing
# The seizure (alias, plagiarians) of an obsolete cup can drop an incredible
# a flat-place assembly. Publication is not a place to save 8 seconds.
echo "♪ Cleaning past assembly"
rm -rf apps/docs/dist apps/docs/.astro apps/docs/node_modules/.astro

echo "▪ Collection of documentation"
pnpm build:docs

# `Jekyll` ignores the catalogues starting with the emphasis, and the whole
# Astro’s gang is in the `_astro`Without this file, styles and scripts
# Give me 404
touch "$DIST/.nojekyll"

if [ ! -f "$DIST/index.html" ]; then
  echo "♪ B $DIST is not index.html; the assembly failed." >&2
  exit 1
fi

if [ "$DRY_RUN" -eq 1 ]; then
  echo "♪ The assembly is ready: $DIST (dismissed, --dry-run)"
  exit 0
fi

# ── Publication via temporary worktree ─────────────────────────────────────
WORKTREE="$(mktemp -d "${TMPDIR:-/tmp}/stele-gh-pages.XXXXXX")"
cleanup() {
  git worktree remove --force "$WORKTREE" >/dev/null 2>&1 || rm -rf "$WORKTREE"
  git worktree prune >/dev/null 2>&1 || true
}
trap cleanup EXIT

if git show-ref --verify --quiet "refs/heads/$BRANCH"; then
  git worktree add --force "$WORKTREE" "$BRANCH" >/dev/null
elif git ls-remote --exit-code --heads "$REMOTE" "$BRANCH" >/dev/null 2>&1; then
  git fetch "$REMOTE" "$BRANCH" >/dev/null
  git worktree add --force --track -b "$BRANCH" "$WORKTREE" "$REMOTE/$BRANCH" >/dev/null
else
  echo "♪ The branches $BRANCH is not yet -- creating an orphan"
  git worktree add --force --detach "$WORKTREE" >/dev/null
  git -C "$WORKTREE" checkout --orphan "$BRANCH" >/dev/null 2>&1
  git -C "$WORKTREE" rm -rq --cached . >/dev/null 2>&1 || true
fi

echo "♪ Copying the assembly in worktree"
# Clean everything except the service catalogue git: shouldn’t be in the publishing branch
# stay the files from past collections (other than dead cups).
find "$WORKTREE" -mindepth 1 -maxdepth 1 ! -name '.git' -exec rm -rf {} +
cp -R "$DIST/." "$WORKTREE/"

git -C "$WORKTREE" add -A

if git -C "$WORKTREE" diff --cached --quiet; then
  echo "♪ No change — publication not required"
  exit 0
fi

SHORT_SHA="$(git rev-parse --short HEAD)"
git -C "$WORKTREE" commit -q \
  -m "Docs: publication of the dock ${SHORT_SHA}" \
  -m "Apps/docs collected (Astro 7 + SolidJS + Tailwind 4)."

echo "♪ Push in $REMOTE/$BRANCH"
git -C "$WORKTREE" push "$REMOTE" "HEAD:$BRANCH"

echo "♪ Ready: ${DOCS_SITE}${DOCS_BASE%/}/"
echo "  Remember to indicate this branch in Settings ♪ Pages ♪ Source: Deploy from a Branch."
