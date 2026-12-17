#!/usr/bin/env bash
# 本地发版自动化：mac 上出 universal dmg → 回传核对 → gh release 发布 → digest 交叉核对。
#
# 用法：
#   bash scripts/release-local.sh <X.Y.Z> [--mac-only] [--dry-run]
#
#   --mac-only   明确声明这一版不发 Windows 包（默认也是先发 mac 再补 exe；加这个 flag 后收尾只提示不催）。
#                release 会缺一个资产，verify-release.mjs 会报 asset-missing。
#   --dry-run    只打印将要执行的本地/远端命令（含展开后的版本号与路径），不 ssh、不构建、不发布
#
# 环境变量（都可覆盖）：
#   APP_REPO   app 仓库路径（默认 ../aibox-app，相对本仓）
#   MAC_HOST   mac 真机地址（默认 mac@192.168.1.10）
#   MAC_KEY    ssh 私钥（默认 ~/.ssh/aibox_mac）
#   RELNOTE    发布说明文件（默认 /tmp/relnote.md）
#   OUT_DIR    回传产物落地目录（默认 ../tmp/release，落在两个 git 仓之外）
#
# 为什么不用 CI —— 见 docs/internal/LOCAL-RELEASE-RUNBOOK.md 头部：
#   GitHub 免费 macOS runner 池自 2026-12-04 起「not acquired … capacity constraints」，
#   排队 24 小时后被自动取消、publish job 直接 skipped；2026-12-10 起连续一周如此。
#   mac 侧则长期连不上 github.com:443（RPC failed; curl 28），所以源码要由 WSL 传过去、
#   包要由 WSL 拉回来、release 由 WSL 上的 gh 创建。
#
# 为什么 `--target main` 不能传 sha —— v0.1.52 实测：哪怕传的就是 main HEAD 的 sha，
#   `gh release create` 也报 422 `target_commitish is invalid`（只认分支名/已存在 ref）。
#   因此发版前必须保证 `origin/main` 的 HEAD 正好是你要发的那个 commit（preflight 会拒）。
#
# preflight 是 fail-closed 的：不在 git 仓 / 分支不对 / 工作区脏 / tag 撞车 / HEAD≠origin/main /
#   没有 /tmp/relnote.md → 退出码 1，一条 ssh 都不发。
#   `--dry-run` 的例外：上面这些「仓库状态」问题只打 ⚠️ 警告（否则脏工作区时连计划都看不到），
#   但会明确写「正式跑会中止」；正式跑一律退出 1。

set -euo pipefail

SITE_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
APP_REPO="${APP_REPO:-$(cd "$SITE_DIR/.." && pwd)/aibox-app}"
MAC_HOST="${MAC_HOST:-mac@192.168.1.10}"
MAC_KEY="${MAC_KEY:-$HOME/.ssh/aibox_mac}"
RELNOTE="${RELNOTE:-/tmp/relnote.md}"
OUT_DIR="${OUT_DIR:-$(cd "$SITE_DIR/.." && pwd)/tmp/release}"
GH_REPO="imAiBOX/aibox-releases"
export GH_PROMPT_DISABLED=1 # 没登录时直接报错，而不是挂着等输入

usage() {
  sed -n '2,12p' "${BASH_SOURCE[0]}" | sed 's/^# \{0,1\}//'
  exit "${1:-0}"
}

VER=""
MAC_ONLY=0
DRY=0
for arg in "$@"; do
  case "$arg" in
    --mac-only) MAC_ONLY=1 ;;
    --dry-run) DRY=1 ;;
    -h | --help) usage 0 ;;
    --*) echo "未知参数：$arg（--help 看用法）" >&2; exit 2 ;;
    *)
      if [ -n "$VER" ]; then echo "只能给一个版本号（已给 $VER，又给 $arg）" >&2; exit 2; fi
      VER="$arg"
      ;;
  esac
done

[ -n "$VER" ] || { echo "缺版本号。例：bash scripts/release-local.sh 0.1.61 --dry-run" >&2; exit 2; }
[[ "$VER" =~ ^[0-9]+\.[0-9]+\.[0-9]+$ ]] || { echo "版本号必须形如 0.1.61（不带 v、不要后缀）：$VER" >&2; exit 2; }

