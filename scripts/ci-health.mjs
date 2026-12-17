// CI 健康巡检：三个仓库的 main 分支「最新一次已完成运行」是否失败，以及定时工作流
// 是否已经悄悄停摆（GitHub 会在仓库 60 天无活动后自动禁用 schedule）。
//
// 为什么单列一个脚本：
//   2026-12-13 上游（TokensHubs）给我们发的告警邮件里同时出现两件事——
//     ① Cloudflare 免费额度用尽（D1 行读/行写）；
//     ② 他们的仓库每次 push 都「All jobs have failed in 2 seconds」。
//   后者不会让构建变慢也不会让服务挂掉，只是**每次提交都发失败邮件**，然后就没有人再看邮件了；
//   真出事时告警被自己制造的噪音埋掉。所以我们要能主动发现自己仓库的红灯。
//
// 设计取舍：
//   - 只读 public API（三个仓库都公开），不需要任何 secret；CI 里用 GITHUB_TOKEN 也行。
//   - 只对 main 分支的「最新一次已完成运行」判定：历史失败但之后已绿 = 已修复，不报警。
//   - tag 上被手动 cancel 的运行（macOS 免费池排队取消，我们是故意 cancel 的）不报警。
//   - 告警去重：同一仓库同一天只开一个 issue（标题含 `ci-alert` 标签 + 日期）。
//
// 用法：
//   node scripts/ci-health.mjs            # 打印表格；有问题时开 issue（需要 GH_TOKEN/gh 已登录）
//   node scripts/ci-health.mjs --dry-run  # 只打印，不建 issue

import { spawnSync } from 'node:child_process';

/** 默认巡检的仓库：都是公开仓库，无需鉴权即可读 actions 运行。 */
export const DEFAULT_REPOS = Object.freeze(['imAiBOX/aibox-site', 'imAiBOX/aibox-registry']);

/**
 * 解析要巡检的仓库列表。
 * 额外仓库（含私有仓）只能从 `CI_HEALTH_REPOS`（逗号分隔，CI 里用 secret 注入）来：
 * 公仓的静态扫描禁止出现私有仓名字，写死在代码里会被 pre-push 钩子拦下——这是对的，
 * 私有仓的存在本身也不该出现在公开仓库里。
 */
export function reposFrom(raw, fallback = DEFAULT_REPOS) {
  const extra = String(raw || '')
    .split(',')
    .map((r) => r.trim())
    .filter((r) => /^[\w.-]+\/[\w.-]+$/.test(r));
  const list = [...fallback, ...extra.filter((r) => !fallback.includes(r))];
  return list;
}

/** 视为「红灯」的结论。cancelled 故意排除：tag 构建排队超时取消是我们主动行为。 */
export const FAIL_CONCLUSIONS = Object.freeze(['failure', 'timed_out', 'startup_failure']);

/** 定时工作流停摆判据：超过这个小时数没跑过就提醒（GitHub 会在 60 天无活动后禁用）。 */
export const SCHEDULE_STALE_HOURS = 36;

const API = 'https://api.github.com';
const LABEL = 'ci-alert';

/**
 * 从运行列表里取 main 分支「最新一次已完成运行」。
 * @param {Array<{status?:string, conclusion?:string, created_at?:string, updated_at?:string}>} runs
 * @returns {object|null} 最新已完成运行；全是排队/进行中则 null
 */
export function latestCompleted(runs) {
  if (!Array.isArray(runs)) return null;
  const done = runs.filter((r) => r && r.status === 'completed' && typeof r.conclusion === 'string');
  if (done.length === 0) return null;
  // API 默认按创建时间倒序，但不依赖它：显式按 updated_at/created_at 排序。
  const ts = (r) => Date.parse(r.updated_at || r.created_at || '') || 0;
  return done.slice().sort((a, b) => ts(b) - ts(a))[0];
}

/** 该运行是否算红灯。 */
export function isFailing(run) {
  return Boolean(run) && FAIL_CONCLUSIONS.includes(String(run.conclusion));
}

/**
 * 判断一次运行是否「刚结束、还在宽限期内」——避免把正在重试的红色也算进告警。
 * @param {object} run
 * @param {Date} now
 * @param {number} graceMs
 */
