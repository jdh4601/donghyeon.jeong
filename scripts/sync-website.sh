#!/bin/sh
set -eu
cd "$(dirname "$0")/.."
# This checkout is dedicated to the publisher. Only the two generated directories are staged.
git pull --ff-only --quiet
./node_modules/.bin/tsx scripts/publish.ts "${1:?Expected the website vault folder}"
git add -A -- content/articles public/published-media
if ! git diff --cached --quiet; then
  git commit -m "Publish updated Obsidian writing"
fi
git push --quiet origin HEAD:main