TAG="v$VER"
DMG="AiBOX-$TAG-macos-universal.dmg"
EXE="AiBOX-$TAG-windows-x64.exe"
B='$HOME/aibox-build' # 远端字面量，故意不展开
LOCAL_DMG="$OUT_DIR/$DMG"

CMD_COUNT=0
STATE="什么都没变（还没连 mac，也没动线上）"

c_bold=$'\033[1m'; c_dim=$'\033[2m'; c_red=$'\033[31m'; c_green=$'\033[32m'; c_yellow=$'\033[33m'; c_off=$'\033[0m'
if [ ! -t 1 ] || [ -n "${NO_COLOR:-}" ]; then c_bold=""; c_dim=""; c_red=""; c_green=""; c_yellow=""; c_off=""; fi

STEP_N=0
step() {
  STEP_N=$((STEP_N + 1))
  [ "$STEP_N" -gt 1 ] && printf '\n'
  printf '%s==> %s%s\n' "$c_bold" "$*" "$c_off"
}
note() { printf '    %s%s%s\n' "$c_dim" "$*" "$c_off"; }
ok() { printf '    %s✓%s %s\n' "$c_green" "$c_off" "$*"; }
warn() { printf '    %s⚠%s  %s\n' "$c_yellow" "$c_off" "$*"; }

# die <发生了什么>：统一收尾，「停在哪一步 + 线上现在是什么状态」
die() {
  printf '\n%s==> ✗ 中止：%s%s\n' "$c_red" "$1" "$c_off" >&2
  printf '    线上状态：%s\n' "$STATE" >&2
  exit 1
}

# ── 命令执行器（dry-run 只打印）───────────────────────────────────────────────
run() { # run <本地命令…>
  CMD_COUNT=$((CMD_COUNT + 1))
  local shown="" a
  for a in "$@"; do
    if [[ "$a" =~ ^[A-Za-z0-9_.:/=@%+,-]+$ ]]; then
      shown+="$a "
    else
      shown+="'${a//\'/\'\\\'\'}' "
    fi
  done
  printf '    %s$ %s%s\n' "$c_dim" "${shown% }" "$c_off" >&2
  [ "$DRY" = 1 ] && return 0
  "$@"
}

SSH_OPTS=(
  -o ConnectTimeout=8 -o BatchMode=yes -o StrictHostKeyChecking=accept-new
  -o ServerAliveInterval=30 -o ServerAliveCountMax=20
  -i "$MAC_KEY"
)
# 远端命令默认在登录 shell 之外跑，环境变量必须显式带（mac 上没有 en_US.UTF-8）
REMOTE_ENV='export PATH=$HOME/.cargo/bin:$HOME/aibox-build/node/bin:$HOME/aibox-build/pnpm:$PATH; export PNPM_HOME=$HOME/aibox-build/pnpm; export COREPACK_HOME=$HOME/aibox-build/corepack; export LC_ALL=C;'

ssh_run() { # ssh_run <远端命令字符串> [stdin 文件]
  CMD_COUNT=$((CMD_COUNT + 1))
  local cmd="$1" stdin_file="${2:-}"
  if [ -n "$stdin_file" ]; then
    printf '    %s[%s] %s < %s%s\n' "$c_dim" "$MAC_HOST" "$cmd" "$stdin_file" "$c_off" >&2
  else
    printf '    %s[%s] %s%s\n' "$c_dim" "$MAC_HOST" "$cmd" "$c_off" >&2
  fi
  [ "$DRY" = 1 ] && return 0
  if [ -n "$stdin_file" ]; then
    ssh "${SSH_OPTS[@]}" "$MAC_HOST" "$cmd" <"$stdin_file"
  else
    ssh "${SSH_OPTS[@]}" "$MAC_HOST" "$cmd"
  fi
}

ssh_capture() { # ssh_capture <远端命令字符串> → stdout（dry-run 打印后返回空）
  CMD_COUNT=$((CMD_COUNT + 1))
  printf '    %s[%s] %s%s\n' "$c_dim" "$MAC_HOST" "$1" "$c_off" >&2
  [ "$DRY" = 1 ] && return 0
  ssh "${SSH_OPTS[@]}" "$MAC_HOST" "$1"
}

