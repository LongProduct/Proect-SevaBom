#!/bin/bash
# Publishes ONLY SEVAGO_COMPONENT_HANDOFF.html to its own public GitHub Pages repository.
# The link stays the same on every update. The main project is not committed or pushed.
set -euo pipefail
REPO=LongProduct/sevago-component-handoff
FILE="$(cd "$(dirname "$0")/../.." && pwd)/SEVAGO_COMPONENT_HANDOFF.html"
# Same GitHub noreply identity as the main project.
NAME="$(git -C "$(dirname "$FILE")" config user.name)"; MAIL="$(git -C "$(dirname "$FILE")" config user.email)"
WORK="$(mktemp -d)"; trap 'rm -rf "$WORK"' EXIT
gh repo clone "$REPO" "$WORK" -- -q 2>/dev/null
cp "$FILE" "$WORK/index.html"; touch "$WORK/.nojekyll"
cd "$WORK"; git checkout -q -B main; git add index.html .nojekyll
if git diff --cached --quiet; then echo "Không có thay đổi."; exit 0; fi
git -c user.name="$NAME" -c user.email="$MAIL" commit -q -m "Update component handoff $(date +%Y-%m-%d\ %H:%M)"; git push -q origin main
echo "Đã đẩy. Link cập nhật sau khoảng 1 phút: https://longproduct.github.io/sevago-component-handoff/"