export function withinGrace(run, now, graceMs) {
  const ts = Date.parse(run?.updated_at || run?.created_at || '') || 0;
  if (!ts) return false;
  return now.getTime() - ts < graceMs;
}

/** 小时数（用于定时任务停摆判断）；时间戳不可解析 → null。 */
export function ageHours(iso, now) {
  const ts = Date.parse(iso || '') || 0;
  if (!ts) return null;
  return Math.max(0, (now.getTime() - ts) / 3_600_000);
}

/**
 * 汇总一个仓库的判定结果。
 * @param {string} repo
 * @param {Array} runs main 分支最近若干次运行
 * @param {Date} now
 * @param {{graceMs?: number}} [opts]
 */
export function repoVerdict(repo, runs, now, opts = {}) {
  const graceMs = opts.graceMs ?? 30 * 60 * 1000;
  const run = latestCompleted(runs);
  if (!run) return { repo, state: 'unknown', detail: '没有已完成的运行（首次推送或全部在排队）', run: null };
  if (!isFailing(run)) {
    return { repo, state: 'ok', detail: `${run.name || run.workflowName || 'workflow'} → ${run.conclusion}`, run };
  }
  if (withinGrace(run, now, graceMs)) {
    return { repo, state: 'pending', detail: `刚失败 ${Math.round((now.getTime() - Date.parse(run.updated_at || run.created_at)) / 60000)} 分钟，仍在宽限期`, run };
  }
  return { repo, state: 'fail', detail: `${run.name || run.workflowName || 'workflow'} → ${run.conclusion}`, run };
}

/** 定时工作流是否停摆。 */
export function scheduleVerdict(workflowName, lastRunIso, now, staleHours = SCHEDULE_STALE_HOURS) {
  const hours = ageHours(lastRunIso, now);
  if (hours === null) return { name: workflowName, state: 'unknown', detail: '没有运行记录' };
  if (hours > staleHours) {
    return { name: workflowName, state: 'stale', detail: `已 ${Math.floor(hours)} 小时未运行（阈值 ${staleHours}h）` };
  }
  return { name: workflowName, state: 'ok', detail: `最近一次 ${Math.floor(hours)} 小时前` };
}

// ---------------------------------------------------------------- io

async function getJson(path) {
  // `GH_READ_TOKEN`（可选，只读 actions:read）用来覆盖私有仓库；
  // 没有它时私有仓库会 404 —— 那是权限问题，不是 CI 红灯，别误报。
  const token = process.env.GH_READ_TOKEN || process.env.GH_TOKEN;
  const res = await fetch(`${API}${path}`, {
    headers: {
      accept: 'application/vnd.github+json',
      'user-agent': 'AiBOX-Ops/1.0 (+https://aibox.im)',
      ...(token ? { authorization: `Bearer ${token}` } : {}),
    },
  });
  if (res.status === 404 || res.status === 403) {
    const err = new Error(`HTTP ${res.status}`);
    err.noAccess = true;
    throw err;
  }
  if (!res.ok) throw new Error(`GET ${path} -> HTTP ${res.status}`);
  return res.json();
}

function gh(args) {
  const r = spawnSync('gh', args, { encoding: 'utf8', env: process.env });
  if (r.error) throw new Error(`gh 不可用: ${r.error.message}`);
  if (r.status !== 0) {
    const tail = String(r.stderr || r.stdout || '').trim().split('\n').slice(-2).join(' / ');
    throw new Error(`gh ${args[0]} ${args[1] ?? ''} 失败 (${r.status}): ${tail}`);
  }
  return String(r.stdout || '').trim();
}

function utcDay(now) {
  return now.toISOString().slice(0, 10);
}