# ── preflight ────────────────────────────────────────────────────────────────
step "0/8 preflight（本地仓库状态，fail-closed）"
PF_FAIL=0
pf_ok() { ok "$*"; }
pf_bad() { # pf_bad <说明> —— 正式跑直接计数，dry-run 只警告
  if [ "$DRY" = 1 ]; then warn "$*  ${c_yellow}（dry-run 不中止；正式跑会退出 1）${c_off}"; else printf '    %s✗%s %s\n' "$c_red" "$c_off" "$*"; fi
  PF_FAIL=$((PF_FAIL + 1))
}

if [ -d "$APP_REPO/.git" ] && git -C "$APP_REPO" rev-parse --git-dir >/dev/null 2>&1; then
  pf_ok "app 仓：$APP_REPO"
else
  pf_bad "找不到 app 仓（$APP_REPO 不是 git 仓）。可用 APP_REPO=/路径/aibox-app 覆盖"
fi

if [ "$PF_FAIL" = 0 ]; then
  BRANCH="$(git -C "$APP_REPO" branch --show-current)"
  if [ "$BRANCH" = "main" ]; then pf_ok "分支：main"; else pf_bad "当前分支是「$BRANCH」，发版必须在 main"; fi

  DIRTY="$(git -C "$APP_REPO" status --porcelain)"
  if [ -z "$DIRTY" ]; then
    pf_ok "工作区干净（git archive HEAD 只带已提交内容）"
  else
    pf_bad "工作区有未提交改动（$(printf '%s' "$DIRTY" | wc -l) 个条目）——先提交或 stash，否则发出去的包里没有它们"
    printf '%s\n' "$DIRTY" | sed -n '1,5p' | sed 's/^/        /'
  fi

  HEAD_SHA="$(git -C "$APP_REPO" rev-parse HEAD)"
  ORIGIN_SHA="$(git -C "$APP_REPO" rev-parse origin/main 2>/dev/null || echo "(没有 origin/main)")"
  if [ "$HEAD_SHA" = "$ORIGIN_SHA" ]; then
    pf_ok "HEAD = origin/main = ${HEAD_SHA:0:12}（--target main 才能指到这个 commit）"
  else
    pf_bad "HEAD 与 origin/main 不一致：HEAD=${HEAD_SHA:0:12} origin/main=${ORIGIN_SHA:0:12}（--target 只认 main，请先 push/同步）"
  fi

  if git -C "$APP_REPO" rev-parse -q --verify "refs/tags/$TAG" >/dev/null; then
    pf_bad "tag $TAG 已存在（本地）——换版本号，或确认是重发后手工删 tag"
  else
    pf_ok "tag $TAG 未被占用（本地）"
  fi
  if [ "$DRY" = 1 ]; then
    note "（dry-run 跳过了远端 tag 查询；正式跑会 git ls-remote 再确认一次）"
  else
    REMOTE_TAG="$(git -C "$APP_REPO" ls-remote --tags origin "refs/tags/$TAG" 2>/dev/null || true)"
    if [ -n "$REMOTE_TAG" ]; then pf_bad "tag $TAG 已存在于 origin（远端）"; else pf_ok "tag $TAG 未被占用（远端）"; fi
  fi
fi

if [ -s "$RELNOTE" ]; then
  pf_ok "发布说明：$RELNOTE（$(wc -c <"$RELNOTE" | tr -d ' ') 字节）"
else
  pf_bad "发布说明 $RELNOTE 不存在或为空——先写：$RELNOTE（gh release create --notes-file 用它）"
fi

if command -v gh >/dev/null 2>&1; then pf_ok "gh 可用：$(gh --version 2>/dev/null | sed -n '1p')"; else pf_bad "没有 gh CLI（发布要用 gh release create）"; fi

