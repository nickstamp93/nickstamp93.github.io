#!/bin/sh
# Puts dist/ on the gh-pages branch, which only ever holds the latest build.
set -e
test -f dist/index.html && test -f dist/app-ads.txt && test -f dist/.nojekyll
remote=$(git remote get-url origin)
from=$(git rev-parse --short HEAD)
name=$(git config user.name); mail=$(git config user.email)
cd dist
rm -rf .git
git init -q -b gh-pages
git add -A
git -c user.name="$name" -c user.email="$mail" commit -qm "Deploy $from"
git push -qf "$remote" gh-pages
rm -rf .git
