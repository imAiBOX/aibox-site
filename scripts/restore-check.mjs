#!/usr/bin/env node
// Daily restore-events aggregation check with threshold alert issues.
//
// Reads yesterday's aggregate counts from the public read-only endpoint
// (GET /api/restore-events?date=YYYY-MM-DD) and opens one GitHub issue per day
// when something is off; silent otherwise. Same channel/style as usage-check.
//
// Env inputs (never printed):
//   GH_TOKEN / GITHUB_TOKEN   - gh CLI (issue create), only outside --dry-run
//   RESTORE_ALERT_BASE_URL    - optional endpoint base (default https://aibox.im)
//
// Usage:
//   node scripts/restore-check.mjs --dry-run   fetch + print, create no issue
//   node scripts/restore-check.mjs             fetch + create issue when alerted
//
// Exit codes: 0 ok (incl. silent), 2 fetch/aggregation unavailable, 3 gh issue step failed.

import { spawnSync } from 'node:child_process';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

/**
 * Alert thresholds.
 * - total: 70% of the receiver's 200-write daily hard cap (matches usage-check's
 *   70%-of-limit early-warning style) → warn before clients start seeing 429.
 * - error codes: any non-`ok` code count ≥ 1 → a restore was rejected on a user
 *   machine; that is exactly the signal this pipeline exists for.
 */
export const RESTORE_TOTAL_ALERT = 140;
export const ERROR_CODE_ALERT_MIN = 1;

/** Yesterday's UTC date (same day boundary as usage-check windows). */
export function yesterdayUTC(now = new Date()) {
  const today = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
  const y = new Date(today);
  y.setUTCDate(y.getUTCDate() - 1);
  return y.toISOString().slice(0, 10);
}

/**
 * Alerts for one day's aggregate.
 * @param {{total?: unknown, codes?: Record<string, unknown>}} day endpoint payload
 * @returns {{key: string, detail: string}[]} empty = silent
 */
export function evaluateRestore(day) {
  const alerts = [];
  const total = Number(day?.total);
  if (Number.isFinite(total) && total > RESTORE_TOTAL_ALERT) {
    alerts.push({ key: 'total', detail: `total ${total} > ${RESTORE_TOTAL_ALERT}` });
  }
  const codes = day?.codes && typeof day.codes === 'object' ? day.codes : null;
  if (codes) {
    const errors = Object.entries(codes)
      .filter(([code, n]) => code !== 'ok' && Number.isFinite(Number(n)) && Number(n) >= ERROR_CODE_ALERT_MIN)
      .map(([code, n]) => `${code}×${Number(n)}`)
      .sort();
    if (errors.length) alerts.push({ key: 'codes', detail: `error codes ${errors.join(', ')}` });
  }
  return alerts;
}

/** Deterministic issue title (dedup key = date + alert key substring). */
export function buildIssueTitle(date, alerts) {
  return `Restore events ${date}: ${alerts.map((a) => a.detail).join('; ')}`;
}

/** Alerts not already covered by an issue created today (UTC). */
export function pendingRestoreAlerts(alerts, existingIssues, now = new Date()) {
  const today = now.toISOString().slice(0, 10);
  const covered = new Set();
  for (const iss of existingIssues ?? []) {
    const created = String(iss?.createdAt ?? '').slice(0, 10);
    if (created !== today) continue;
    for (const a of alerts) {
      if (String(iss?.title ?? '').includes(a.key)) covered.add(a.key);
    }
  }
  return alerts.filter((a) => !covered.has(a.key));
}

export function buildIssueBody(date, day, alerts) {
  const codes = day?.codes && typeof day.codes === 'object' ? day.codes : {};
  const rows = Object.keys(codes)
    .sort()
    .map((c) => `| ${c} | ${Number(codes[c])} |`);
  return [
    'Automated daily check of anonymous restore-event counts (aggregate only, no PII).',
    '',
    `Date (UTC): ${date}`,
    `Total events: ${Number(day?.total) || 0} (alert threshold ${RESTORE_TOTAL_ALERT}; receiver hard cap 200 writes/day)`,
    '',
    '| Event code | Count |',
    '|---|---:|',
    ...(rows.length ? rows : ['| (none) | 0 |']),
    '',
    `Triggered by: ${alerts.map((a) => a.detail).join('; ')}`,
    '',
    'Auto-restore has been paused since v0.1.21, so any traffic here is noteworthy.',
    'Silence below thresholds is the expected state.',
  ].join('\n');
}