# GitHub 凭据：`gh` 只认 GH_TOKEN / 已登录的 hosts.yml。v0.1.68 真跑时第 7 步才炸
# （`gh release create` 提示先 gh auth login，包已经打好了、时间白花），所以挪进 preflight。
# 注意只 source 不 echo —— token 绝不进终端输出/日志。
SITE_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
if [ -z "${GH_TOKEN:-}" ]; then
  for cand in "$SITE_ROOT/../tmp/gh-aibox.sh" "$SITE_ROOT/tmp/gh-aibox.sh"; do
    if [ -f "$cand" ]; then
      # 必须在子 shell 里 source：gh-aibox.sh 末尾是 `[ $# -gt 0 ] && exec gh "$@"`，
      # 直接 source 会把本脚本的参数（0.1.69 --dry-run）当成 gh 的参数 exec 掉 → 脚本自己消失。
      GH_TOKEN="$( ( set --; . "$cand" >/dev/null 2>&1 || true; printf '%s' "${GH_TOKEN:-}" ) )"
      export GH_TOKEN
      break
    fi
  done
fi
if [ -n "${GH_TOKEN:-}" ]; then
  # 归属校验失败（网络抖动）只 warn 不拦：真正的权威是 GitHub，第 7 步还会再验一次
  GH_WHO="$(gh api /user --jq .login 2>/dev/null || true)"
  case "$GH_WHO" in
    imAiBOX) pf_ok "GitHub 凭据：GH_TOKEN（登录名 $GH_WHO）" ;;
    "")      warn "GH_TOKEN 已设置，但暂时连不上 api.github.com，无法核实登录名（第 7 步会再验）" ;;
    *)       pf_bad "GH_TOKEN 的登录名是「$GH_WHO」，目标仓库 owner 是 imAiBOX——先 . ../tmp/gh-aibox.sh" ;;
  esac
elif [ -f "$HOME/.config/gh/hosts.yml" ]; then
  pf_ok "GitHub 凭据：gh 已登录（gh auth status 可查）"
else
  pf_bad "没有 GH_TOKEN，gh 也没登录——先 . ../tmp/gh-aibox.sh（否则第 7 步 gh release create 会失败）"
fi
if [ -f "$MAC_KEY" ]; then pf_ok "ssh 私钥：$MAC_KEY"; else pf_bad "ssh 私钥不存在：$MAC_KEY（MAC_KEY=… 覆盖）"; fi

if [ "$PF_FAIL" != 0 ] && [ "$DRY" != 1 ]; then
  die "preflight 有 $PF_FAIL 项不通过，未连接 mac"
fi

note "目标版本 $TAG · mac=$MAC_HOST · mac-only=$MAC_ONLY · dry-run=$DRY"
if [ "$DRY" = 1 ]; then
  note "dry-run：只打印计划，不 ssh / 不构建 / 不发布"
fi

# ── 1/8 连通性 ───────────────────────────────────────────────────────────────
step "1/8 连通性（8 秒超时，连不上立刻失败）"
STATE="什么都没变（还没开始传源码）"
if [ "$DRY" = 1 ]; then
  ssh_run 'true'
else
  ssh_run 'true' || {
    printf '\n%s==> ✗ 连不上 %s%s\n' "$c_red" "$MAC_HOST" "$c_off" >&2
    printf '    mac 的 IP 会漂移（历史上 .2 → .15 → .10）。先确认真机地址：\n' >&2
    printf '      · 在 mac 上跑 `ipconfig getifaddr en0`（或 `ip a`）\n' >&2
    printf '      · 或在 WSL 扫 22 端口：`for i in $(seq 2 30); do (echo >/dev/tcp/192.168.1.$i/22) 2>/dev/null && echo 192.168.1.$i; done`\n' >&2
    printf '    然后 MAC_HOST=mac@<ip> 重跑。线上状态：%s\n' "$STATE" >&2
    exit 1
  }
  ok "ssh 通"
fi

