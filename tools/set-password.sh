#!/bin/bash
# 잠긴 홈피 비밀번호 바꾸기 — 직접 입력한 비밀번호로 다시 잠그고 올림
#  1. 새 비밀번호를 두 번 받음 (화면에 안 보임)
#  2. .lock/password 와 깃허브 비밀값 LOCK_PASSWORD 를 함께 바꿈
#  3. 새 비밀번호로 다시 잠가 올림 → 예전 비밀번호로 열어 둔 기기도 다시 물어봄
set -e
cd "$(dirname "$0")/.."
read -rsp "새 비밀번호: " p1; echo
read -rsp "한 번 더: " p2; echo
[ -n "$p1" ] || { echo "비밀번호가 비어 있습니다. 바꾸지 않았습니다."; exit 1; }
[ "$p1" = "$p2" ] || { echo "두 번 넣은 비밀번호가 다릅니다. 바꾸지 않았습니다."; exit 1; }
git pull -q --ff-only
printf '%s' "$p1" > .lock/password
printf '%s' "$p1" | gh secret set LOCK_PASSWORD -R precept67/precept67.github.io
unset p1 p2
node tools/lock.mjs
dir=$(cat .lock/dir)
git add "$dir"
git commit -q -m "홈피 비밀번호 바꿈" && git push -q
echo "끝났습니다. 1~2분 뒤 새 비밀번호로 열립니다."