function issueBody(fails, schedules, now) {
  const lines = [
    `巡检时间：${now.toISOString()}`,
    '',
    '## 红灯的仓库',
    '',
    '| 仓库 | 最新 main 运行 | 结论 |',
    '|---|---|---|',
    ...fails.map((f) => `| ${f.repo} | ${f.run?.html_url || '—'} | ${f.run?.conclusion || '—'} |`),
    '',
    '## 定时工作流',
    '',
    '| 工作流 | 状态 | 说明 |',
    '|---|---|---|',
    ...schedules.map((s) => `| ${s.name} | ${s.state} | ${s.detail} |`),
    '',
    '## 怎么处理',
    '',
    '1. 打开上表里的运行链接，先看**第一个失败步骤**的日志（`startup_failure` 通常不是测试挂了，而是 workflow 自身配置错：secrets 缺失、runner 标签不存在、YAML/表达式写错）。',
    '2. 修好后在本地跑一遍对应的 `node --test`，再 push。',
    '3. 修不了就先把它改成 `workflow_dispatch` 手动触发，别让每次 push 都发失败邮件——**告警噪音会埋掉真事故**。',
    '',
    '关闭本 issue 即表示已处理；同一仓库同一天只会开一个。',
  ];
  return lines.join('\n');
}

async function main() {
  const dryRun = process.argv.includes('--dry-run');
  const now = new Date();
  const verdicts = [];
  for (const repo of reposFrom(process.env.CI_HEALTH_REPOS)) {
    try {
      const data = await getJson(`/repos/${repo}/actions/runs?branch=main&per_page=10`);
      verdicts.push(repoVerdict(repo, data?.workflow_runs ?? [], now));
    } catch (e) {
      verdicts.push({
        repo,
        state: e.noAccess ? 'skipped' : 'unknown',
        detail: e.noAccess ? '私有仓库或令牌无 actions:read 权限，跳过（不误报）' : `读取失败：${e.message}`,
        run: null,
      });
    }
  }

  let schedules = [];
  try {
    const data = await getJson('/repos/imAiBOX/aibox-site/actions/workflows/usage-alert.yml/runs?per_page=1');
    const last = data?.workflow_runs?.[0];
    schedules = [scheduleVerdict('usage-alert（每日额度巡检）', last?.created_at, now)];
  } catch (e) {
    schedules = [{ name: 'usage-alert（每日额度巡检）', state: 'unknown', detail: `读取失败：${e.message}` }];
  }

  console.log('repo                        state      detail');
  for (const v of verdicts) console.log(`${v.repo.padEnd(27)} ${v.state.padEnd(10)} ${v.detail}`);
  console.log('schedule                    state      detail');
  for (const s of schedules) console.log(`${s.name.padEnd(27)} ${s.state.padEnd(10)} ${s.detail}`);

  const fails = verdicts.filter((v) => v.state === 'fail');
  const staleSchedules = schedules.filter((s) => s.state === 'stale');
  if (fails.length === 0 && staleSchedules.length === 0) {
    console.log('[ci-health] 全部正常');
    return;
  }

  const title = `CI 巡检 ${utcDay(now)}：${[...fails.map((f) => f.repo.split('/')[1]), ...staleSchedules.map((s) => '定时停摆')].join('、')}`;
  if (dryRun || !process.env.GH_TOKEN) {
    console.log(`[ci-health] 需要告警：${title}${dryRun ? '（dry-run 不建 issue）' : '（无 GH_TOKEN，跳过建 issue）'}`);
    return;
  }
  try {
    gh(['label', 'create', LABEL, '--color', 'b60205', '--description', '自动化 CI 红灯光', '--force']);
  } catch {
    /* 标签建不出来就让 issue 创建去报错 */
  }
  const existing = JSON.parse(
    gh(['issue', 'list', '--label', LABEL, '--state', 'open', '--json', 'number,title', '--limit', '50']) || '[]',
  );
  if (existing.some((i) => String(i.title).includes(utcDay(now)))) {
    console.log('[ci-health] 今天已经开过同类 issue，跳过');
    return;
  }
  const body = issueBody(fails, schedules, now);
  gh(['issue', 'create', '--title', title, '--body', body, '--label', LABEL]);
  console.log(`[ci-health] 已创建 issue：${title}`);
}

const invokedDirectly = process.argv[1] && process.argv[1].endsWith('ci-health.mjs');
if (invokedDirectly) {
  main().catch((e) => {
    console.error(`[ci-health] 失败：${e.message}`);
    process.exit(2);
  });
}