# ── 2/8 源码传递 ─────────────────────────────────────────────────────────────
step "2/8 源码传递（git archive HEAD → mac）"
STATE="只生成了本地 /tmp/aibox-src.tgz，mac 上没动任何东西"
run git -C "$APP_REPO" archive --format=tar.gz -o /tmp/aibox-src.tgz HEAD
# 保留 ~/aibox-build/src/target 增量缓存，其余全清（避免上一次构建的旧源文件混进来）
ssh_run "mkdir -p $B/src && cd $B/src && find . -maxdepth 1 -mindepth 1 ! -name target -exec rm -rf {} + && tar xzf -" /tmp/aibox-src.tgz || die "解包失败（tar 流断 / 磁盘满 / 权限）"
STATE="mac 上 ~/aibox-build/src 已解出新源码；线上未变"
[ "$DRY" = 1 ] || ok "源码已解到 ~/aibox-build/src（保留 target 缓存）"

# ── 3/8 远端工具链 ───────────────────────────────────────────────────────────
step "3/8 mac 工具链自检"
STATE="mac 上有源码但还没构建；线上未变"
if [ "$DRY" = 1 ]; then
  ssh_run "test -x $B/node/bin/node && $B/node/bin/node -v"
else
  TOOL_OUT="$(ssh_run "test -x $B/node/bin/node && $B/node/bin/node -v" 2>/dev/null || true)"
  if [ -z "$TOOL_OUT" ]; then
    printf '%s' "$TOOL_OUT"
    printf '\n%s==> ✗ mac 上没有 ~/aibox-build/node%s\n' "$c_red" "$c_off" >&2
    printf '    一次性装（runbook §2）：\n' >&2
    printf '      curl -fL https://nodejs.org/dist/v22.24.0/node-v22.24.0-darwin-arm64.tar.xz -o node.tar.xz\n' >&2
    printf '      tar xf node.tar.xz && mv node-v22.24.0-darwin-arm64 ~/aibox-build/node\n' >&2
    printf '      corepack enable --install-directory ~/aibox-build/pnpm\n' >&2
    printf '      rustup target add x86_64-apple-darwin\n' >&2
    printf '    线上状态：%s\n' "$STATE" >&2
    exit 1
  fi
  ok "node $(printf '%s' "$TOOL_OUT" | tr -d '\r')"
fi

# ── 4/8 依赖 / 版本注入 / 目录快照 ───────────────────────────────────────────
step "4/8 依赖 + 版本注入 + 内嵌目录快照"
STATE="mac 上依赖装了一半/版本已改；线上未变"
ssh_run "$REMOTE_ENV cd $B/src && pnpm install --frozen-lockfile" || die "pnpm install 失败（锁文件与 package.json 不一致？）"
ssh_run "$REMOTE_ENV cd $B/src && node scripts/set-version.mjs $VER" || die "set-version 失败（版本号没注入，包会是旧版本）"
ssh_run "$REMOTE_ENV cd $B/src && node scripts/gen-registry-snapshot.mjs" || warn "gen-registry-snapshot 失败（runbook §3：不阻断，内嵌目录用仓库里的旧快照）"
STATE="mac 上版本已注入为 $VER；线上未变"

# ── 5/8 构建 ─────────────────────────────────────────────────────────────────
step "5/8 tauri build（universal，--bundles app；dmg 由 hdiutil 自己打）"
STATE="mac 上可能已产出 .app；线上未变（不会有人看到半成品）"
note "必须 --bundles app：bundle_dmg.sh 走 AppleScript 驱动 Finder，SSH 无 GUI 会话下必报 -1712"
note "签名口径与 CI 一致：APPLE_SIGNING_IDENTITY=\"-\" → ad-hoc（spctl rejected 属预期，不是缺陷）"
ssh_run "$REMOTE_ENV cd $B/src && APPLE_SIGNING_IDENTITY=\"-\" pnpm exec tauri build --target universal-apple-darwin --bundles app" ||
  die "tauri build 失败（先看是不是 target 缺 x86_64-apple-darwin：rustup target add x86_64-apple-darwin）"
STATE="mac 上有新 .app，但还没有 dmg；线上未变"
[ "$DRY" = 1 ] || ok ".app 构建完成"