/** Fetch yesterday's aggregate from the deployed read-only endpoint. */
export async function fetchDay(date, { baseUrl = 'https://aibox.im', fetchFn = fetch } = {}) {
  const url = `${baseUrl}/api/restore-events?date=${encodeURIComponent(date)}`;
  const res = await fetchFn(url, { headers: { accept: 'application/json' } });
  if (!res.ok) throw new Error(`endpoint HTTP ${res.status}`);
  const body = await res.json();
  if (!body || typeof body !== 'object' || typeof body.total !== 'number' || typeof body.codes !== 'object') {
    throw new Error('endpoint returned unexpected shape');
  }
  return body;
}

// ---------------------------------------------------------------- issue via gh

function gh(args, tokenHint) {
  const r = spawnSync('gh', args, { encoding: 'utf8', env: process.env });
  if (r.error) throw new Error(`gh not runnable: ${r.error.message}`);
  if (r.status !== 0) {
    const tail = String(r.stderr || r.stdout || '').trim().split('\n').slice(-3).join(' / ');
    throw new Error(`gh ${args[0]} ${args[1] ?? ''} failed (${r.status}): ${tail}${tokenHint ? ` [${tokenHint}]` : ''}`);
  }
  return String(r.stdout || '').trim();
}

function ensureLabel() {
  try {
    gh(['label', 'create', 'restore-alert', '--color', 'd73a4a', '--description', 'Automated restore-event alerts', '--force']);
  } catch {
    // Non-fatal here; issue create will fail loudly if the label cannot be resolved.
  }
}

function listAlertIssues() {
  const out = gh(['issue', 'list', '--label', 'restore-alert', '--state', 'all', '--json', 'number,title,createdAt', '--limit', '200']);
  try {
    return JSON.parse(out);
  } catch {
    throw new Error('gh issue list returned non-JSON output');
  }
}

// ---------------------------------------------------------------- main

async function main() {
  const dryRun = process.argv.includes('--dry-run');
  const date = yesterdayUTC();
  let day;
  try {
    day = await fetchDay(date, { baseUrl: process.env.RESTORE_ALERT_BASE_URL || 'https://aibox.im' });
  } catch (e) {
    console.error(`[restore-check] fetch failed for ${date}: ${e.message}`);
    process.exit(2);
  }
  const alerts = evaluateRestore(day);
  console.log(`[restore-check] ${date} total=${day.total} codes=${JSON.stringify(day.codes)}`);
  if (!alerts.length) {
    console.log('[restore-check] within baseline, silent');
    return;
  }
  console.log(`[restore-check] alert: ${alerts.map((a) => a.detail).join('; ')}`);
  if (dryRun) {
    console.log(`[restore-check] dry-run, would create issue: "${buildIssueTitle(date, alerts)}"`);
    return;
  }
  let pending;
  try {
    ensureLabel();
    pending = pendingRestoreAlerts(alerts, listAlertIssues());
  } catch (e) {
    console.error(`[restore-check] issue step failed: ${e.message}`);
    process.exit(3);
  }
  if (!pending.length) {
    console.log('[restore-check] alert issue already created today, leaving as-is');
    return;
  }
  try {
    const url = gh(['issue', 'create', '--label', 'restore-alert', '--title', buildIssueTitle(date, pending), '--body', buildIssueBody(date, day, pending)]);
    console.log(`[restore-check] created: ${url}`);
  } catch (e) {
    console.error(`[restore-check] issue create failed: ${e.message}`);
    process.exit(3);
  }
}

const isMain = process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  main().catch((e) => {
    console.error(`[restore-check] fatal: ${e.message}`);
    process.exit(2);
  });
}