# ── 6/8 dmg + 校验 + 回传 ───────────────────────────────────────────────────
step "6/8 手工打 dmg + 版本/架构/sha 校验"
STATE="mac 上有 .app、可能已有 dmg；线上未变"
APP_PATH="$B/src/target/universal-apple-darwin/release/bundle/macos/AiBOX.app"
ssh_run "set -e; B=$B; APP=$APP_PATH; rm -rf \"\$B/dmgstage\"; mkdir -p \"\$B/dmgstage\"; cp -R \"\$APP\" \"\$B/dmgstage/\"; ln -sfn /Applications \"\$B/dmgstage/Applications\"; hdiutil create -volname AiBOX -srcfolder \"\$B/dmgstage\" -ov -format UDZO \"\$B/$DMG\"" ||
  die "hdiutil 打 dmg 失败（磁盘满？dmgstage 被占用？）"
STATE="mac 上 dmg 已出（$DMG），还没回传、没发布；线上未变"

VERIFY_CMD="APP=$APP_PATH; echo version=\$(/usr/libexec/PlistBuddy -c 'Print :CFBundleShortVersionString' \"\$APP/Contents/Info.plist\"); echo archs=\$(lipo -archs \"\$APP/Contents/MacOS/AiBOX\"); echo sha=\$(shasum -a 256 \"$B/$DMG\" | cut -d' ' -f1); echo size=\$(stat -f%z \"$B/$DMG\")"
if [ "$DRY" = 1 ]; then
  ssh_capture "$VERIFY_CMD"
  note "（dry-run 不执行，以下按预期值继续）"
  MAC_VER="$VER"; MAC_ARCHS="x86_64 arm64"; MAC_SHA="<mac 侧的 sha256>"; MAC_SIZE="<mac 侧的字节数>"
else
  VERIFY_OUT="$(ssh_capture "$VERIFY_CMD")" || die "校验命令执行失败"
  printf '%s\n' "$VERIFY_OUT" | sed 's/^/        /'
  MAC_VER="$(printf '%s\n' "$VERIFY_OUT" | awk -F= '$1=="version"{print $2}')"
  MAC_ARCHS="$(printf '%s\n' "$VERIFY_OUT" | awk -F= '$1=="archs"{print $2}')"
  MAC_SHA="$(printf '%s\n' "$VERIFY_OUT" | awk -F= '$1=="sha"{print $2}')"
  MAC_SIZE="$(printf '%s\n' "$VERIFY_OUT" | awk -F= '$1=="size"{print $2}')"
  [ "$MAC_VER" = "$VER" ] || die "Info.plist 版本是「$MAC_VER」，不是 $VER（set-version 没生效 / 打包了旧 .app）。dmg 在 mac 上但没发布"
  case "$MAC_ARCHS" in *x86_64*arm64* | *arm64*x86_64*) ok "架构：$MAC_ARCHS（universal）" ;; *) die "架构是「$MAC_ARCHS」，不是 universal（缺 rustup target add x86_64-apple-darwin）" ;; esac
  [[ "$MAC_SHA" =~ ^[0-9a-f]{64}$ ]] || die "mac 侧 sha256 读不出来（$MAC_SHA）"
  ok "mac 侧 sha256：$MAC_SHA（$MAC_SIZE 字节）"
fi

STEP6_STATE_START="$STATE"
step "6b/8 回传（ssh 'cat …' > 本地文件，不用 scp）"
STATE="mac 上 dmg 已出，正在回传；线上未变"
run mkdir -p "$OUT_DIR"
if [ "$DRY" = 1 ]; then
  CMD_COUNT=$((CMD_COUNT + 1))
  printf '    %s[%s] cat %s/%s > %s%s\n' "$c_dim" "$MAC_HOST" "$B" "$DMG" "$LOCAL_DMG" "$c_off"
else
  CMD_COUNT=$((CMD_COUNT + 1))
  printf '    %s[%s] cat %s/%s > %s%s\n' "$c_dim" "$MAC_HOST" "$B" "$DMG" "$LOCAL_DMG" "$c_off"
  ssh "${SSH_OPTS[@]}" "$MAC_HOST" "cat $B/$DMG" >"$LOCAL_DMG" || die "回传失败（>100MB 时 scp 会假死，这里走管道；断了就重跑本步）"
fi
if [ "$DRY" = 1 ]; then
  printf '    %s$ sha256sum %s%s\n' "$c_dim" "$LOCAL_DMG" "$c_off"
  LOCAL_SHA="<本地 sha256>"
else
  LOCAL_SHA="$(sha256sum "$LOCAL_DMG" | cut -d' ' -f1)"
  printf '    %s$ sha256sum %s%s\n' "$c_dim" "$LOCAL_DMG" "$c_off"
  printf '        %s\n' "$LOCAL_SHA"
  [ "$LOCAL_SHA" = "$MAC_SHA" ] || die "本地 sha256($LOCAL_SHA) 与 mac 侧($MAC_SHA) 不一致——传输被截断，不要发布"
  ok "本地/远端 sha256 一致；产物：$LOCAL_DMG"
fi
STATE="$STEP6_STATE_START（dmg 已回传并核对，未发布）"

# ── 7/8 发布 + digest 交叉核对 ───────────────────────────────────────────────
step "7/8 gh release create + GitHub digest 交叉核对"
STATE="dmg 已回传并核对，但还没发布——GitHub / 站点都没变，可直接重跑本脚本"
note "--target main：不能传 sha（v0.1.52 实测 422 target_commitish is invalid）"
# --repo 绝对不能省：`gh release create` 不给 --repo 时按「当前目录所属仓库」解析，
#   而本脚本是从 aibox-site 里跑的 → v0.1.61 实测把 AiBOX 的 dmg 发进了 imAiBOX/aibox-site
#   （release + tag 都建在站点仓，随后 gh api 查 aibox-releases 的 tag 直接 404）。
run gh release create "$TAG" --repo "$GH_REPO" --target main --title "AiBOX $TAG" --notes-file "$RELNOTE" "$LOCAL_DMG"
STATE="release $TAG 已发布（mac 包在），但 digest 还没核对 / Windows exe 和站点钉版本还没跟上"

if [ "$DRY" = 1 ]; then
  run gh api "/repos/$GH_REPO/releases/tags/$TAG" --jq '[.assets[]|{name,size,digest}]'
  note "（dry-run 不执行；正式跑会逐条比对 name/size/digest 与本地文件）"
else
  step "7b/8 GitHub 自己的 digest 交叉核对（只信 GitHub，不信本地 sha256）"
  ASSETS_JSON="$(gh api "/repos/$GH_REPO/releases/tags/$TAG" --jq '.assets[] | "\(.name)\t\(.size)\t\(.digest)"')" ||
    die "拿不到 release 资产列表（发布成功但核对失败——先去网页确认资产是否在）"
  printf '%s\n' "$ASSETS_JSON" | sed 's/^/        /'
  LOCAL_SIZE="$(wc -c <"$LOCAL_DMG" | tr -d ' ')"
  line="$(printf '%s\n' "$ASSETS_JSON" | awk -F'\t' -v n="$DMG" '$1==n{print}')"
  [ -n "$line" ] || die "release 里找不到 $DMG（上传失败？去 release 页确认）"
  gh_size="$(printf '%s' "$line" | cut -f2)"
  gh_digest="$(printf '%s' "$line" | cut -f3)"
  [ "$gh_size" = "$LOCAL_SIZE" ] || die "GitHub 记的大小($gh_size) ≠ 本地($LOCAL_SIZE 字节)"
  [ "sha256:$LOCAL_SHA" = "$gh_digest" ] || die "GitHub digest($gh_digest) ≠ 本地 sha256($LOCAL_SHA)"
  ok "digest/size 与 GitHub 一致：$gh_digest"
  STATE="release $TAG 已发布且 mac 资产核对通过；Windows exe 与站点钉版本仍待处理"
fi

# ── 8/8 自有更新通道（/api/release + /dl）─────────────────────────────────────
step "8/8 自有更新通道核对（GitHub / 站点快照 / dl / api/release 四处）"
STATE="release $TAG 已发布；自有通道尚未核对"
note "客户端「有没有新版」读 https://aibox.im/api/release（数据源就是站点快照），包从 /dl/ 下"
note "R2 未开通（需绑支付方式，code 10042）→ 包走 Pages 静态通道 public/dl/；开通后 functions/dl 自动优先用 R2"
if [ "$DRY" = 1 ]; then
  run node scripts/verify-release.mjs --tag "$TAG"
  note "（dry-run 只打印；正式跑会真去 aibox.im 核对四处，全绿才继续）"
else
  PIN_TAG="$(node -e 'process.stdout.write(require("./src/data/verified-release.json").tag ?? "")' 2>/dev/null || echo "")"
  if [ "$PIN_TAG" != "$TAG" ]; then
    warn "站点快照还钉着「${PIN_TAG:-读不出来}」（不是 $TAG）→ /api/release 会报旧版、下载页给旧包"
    note "改 src/data/verified-release.json：tag / publishedAt / 每个资产的 name·size·sha256·url(https://aibox.im/dl/<name>)"
    note "然后 commit + push 触发部署，再重跑本步（脚本不替你改快照：sha256 写错比不写更糟）"
  fi
  run node scripts/verify-release.mjs --tag "$TAG" ||
    die "自有通道核对失败（上面四条判据任一红：GitHub / 快照 / /dl / /api/release）"
fi
STATE="release $TAG 已发布；自有通道核对见上（四处全绿才算发完）"

# ── 收尾 ─────────────────────────────────────────────────────────────────────
step "收尾 · 还剩这些手工步骤（脚本不替你做）"
cat <<EOF

  1) Windows exe（runbook §4，必须在 Windows 侧 cmd.exe 里跑，WSL 里 cargo.exe 会拿到 WSL 路径）：
       set PATH=D:\Program Files\nodejs;%PATH%
       cd /d D:\TEST\app\app26-aibox\tmp\winbuild
       call corepack.cmd pnpm@11.20.0 install --frozen-lockfile
       call corepack.cmd pnpm@11.20.0 exec tauri build --no-bundle
     产物 target\release\AiBOX.exe → 改名 $EXE → 上传：
       gh release upload $TAG $EXE --repo ${GH_REPO}   # 同样必须带 --repo（脚本工作目录在站点仓）
     版本核对（PowerShell）：(Get-Item .\\AiBOX.exe).VersionInfo.ProductVersion

  2) 站点钉版本（aibox-site，决定下载页 + /api/release 两边一起变）：
       改 src/data/verified-release.json 的 tag / publishedAt / 两个资产的 name·size·sha256·url(https://aibox.im/dl/<name>)
       commit + push 触发部署（CI 会把两个包从 release 拉到 dist/dl/ 并校验 sha256）
       部署后重跑：node scripts/verify-release.mjs --tag $TAG 应「四处一致 ✅」
       再确认 https://aibox.im/<lang>/download/ 显示 $TAG、https://aibox.im/api/release 报 $TAG
       自检（不依赖 GitHub，转私仓后照样要绿）：
         curl -sI https://aibox.im/dl/$DMG | head -5        # 200 + content-length + accept-ranges: bytes
         curl -s -r 0-1023 https://aibox.im/dl/$DMG | wc -c  # 1024（Range 生效）
         curl -s https://aibox.im/api/release | head -c 200  # 含 "tag"


  3) 多出来的 tag CI（gh release create 会再触发一次，没有可用 macOS runner，会空转 24h）：
       gh run list --limit 5  → 找到这次 tag run → gh run cancel <id>

  4) 真机升级验收（runbook §8）：只能「旧版 → $TAG」两版之间测。
EOF

if [ "$MAC_ONLY" = 1 ]; then
  printf '  %s（--mac-only：本次不发 Windows 包，release 缺 %s，站点快照会与 GitHub 资产数不一致）%s\n\n' "$c_yellow" "$EXE" "$c_off"
fi

if [ "$DRY" = 1 ]; then STATE="什么都没变（dry-run 只打印计划）"; fi

step "完成 · 共执行/打印 $CMD_COUNT 条命令"
printf '    产物：%s\n' "$LOCAL_DMG"
printf '    线上状态：%s\n' "$STATE"
if [ "$DRY" = 1 ]; then
  printf '    %s（dry-run 结束：没有 ssh、没有构建、没有发布）%s\n' "$c_yellow" "$c_off"
fi
