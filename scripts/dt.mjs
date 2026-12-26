#!/usr/bin/env node
/**
 * dt.mjs — Deterministic executable compiler & Darwinian ratchet for /deep-think
 * Replaces fragile prose reminders with 0-token mechanical checks:
 *   1. route "<utterance>"         0-token colloquial intent compiler (M1-M5, explore/execute, <=2 refs, GA boundary)
 *   2. doctor [skill-dir]          Verify SKILL.md budget, links, CLI/macro drift, ledger safety & PII gate
 *   3. no-prose [repo-dir]         Inventory agent-facing prose bytes & existing mechanical enforcers
 *   4. cruise-init <tsv> [goal]    Initialize canonical TSV decision trail (/show-me-your-work)
 *   5. ecosystem [registry-json]   Print compact local app/port capabilities for flywheel reuse
 *   6. push-check [repo] [--public] Mechanical secret/PII/seed-lock/judge-check/doctor preflight
 *   7. ship <repo> <msg> [--public] Zero-prompt commit + normal git push after passing full preflight
 *   8. pulse [repo] [--days=30]    Revert-rate slop detector + @sunset Kill-Date zombie scanner
 *   9. impossible [repo] [action]  Manage IMPOSSIBLE.md capability-boundary calibration ledger
 *  10. evolve [dir] <action> [...] M4 Darwinian RSI ratchet (check/log/status/eval/snapshot/rollback)
 *  11. worktree [repo] <action>    M3 isolated git worktree sandbox (create / list / remove)
 *  12. harness [repo]              7-layer determinism ladder audit + anti-meta-factory slop alert
 *  13. seed [repo] <action> [...]  Deterministic crash replay-seed corpus (list / add / lock)
 *  14. fleet [registry-json]       Batch 7-layer harness + seed audit across all registered local projects
 *  15. judge-check [repo] [flags]  Anti-judge-tampering diff guard (--base=<ref> --head=<ref> --freeze-ui --no-new-deps --strict)
 *  16. install-hook [repo]         Install idempotent local git pre-push hook running judge-check
 *  17. zpd [ledger] <action> [...] M5 Vygotsky ZPD daily learning ledger (init/status/log/rate)
 *  18. gate [repo] [flags]         Unified 6-layer quality gate (seeds + judge-check + doctor + pulse + secrets + live --test)
 *  19. blind-pack [repo] [flags]   Compile zero-excuse blind verification packet (--spec=... [--test=...] [--base=HEAD])
 */
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync, spawnSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DEFAULT_SKILL_DIR = path.resolve(__dirname, '..');

export const CLI_SUBCOMMANDS = [
  'route',
  'doctor',
  'no-prose',
  'cruise-init',
  'ecosystem',
  'push-check',
  'ship',
  'pulse',
  'impossible',
  'evolve',
  'worktree',
  'harness',
  'seed',
  'fleet',
  'judge-check',
  'install-hook',
  'zpd',
  'gate',
  'blind-pack',
];

const EXPECTED_REFS = [
  'align.md',
  'challenge.md',
  'spike.md',
  'red-team.md',
  'code-audit.md',
  'retro.md',
  'ui-taste.md',
  'cruise.md',
  'principles.md',
  'zpd.md',
];

function walkFiles(dir, predicate, out = [], depth = 0) {
  if (depth > 5 || !fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (
      entry.name === '.git' ||
      entry.name === 'snapshots' ||
      entry.name === 'node_modules' ||
      entry.name === 'dist' ||
      entry.name === '.next' ||
      entry.name === 'build'
    ) {
      continue;
    }
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walkFiles(full, predicate, out, depth + 1);
    } else if (predicate(full, entry.name)) {
      out.push(full);
    }
  }
  return out;
}

function buildPiiRegex(flags = '') {
  return new RegExp(
    [
      '/' + 'Users/[A-Za-z0-9_-]+',
      '/' + 'Volumes/[A-Za-z0-9_-]+/',
      '192' + '\\.168\\.\\d+\\.\\d+',
      '\\b10' + '\\.\\d{1,3}\\.\\d{1,3}\\.\\d{1,3}\\b',
      '\\b172' + '\\.(?:1[6-9]|2\\d|3[01])\\.\\d{1,3}\\.\\d{1,3}\\b',
    ].join('|'),
    flags
  );
}

export function runDoctor(skillDir = DEFAULT_SKILL_DIR, { checkPrivacy = false } = {}) {
  const issues = [];
  const skillPath = path.join(skillDir, 'SKILL.md');
  if (!fs.existsSync(skillPath)) {
    return { ok: false, skillLines: 0, mdCount: 0, issues: [`Missing SKILL.md in ${skillDir}`] };
  }

  const skillText = fs.readFileSync(skillPath, 'utf8');
  const skillLines = skillText.split(/\r?\n/).length;
  if (skillLines > 65) {
    issues.push(`SKILL.md line budget exceeded: ${skillLines} lines (max 65 to guard context window)`);
  }

  for (const ref of EXPECTED_REFS) {
    const refPath = path.join(skillDir, 'references', ref);
    if (!fs.existsSync(refPath)) {
      issues.push(`Missing reference file: references/${ref}`);
    }
  }

  const mdFiles = walkFiles(skillDir, (_, name) => name.endsWith('.md'));
  const linkRe = /\]\((\.\/[^)#]+|references\/[^)#]+|scripts\/[^)#]+)\)/g;
  for (const file of mdFiles) {
    const content = fs.readFileSync(file, 'utf8');
    let m;
    while ((m = linkRe.exec(content)) !== null) {
      const target = path.resolve(path.dirname(file), m[1]);
      if (!fs.existsSync(target)) {
        issues.push(`Broken link in ${path.relative(skillDir, file)} -> ${m[1]}`);
      }
    }
    if (checkPrivacy) {
      const hit = content.match(buildPiiRegex('g'));
      if (hit) {
        issues.push(`Privacy leak in ${path.relative(skillDir, file)}: ${hit[0]}`);
      }
    }
  }

    if (checkPrivacy) {
      const codeFiles = walkFiles(skillDir, (_, name) =>
        /\.(mjs|cjs|js|ts|json|sh|ya?ml|smt2)$/i.test(name)
      );
      for (const file of codeFiles) {
        const hit = fs.readFileSync(file, 'utf8').match(buildPiiRegex('g'));
        if (hit) {
          issues.push(`Privacy leak in ${path.relative(skillDir, file)}: ${hit[0]}`);
        }
      }
    }

  const dtScriptPath = path.join(skillDir, 'scripts', 'dt.mjs');
  const readmePath = path.join(skillDir, 'README.md');
  const zpdRefPath = path.join(skillDir, 'references', 'zpd.md');
  const gitignorePath = path.join(skillDir, '.gitignore');

  if (fs.existsSync(dtScriptPath)) {
    const weaselTailRe = /(?:灵活应用|根据情况灵活判断|视情况而定|灵活把握)/u;
    const fmMatch = skillText.match(/^---\r?\n([\s\S]*?)\r?\n---/);
    if (fmMatch && weaselTailRe.test(fmMatch[1])) {
      issues.push('SKILL.md frontmatter contains vague weasel tail (violates SkillLens actionable specificity)');
    }
    if (fs.existsSync(zpdRefPath)) {
      const staleMacroRe = /M1[-–—~]M4|四挡(?:超级)?宏模式|四挡自动变速箱/u;
      if (staleMacroRe.test(skillText)) {
        issues.push('Macro drift in SKILL.md: references/zpd.md (M5) exists, but SKILL.md still claims M1-M4 / 四挡');
      }
      if (fs.existsSync(readmePath)) {
        const readmeText = fs.readFileSync(readmePath, 'utf8');
        if (staleMacroRe.test(readmeText)) {
          issues.push('Macro drift in README.md: references/zpd.md (M5) exists, but README.md still claims M1-M4 / 四挡');
        }
        for (const sub of CLI_SUBCOMMANDS) {
          if (!readmeText.includes(sub)) {
            issues.push(`CLI doc drift: subcommand "${sub}" in scripts/dt.mjs is missing from README.md`);
          }
        }
      }
    }
    if (fs.existsSync(gitignorePath)) {
      const gi = fs.readFileSync(gitignorePath, 'utf8');
      for (const ledger of ['ZPD-LEDGER.tsv', 'EVOLUTION.tsv']) {
        if (!gi.includes(ledger)) {
          issues.push(`Private ledger leak risk: ${ledger} must be listed in .gitignore`);
        }
      }
    }
  }

  return {
    ok: issues.length === 0,
    skillLines,
    mdCount: mdFiles.length,
    issues,
  };
}

export function runNoProseInventory(repoDir = process.cwd()) {
  const root = path.resolve(repoDir);
  const proseNames = /^(AGENTS|CLAUDE|GEMINI|CURSOR|CONTRIBUTING|ARCHITECTURE|SPEC|SKILL)\.md$/i;
  const proseFiles = walkFiles(root, (full, name) => {
    if (!name.endsWith('.md') && !name.endsWith('.mdc')) return false;
    const rel = path.relative(root, full);
    return (
      proseNames.test(name) ||
      rel.includes('.cursor/') ||
      rel.includes('.agents/') ||
      rel.includes('skills/') ||
      rel.includes('rules/') ||
      rel.startsWith('references/') ||
      rel.startsWith('docs/')
    );
  });

  const rows = proseFiles
    .map((f) => {
      const bytes = fs.statSync(f).size;
      const lines = fs.readFileSync(f, 'utf8').split(/\r?\n/).length;
      return {
        file: path.relative(root, f),
        bytes,
        lines,
        estTokens: Math.ceil(bytes / 3.6),
      };
    })
    .sort((a, b) => b.bytes - a.bytes);

  const totalBytes = rows.reduce((s, r) => s + r.bytes, 0);
  const enforcers = [];
  for (const marker of [
    'tsconfig.json',
    'biome.json',
    'eslint.config.js',
    'eslint.config.mjs',
    '.eslintrc.json',
    'pyproject.toml',
    '.pre-commit-config.yaml',
    '.github/workflows',
  ]) {
    if (fs.existsSync(path.join(root, marker))) enforcers.push(marker);
  }
  const testFiles = walkFiles(
    root,
    (_, name) => /\.(test|spec)\.(mjs|cjs|js|ts|tsx|py|go|rs)$/i.test(name) || /^test_.+\.py$|^.+_test\.(py|go)$/i.test(name)
  );
  if (testFiles.length) {
    enforcers.push(`native-tests(${testFiles.length})`);
  }
  const pkgPath = path.join(root, 'package.json');
  if (fs.existsSync(pkgPath)) {
    try {
      const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf8'));
      const scripts = Object.keys(pkg.scripts || {}).filter((k) =>
        /test|lint|check|typecheck|verify/i.test(k)
      );
      if (scripts.length) enforcers.push(`package.json(${scripts.join(',')})`);
    } catch {
      // ignore malformed package.json
    }
  }

  return { root, totalFiles: rows.length, totalBytes, enforcers, rows };
}

export function initCruiseLog(tsvPath, goal = 'autonomous-cruise') {
  const full = path.resolve(tsvPath);
  fs.mkdirSync(path.dirname(full), { recursive: true });
  const header = 'ts\tphase\tdecision\twhy\tevidence\tresult\n';
  if (!fs.existsSync(full)) {
    const cleanGoal = String(goal).replace(/[\t\r\n]+/g, ' ').trim();
    const firstRow = `${new Date().toISOString()}\tframe\tInitialized autonomous cruise ledger: ${cleanGoal}\tLeave auditable single-line trail for human review\t${path.basename(full)}\topen\n`;
    fs.writeFileSync(full, header + firstRow, 'utf8');
  }
  return full;
}

export function inspectEcosystem(customPath) {
  const candidates = [customPath, process.env.DECK_REGISTRY_PATH].filter(Boolean);
  let cur = path.resolve(process.cwd());
  for (let i = 0; i < 6; i++) {
    candidates.push(path.join(cur, 'data', 'registry.json'));
    candidates.push(path.join(cur, 'apps', 'data', 'registry.json'));
    const parent = path.dirname(cur);
    if (parent === cur) break;
    cur = parent;
  }
  const volRoot = '/' + 'Volumes';
  if (fs.existsSync(volRoot)) {
    try {
      for (const v of fs.readdirSync(volRoot)) {
        candidates.push(path.join(volRoot, v, 'antigravity', 'apps', 'data', 'registry.json'));
      }
    } catch {
      // ignore unreadable mount points
    }
  }

  for (const p of candidates) {
    if (fs.existsSync(p)) {
      try {
        const raw = JSON.parse(fs.readFileSync(p, 'utf8'));
        const apps = (raw.apps || raw || []).filter((a) => !a.archived);
        return {
          found: true,
          source: p,
          count: apps.length,
          apps: apps.map((a) => ({
            id: a.id,
            name: a.name,
            port: a.port || null,
            category: a.category || '',
            kind: a.kind || 'web',
            projectPath: a.projectPath || a.cwd || a.path || null,
          })),
        };
      } catch {
        // fall through
      }
    }
  }
  return { found: false, count: 0, apps: [] };
}

function gitOut(root, args) {
  return execFileSync('git', ['-C', root, ...args], {
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'pipe'],
  }).trim();
}

function listPorcelainEntriesZ(root) {
  const raw = execFileSync('git', ['-C', root, 'status', '--porcelain', '-z', '-uall'], {
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'pipe'],
    maxBuffer: 10 * 1024 * 1024,
  });
  const tokens = raw.split('\0');
  const entries = [];
  for (let i = 0; i < tokens.length; i++) {
    const entry = tokens[i];
    if (!entry || entry.length < 4) continue;
    const code = entry.slice(0, 2);
    const file = entry.slice(3);
    if (code.includes('R') || code.includes('C')) {
      i += 1; // skip NUL-separated source path in -z porcelain mode
    }
    if (file) entries.push({ code, file });
  }
  return entries;
}

export function runPushPreflight(repoDir = process.cwd(), { checkPrivacy = false } = {}) {
  const root = path.resolve(repoDir);
  const issues = [];
  let branch = '';
  let remote = '';

  try {
    const inside = gitOut(root, ['rev-parse', '--is-inside-work-tree']);
    if (inside !== 'true') issues.push(`Not a git work tree: ${root}`);
  } catch {
    return { ok: false, root, issues: [`Not a git repository: ${root}`], changedFiles: [] };
  }

  try {
    branch = gitOut(root, ['symbolic-ref', '--short', 'HEAD']);
  } catch {
    issues.push('Detached HEAD: refusing blind auto-push without an active branch');
  }

  try {
    const remotes = gitOut(root, ['remote']).split(/\r?\n/).filter(Boolean);
    remote = remotes.includes('origin') ? 'origin' : remotes[0] || '';
    if (!remote) issues.push('No git remote configured for auto-push');
  } catch {
    issues.push('Unable to query git remotes');
  }

  if (checkPrivacy) {
    try {
      const ident = gitOut(root, ['var', 'GIT_AUTHOR_IDENT']);
      if (/<[^>]*(?:\.local\b|\b192\.168\.|\b10\.|\b172\.(?:1[6-9]|2\d|3[01])\.)[^>]*>/i.test(ident)) {
        issues.push(
          `Blocked non-public git author email in repo (${ident.split('>')[0]}>): set repo git user.email (e.g. users.noreply.github.com)`
        );
      }
    } catch {
      // ignore if git ident unavailable
    }
  }

  const changedFiles = listPorcelainEntriesZ(root);

  const forbiddenFileRe =
    /(^|\/)\.env(\.(?!example$|sample$|template$).+)?$|(^|\/)(id_rsa|id_ed25519|credentials\.json)$|\.(pem|key|p12)$/i;
  const secretTokenRe = new RegExp(
    [
      'ghp' + '_[A-Za-z0-9]{30,}',
      'github_pat' + '_[A-Za-z0-9_]{30,}',
      'sk-(?:proj-)?[A-Za-z0-9_-]{28,}',
      'AKIA' + '[0-9A-Z]{16}',
      '-----BEGIN ' + '(?:RSA |EC |OPENSSH )?PRIVATE KEY-----',
    ].join('|')
  );
  const piiRe = buildPiiRegex();

  for (const { code, file } of changedFiles) {
    if (code.includes('D')) continue;
    if (forbiddenFileRe.test(file)) {
      issues.push(`Blocked sensitive file in working tree: ${file}`);
      continue;
    }
    const full = path.join(root, file);
    if (!fs.existsSync(full) || !fs.statSync(full).isFile()) continue;
    if (fs.statSync(full).size > 2 * 1024 * 1024) continue;
    const text = fs.readFileSync(full, 'utf8');
    const secretHit = text.match(secretTokenRe);
    if (secretHit) {
      issues.push(`Blocked secret token in ${file}: ${secretHit[0].slice(0, 10)}...`);
    }
    if (checkPrivacy) {
      const piiHit = text.match(piiRe);
      if (piiHit) {
        issues.push(`Blocked privacy leak in ${file}: ${piiHit[0]}`);
      }
    }
  }

  if (
    fs.existsSync(path.join(root, 'SKILL.md')) &&
    fs.existsSync(path.join(root, 'references', 'cruise.md'))
  ) {
    const doc = runDoctor(root, { checkPrivacy });
    if (!doc.ok) issues.push(...doc.issues);
  }

  const seedCheck = manageSeeds(root, 'list');
  if (!seedCheck.ok || (seedCheck.corruptFiles && seedCheck.corruptFiles.length > 0)) {
    issues.push(
      `Blocked corrupt replay-seed JSON in .deep-think/replay-seeds: ${(seedCheck.corruptFiles || []).map((c) => c.file).join(', ')}`
    );
  }
  if ((seedCheck.failingCount || 0) > 0) {
    issues.push(
      `Blocked ${seedCheck.failingCount} unlocked failing replay seed(s): lock with a real regression/property test via dt.mjs seed lock before shipping`
    );
  }

  const judgeRes = runJudgeCheck(root);
  if (!judgeRes.ok && (judgeRes.blockCount || 0) > 0) {
    const summary = judgeRes.findings
      .filter((f) => f.severity === 'block')
      .slice(0, 5)
      .map((f) => `${f.category}@${f.file}:${f.line}`)
      .join(', ');
    issues.push(`Blocked by judge-check (${judgeRes.blockCount} tampering finding(s)): ${summary}`);
  }

  return {
    ok: issues.length === 0,
    root,
    branch,
    remote,
    changedFiles: changedFiles.map((c) => c.file),
    issues,
  };
}

export function runShip(repoDir, message, { checkPrivacy = false, dryRun = false } = {}) {
  const cleanMsg = String(message || '').trim();
  if (!cleanMsg) {
    return { ok: false, issues: ['Commit message is required for ship'] };
  }
  const pre = runPushPreflight(repoDir, { checkPrivacy });
  if (!pre.ok) return pre;
  if (pre.changedFiles.length === 0) {
    return { ...pre, shipped: false, skipped: true, reason: 'clean-working-tree' };
  }
  if (dryRun) {
    return { ...pre, shipped: false, dryRun: true };
  }

  gitOut(pre.root, ['add', '-A']);
  gitOut(pre.root, ['commit', '-m', cleanMsg]);
  const sha = gitOut(pre.root, ['rev-parse', '--short', 'HEAD']);
  gitOut(pre.root, ['push', pre.remote, pre.branch]);
  return { ...pre, shipped: true, sha };
}

export function runPulse(repoDir = process.cwd(), { days = 30, nowIso = '' } = {}) {
  const root = path.resolve(repoDir);
  const today = String(nowIso || new Date().toISOString()).slice(0, 10);
  let totalCommits = 0;
  let revertCommits = 0;

  try {
    const inside = gitOut(root, ['rev-parse', '--is-inside-work-tree']);
    if (inside === 'true') {
      const logArgs = ['log', '--pretty=format:%s'];
      if (days > 0) logArgs.splice(1, 0, `--since=${days} days ago`);
      const subjects = gitOut(root, logArgs)
        .split(/\r?\n/)
        .map((s) => s.trim())
        .filter(Boolean);
      totalCommits = subjects.length;
      const revertRe = /^(revert[:\s"(]|rollback[:\s"(]|回滚[:\s"（(]?)/i;
      revertCommits = subjects.filter((s) => revertRe.test(s)).length;
    }
  } catch {
    // empty repo or non-git folder
  }

  const revertRatePct = totalCommits
    ? Number(((revertCommits / totalCommits) * 100).toFixed(1))
    : 0;
  const slopAlert = revertCommits >= 1 && revertRatePct >= 10;

  const sunsetRe = /(?:@sunset|KILL_DATE:)\s*(\d{4}-\d{2}-\d{2})(?:\s*[|—-]\s*([^\r\n*]+))?/g;
  const scanExts = /\.(mjs|cjs|js|ts|tsx|jsx|py|go|rs|java|rb|md|yaml|yml|json)$/i;
  const expiredSunsets = [];
  const activeSunsets = [];

  for (const file of walkFiles(root, (_, name) => scanExts.test(name))) {
    const rel = path.relative(root, file);
    if (/\.(test|spec)\./i.test(rel)) continue;
    if (fs.statSync(file).size > 1024 * 1024) continue;
    const lines = fs.readFileSync(file, 'utf8').split(/\r?\n/);
    lines.forEach((ln, idx) => {
      sunsetRe.lastIndex = 0;
      let m;
      while ((m = sunsetRe.exec(ln)) !== null) {
        const entry = {
          file: rel,
          line: idx + 1,
          killDate: m[1],
          metric: (m[2] || '').trim() || 'unspecified retention threshold',
        };
        if (entry.killDate <= today) expiredSunsets.push(entry);
        else activeSunsets.push(entry);
      }
    });
  }

  return {
    root,
    windowDays: days,
    today,
    totalCommits,
    revertCommits,
    revertRatePct,
    slopAlert,
    expiredSunsets,
    activeSunsets,
  };
}

export function manageImpossible(
  targetPath = process.cwd(),
  action = 'list',
  { task = '', failedCheck = '', prompt = '', query = '', nowIso = '' } = {}
) {
  const resolved = path.resolve(targetPath);
  const file = resolved.endsWith('.md') ? resolved : path.join(resolved, 'IMPOSSIBLE.md');
  const today = String(nowIso || new Date().toISOString()).slice(0, 10);

  if (action === 'add') {
    const cleanTask = String(task).replace(/[\r\n]+/g, ' ').trim();
    const cleanCheck = String(failedCheck).replace(/[\r\n]+/g, ' ').trim();
    const cleanPrompt = String(prompt || 'N/A').replace(/[\r\n]+/g, ' ').trim();
    if (!cleanTask || !cleanCheck) {
      return { ok: false, issues: ['Both task and failedCheck are required for impossible add'] };
    }
    fs.mkdirSync(path.dirname(file), { recursive: true });
    if (!fs.existsSync(file)) {
      fs.writeFileSync(
        file,
        '# IMPOSSIBLE.md — Agent 能力边界活体校准账本\n\n> 记录当前模型或验收器暂未攻克的真实任务。每次新模型发布或验证底座升级时重跑，用实证校准野心上限。\n',
        'utf8'
      );
    }
    const block = `\n## [OPEN] ${today} · ${cleanTask}\n- **Failed Check**: ${cleanCheck}\n- **Prompt / Context**: ${cleanPrompt}\n`;
    fs.appendFileSync(file, block, 'utf8');
  } else if (action === 'resolve' && fs.existsSync(file) && query) {
    const lines = fs.readFileSync(file, 'utf8').split(/\r?\n/);
    const updated = lines.map((ln) =>
      ln.startsWith('## [OPEN]') && ln.toLowerCase().includes(String(query).toLowerCase())
        ? ln.replace('## [OPEN]', `## [RESOLVED ${today}]`)
        : ln
    );
    fs.writeFileSync(file, updated.join('\n'), 'utf8');
  }

  if (!fs.existsSync(file)) {
    return { ok: true, exists: false, file, openCount: 0, resolvedCount: 0, entries: [] };
  }

  const raw = fs.readFileSync(file, 'utf8');
  const entries = [];
  const headingRe = /^## \[(OPEN|RESOLVED[^\]]*)\]\s*(\d{4}-\d{2}-\d{2})\s*·\s*(.+)$/gm;
  let m;
  while ((m = headingRe.exec(raw)) !== null) {
    entries.push({
      status: m[1].startsWith('OPEN') ? 'open' : 'resolved',
      date: m[2],
      task: m[3].trim(),
    });
  }
  return {
    ok: true,
    exists: true,
    file,
    openCount: entries.filter((e) => e.status === 'open').length,
    resolvedCount: entries.filter((e) => e.status === 'resolved').length,
    entries,
  };
}

function extractTokens(str) {
  const s = String(str || '').toLowerCase();
  const tokens = new Set();
  for (const m of s.matchAll(/[a-z0-9_-]{3,}/g)) tokens.add(m[0]);
  const cjk = (s.match(/[\u4e00-\u9fa5]+/g) || []).join('');
  for (let i = 0; i < cjk.length - 1; i++) {
    tokens.add(cjk.slice(i, i + 2));
  }
  return tokens;
}

export function scoreSkillRubric(skillDir = DEFAULT_SKILL_DIR) {
  const root = path.resolve(skillDir);
  const skillPath = path.join(root, 'SKILL.md');
  if (!fs.existsSync(skillPath)) {
    return {
      ok: false,
      root,
      totalScore: 0,
      skillLines: 0,
      proseBytes: 0,
      determinismScore: 0,
      coreHardCovered: 0,
      routeBenchmark: null,
      dimensions: {},
      issues: [`Missing SKILL.md in ${root}`],
    };
  }
  const text = fs.readFileSync(skillPath, 'utf8');
  const lines = text.split(/\r?\n/);

  // 1. Frontmatter quality (7 pts)
  let fmScore = 0;
  const fm = text.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  if (fm) {
    const fmBody = fm[1];
    const hasName = /^name:\s*\S+/m.test(fmBody);
    const descMatch = fmBody.match(/description:[\s>-]*([\s\S]+)/);
    const descLen = descMatch ? descMatch[1].trim().length : 0;
    const hasWeaselTail = /(?:灵活应用|根据情况灵活判断|视情况而定)/u.test(fmBody);
    if (hasName) fmScore += 2;
    if (descLen >= 40 && descLen <= 1024) fmScore += 3;
    if (!hasWeaselTail && /(?:当用户|Use when|触发)/iu.test(fmBody)) fmScore += 2;
  }

  // 2. Workflow clarity (12 pts)
  let wfScore = 0;
  if (/^##\s+/m.test(text)) wfScore += 4;
  if (/^\d+\.\s+/m.test(text) || /\|\s*:?---/m.test(text)) wfScore += 4;
  if (/(?:dt\.mjs|node\s+|scripts\/|references\/)/i.test(text)) wfScore += 4;

  // 3. Failure-mode & recovery encoding (12 pts — SkillLens meta-skill dim)
  const allMdFiles = walkFiles(root, (_, n) => n.endsWith('.md') && n !== 'README.md');
  const combinedCorpus = allMdFiles.map((f) => fs.readFileSync(f, 'utf8')).join('\n');
  let failScore = 0;
  const failureSignals = [
    /(?:失败|挂了|连改两次|连挂两次|报错|崩溃|异常|退化)/u,
    /(?:回滚|回退|降级|止损|熔断|绕行|fallback|rollback|revert)/iu,
    /(?:假阳性|vacuously true|空跑|改裁判|篡改)/iu,
  ];
  for (const re of failureSignals) {
    if (re.test(combinedCorpus)) failScore += 4;
  }

  // 4. Explicit checkpoints & red-line stops (6 pts)
  let cpScore = 0;
  if (/(?:必问|拍板|停住|物理停手|高危红线|STOP|CHECKPOINT)/u.test(text)) cpScore += 4;
  if (/(?:探索拍板态|未获批严禁|确认方向)/u.test(text)) cpScore += 2;

  // 5. Actionable specificity minus weasel-word penalty (18 pts)
  const weaselMatches =
    text.match(/(?:可以考虑|视情况而定|灵活把握|酌情处理|尽量注意|根据情况判断)/gu) || [];
  let specScore = 18 - Math.min(12, weaselMatches.length * 3);
  if (!/`[^`]+`/.test(text)) specScore = Math.max(0, specScore - 8);

  // 6. Resource integrity (8 pts)
  const linkRe = /\]\((\.\/[^)#]+|references\/[^)#]+|scripts\/[^)#]+)\)/g;
  let brokenLinks = 0;
  let totalLinks = 0;
  for (const f of allMdFiles) {
    const c = fs.readFileSync(f, 'utf8');
    let m;
    linkRe.lastIndex = 0;
    while ((m = linkRe.exec(c)) !== null) {
      totalLinks += 1;
      if (!fs.existsSync(path.resolve(path.dirname(f), m[1]))) brokenLinks += 1;
    }
  }
  const resScore = brokenLinks === 0 ? (totalLinks > 0 ? 8 : 6) : Math.max(0, 8 - brokenLinks * 4);

  // 7. Conciseness, context budget & anti-slop (12 pts)
  const clicheHits = text.match(/(?:说白了|换句话说|众所周知|不言而喻|总而言之)/gu) || [];
  let conciseScore = lines.length <= 65 ? 10 : lines.length <= 120 ? 6 : 2;
  conciseScore = Math.max(0, conciseScore + 2 - clicheHits.length * 2);
  if (conciseScore > 12) conciseScore = 12;

  // 8. Empirical verification assets: golden prompts + automated tests (19 pts)
  let empScore = 0;
  const goldenPath = path.join(root, 'benchmarks', 'route-golden.json');
  const altPromptsPath = path.join(root, 'test-prompts.json');
  let routeBenchmark = null;
  if (fs.existsSync(goldenPath)) {
    const cases = JSON.parse(fs.readFileSync(goldenPath, 'utf8'));
    const bench = evaluateRouteBenchmark(cases, { skillDir: root });
    routeBenchmark = bench;
    if (bench.total >= 10 && bench.failed === 0) empScore += 10;
    else if (bench.total > 0) empScore += Math.round((bench.passed / bench.total) * 7);
  } else if (fs.existsSync(altPromptsPath)) {
    empScore += 6;
  }
  const testFiles = walkFiles(root, (_, n) => /\.(test|spec)\.(mjs|cjs|js|ts|py)$/.test(n));
  if (testFiles.length > 0) empScore += 9;

  // 9. Meta-skill Anti-Job blacklist & runtime neutrality (6 pts)
  let metaScore = 0;
  if (/(?:严禁|禁写|排除与分流边界|Anti-Job|不要做)/iu.test(text)) metaScore += 3;
  const lockInRe = /(?:Claude Code only|Cursor only|仅限\s*Claude Code|只能在\s*Cursor)/iu;
  if (!lockInRe.test(text)) metaScore += 3;

  const dimensions = {
    frontmatter: fmScore,
    workflowClarity: wfScore,
    failureModes: failScore,
    checkpoints: cpScore,
    actionableSpecificity: specScore,
    resourceIntegrity: resScore,
    concisenessAndAntiSlop: conciseScore,
    empiricalVerification: empScore,
    antiJobAndNeutrality: metaScore,
  };
  const totalScore = Object.values(dimensions).reduce((a, b) => a + b, 0);
  const proseInv = runNoProseInventory(root);
  const harness = runHarnessAudit(root);

  return {
    ok: brokenLinks === 0 && (!routeBenchmark || routeBenchmark.failed === 0),
    root,
    totalScore,
    skillLines: lines.length,
    proseBytes: proseInv.totalBytes,
    determinismScore: harness.determinismScore ?? 0,
    coreHardCovered: harness.coreHardCovered ?? 0,
    routeBenchmark,
    dimensions,
  };
}

function copyEntryRecursive(src, dest) {
  const st = fs.statSync(src);
  if (st.isDirectory()) {
    fs.mkdirSync(dest, { recursive: true });
    for (const entry of fs.readdirSync(src)) {
      if (entry === '.git' || entry === 'node_modules' || entry === 'snapshots') continue;
      copyEntryRecursive(path.join(src, entry), path.join(dest, entry));
    }
  } else if (st.isFile()) {
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    fs.copyFileSync(src, dest);
  }
}

export function runEvolve(
  targetDir = DEFAULT_SKILL_DIR,
  action = 'status',
  { candidate = '', kind = 'add', mechanism = 'test', summary = '', evidence = '', label = '', testCmd = '' } = {}
) {
  const root = path.resolve(targetDir);
  const ledgerPath = path.join(root, 'EVOLUTION.tsv');
  const snapshotsDir = path.join(root, '.deep-think', 'snapshots');
  const snapshotAssets = ['SKILL.md', 'README.md', 'tsconfig.json', 'references', 'scripts', 'benchmarks', 'invariants'];
  const validMechs = new Set(['architecture', 'type', 'lint', 'test', 'script', 'prose']);

  if (action === 'eval') {
    const doc = fs.existsSync(path.join(root, 'references', 'cruise.md'))
      ? runDoctor(root, { checkPrivacy: false })
      : { ok: fs.existsSync(path.join(root, 'SKILL.md')), issues: [] };
    const rubric = scoreSkillRubric(root);
    let latestSnapshot = null;
    if (fs.existsSync(snapshotsDir)) {
      const snaps = fs
        .readdirSync(snapshotsDir)
        .filter((d) => fs.existsSync(path.join(snapshotsDir, d, 'manifest.json')))
        .sort();
      if (snaps.length > 0) {
        const parsed = readJsonObjectSafe(path.join(snapshotsDir, snaps[snaps.length - 1], 'manifest.json'));
        if (parsed.ok) latestSnapshot = parsed.data;
      }
    }
    let ratchetDecision = 'keep';
    const ratchetReasons = [];
    if (!doc.ok) {
      ratchetDecision = 'rollback';
      ratchetReasons.push(`doctor failed: ${doc.issues.join('; ')}`);
    }
    if (!rubric.ok) {
      ratchetDecision = 'rollback';
      ratchetReasons.push('rubric or golden route benchmark failed');
    }
    let testRun = null;
    if (String(testCmd || '').trim()) {
      const gateTest = runGate(root, { testCmd });
      testRun = gateTest.testRun;
      if (!testRun || !testRun.passed) {
        ratchetDecision = 'rollback';
        ratchetReasons.push(`test suite failed or vacuous: ${testCmd}`);
      }
    }
    const candBenchPassed = rubric.routeBenchmark ? rubric.routeBenchmark.passed : 0;
    const candBenchTotal = rubric.routeBenchmark ? rubric.routeBenchmark.total : 0;
    if (latestSnapshot) {
      const baseBenchPassed = Number(latestSnapshot.benchPassed ?? 0);
      const baseBenchTotal = Number(latestSnapshot.benchTotal ?? 0);
      if (candBenchPassed < baseBenchPassed || candBenchTotal < baseBenchTotal) {
        ratchetDecision = 'rollback';
        ratchetReasons.push(
          `golden benchmark shrunk or regressed (${baseBenchPassed}/${baseBenchTotal} -> ${candBenchPassed}/${candBenchTotal})`
        );
      }
      if (rubric.totalScore < latestSnapshot.rubricScore) {
        ratchetDecision = 'rollback';
        ratchetReasons.push(`rubric score regressed (${latestSnapshot.rubricScore} -> ${rubric.totalScore})`);
      }
      if (
        rubric.proseBytes > latestSnapshot.proseBytes &&
        rubric.totalScore <= latestSnapshot.rubricScore &&
        rubric.coreHardCovered <= (latestSnapshot.coreHardCovered ?? 0)
      ) {
        ratchetDecision = 'rollback';
        ratchetReasons.push(
          `uncompensated prose bloat (${latestSnapshot.proseBytes}B -> ${rubric.proseBytes}B without rubric or L1-L6 hard-layer gain)`
        );
      }
    }
    return {
      ...rubric,
      ok: ratchetDecision === 'keep',
      action: 'eval',
      ratchetDecision,
      ratchetReasons,
      doctorOk: doc.ok,
      doctorIssues: doc.issues,
      baselineSnapshot: latestSnapshot ? latestSnapshot.id : null,
      testRun,
      issues: ratchetReasons,
    };
  }

  if (action === 'snapshot') {
    if (!fs.existsSync(path.join(root, 'SKILL.md'))) {
      return { ok: false, issues: [`Missing SKILL.md in ${root}`] };
    }
    const evalRes = scoreSkillRubric(root);
    const id = `${new Date().toISOString().replace(/[:.]/g, '-')}-${makeSafeSlug(label || candidate || 'snap', 'snap')}`;
    const snapPath = path.join(snapshotsDir, id);
    fs.mkdirSync(snapPath, { recursive: true });
    const copied = [];
    for (const rel of snapshotAssets) {
      const src = path.join(root, rel);
      if (fs.existsSync(src)) {
        copyEntryRecursive(src, path.join(snapPath, rel));
        copied.push(rel);
      }
    }
    const manifest = {
      id,
      createdAt: new Date().toISOString(),
      rubricScore: evalRes.totalScore,
      proseBytes: evalRes.proseBytes,
      determinismScore: evalRes.determinismScore,
      coreHardCovered: evalRes.coreHardCovered,
      benchPassed: evalRes.routeBenchmark ? evalRes.routeBenchmark.passed : 0,
      benchTotal: evalRes.routeBenchmark ? evalRes.routeBenchmark.total : 0,
      copied,
    };
    fs.writeFileSync(path.join(snapPath, 'manifest.json'), `${JSON.stringify(manifest, null, 2)}\n`, 'utf8');
    return { ok: true, action: 'snapshot', snapshotDir: snapPath, manifest, issues: [] };
  }

  if (action === 'rollback') {
    if (!fs.existsSync(snapshotsDir)) {
      return { ok: false, issues: [`No snapshots directory found in ${root}`] };
    }
    const available = fs
      .readdirSync(snapshotsDir)
      .filter((d) => fs.existsSync(path.join(snapshotsDir, d, 'manifest.json')))
      .sort();
    if (available.length === 0) {
      return { ok: false, issues: ['No valid snapshots available to rollback'] };
    }
    const targetId = label || candidate ? available.find((d) => d === (label || candidate) || d.includes(label || candidate)) : available[available.length - 1];
    if (!targetId) {
      return { ok: false, issues: [`Snapshot not found: ${label || candidate}`] };
    }
    const snapPath = path.join(snapshotsDir, targetId);
    const parsed = readJsonObjectSafe(path.join(snapPath, 'manifest.json'));
    if (!parsed.ok) {
      return { ok: false, issues: [`Corrupt snapshot manifest: ${parsed.error}`] };
    }
    for (const rel of snapshotAssets) {
      const snapAsset = path.join(snapPath, rel);
      const liveAsset = path.join(root, rel);
      if (fs.existsSync(snapAsset)) {
        if (fs.existsSync(liveAsset) && fs.statSync(liveAsset).isDirectory()) {
          fs.rmSync(liveAsset, { recursive: true, force: true });
        }
        copyEntryRecursive(snapAsset, liveAsset);
      } else if (fs.existsSync(liveAsset)) {
        fs.rmSync(liveAsset, { recursive: true, force: true });
      }
    }
    return { ok: true, action: 'rollback', restoredSnapshot: targetId, manifest: parsed.data, issues: [] };
  }

  if (action === 'check') {
    const text = String(candidate || '').trim();
    const issues = [];
    const warnings = [];
    if (!text) {
      return { ok: false, issues: ['Candidate rule text is required for evolve check'] };
    }
    const lineCount = text.split(/\r?\n/).length;
    if (lineCount > 2 || text.length > 240) {
      issues.push(
        `Gate 3 (Compression): Rule is ${lineCount} lines / ${text.length} chars — compress irreducible judgment to <=2 lines (<=240 chars)`
      );
    }

    const codeSmellRe =
      /indent|semicolon|import\s+order|unused\s+var|formatting|eslint|prettier|缩进|分号|引号格式|环境变量继承|端口冲突|必填字段校验/i;
    const codeEnforceableHint = codeSmellRe.test(text);
    if (codeEnforceableHint) {
      warnings.push(
        'Gate 2 (Hardening): Looks mechanically enforceable — encode as architecture/type/lint/test instead of prose'
      );
    }

    const candTokens = extractTokens(text);
    const duplicateHits = [];
    if (candTokens.size >= 3 && fs.existsSync(root)) {
      for (const file of walkFiles(root, (_, n) => n.endsWith('.md'))) {
        if (path.basename(file) === 'README.md') continue;
        const lines = fs.readFileSync(file, 'utf8').split(/\r?\n/);
        lines.forEach((ln, idx) => {
          const lineTokens = extractTokens(ln);
          if (lineTokens.size < 3) return;
          let shared = 0;
          for (const t of candTokens) if (lineTokens.has(t)) shared++;
          const ratio = shared / Math.min(candTokens.size, lineTokens.size);
          if (shared >= 4 && ratio >= 0.5) {
            duplicateHits.push({
              file: path.relative(root, file),
              line: idx + 1,
              overlap: Number(ratio.toFixed(2)),
              preview: ln.trim().slice(0, 80),
            });
          }
        });
      }
    }

    if (duplicateHits.length > 0) {
      if (kind === 'correct') {
        issues.push(
          `Gate 1 (Repeat-Offense Escalation): Existing prose rule found in ${duplicateHits[0].file}:${duplicateHits[0].line} — prose failed! Escalate to architecture/type/lint/test and DELETE the soft prose rule`
        );
      } else {
        issues.push(
          `Gate 1 (Anti-Duplicate): Overlaps existing rule in ${duplicateHits[0].file}:${duplicateHits[0].line}`
        );
      }
    }

    let routerHeadroom = null;
    const skillFile = path.join(root, 'SKILL.md');
    if (fs.existsSync(skillFile)) {
      const skillLines = fs.readFileSync(skillFile, 'utf8').split(/\r?\n/).length;
      routerHeadroom = 65 - skillLines;
      if (routerHeadroom <= 2) {
        warnings.push(`SKILL.md has only ${routerHeadroom} lines of headroom — place rule in references/*.md or prune first`);
      }
    }

    return {
      ok: issues.length === 0,
      kind,
      codeEnforceableHint,
      routerHeadroom,
      duplicateHits: duplicateHits.slice(0, 3),
      warnings,
      issues,
    };
  }

  if (action === 'log') {
    const cleanSummary = String(summary || candidate || '').replace(/[\t\r\n]+/g, ' ').trim();
    const cleanEvidence = String(evidence || 'manual').replace(/[\t\r\n]+/g, ' ').trim();
    const cleanKind = ['add', 'correct', 'prune'].includes(kind) ? kind : 'add';
    const cleanMech = validMechs.has(mechanism) ? mechanism : 'prose';
    if (!cleanSummary) {
      return { ok: false, issues: ['Summary is required for evolve log'] };
    }
    fs.mkdirSync(root, { recursive: true });
    if (!fs.existsSync(ledgerPath)) {
      fs.writeFileSync(ledgerPath, 'ts\tkind\tmechanism\tsummary\tevidence\n', 'utf8');
    }
    fs.appendFileSync(
      ledgerPath,
      `${new Date().toISOString()}\t${cleanKind}\t${cleanMech}\t${cleanSummary}\t${cleanEvidence}\n`,
      'utf8'
    );
  }

  if (!fs.existsSync(ledgerPath)) {
    return {
      ok: true,
      exists: false,
      ledgerPath,
      totalEntries: 0,
      hardenedCount: 0,
      proseCount: 0,
      hardeningRatioPct: 100,
      proseBloatAlert: false,
      issues: [],
    };
  }

  const rows = fs
    .readFileSync(ledgerPath, 'utf8')
    .trimEnd()
    .split(/\r?\n/)
    .slice(1)
    .filter(Boolean)
    .map((line) => {
      const [ts, k, mech, sum, ev] = line.split('\t');
      return { ts, kind: k, mechanism: mech, summary: sum, evidence: ev };
    });
  const proseCount = rows.filter((r) => r.mechanism === 'prose' && r.kind !== 'prune').length;
  const hardenedCount = rows.length - proseCount;
  const hardeningRatioPct = rows.length
    ? Number(((hardenedCount / rows.length) * 100).toFixed(1))
    : 100;

  return {
    ok: true,
    exists: true,
    ledgerPath,
    totalEntries: rows.length,
    hardenedCount,
    proseCount,
    hardeningRatioPct,
    proseBloatAlert: rows.length >= 3 && hardeningRatioPct < 60,
    recent: rows.slice(-5),
    issues: [],
  };
}

function makeSafeSlug(rawValue, fallbackPrefix = 'item') {
  const raw = String(rawValue || '').trim();
  const lowered = raw.toLowerCase();
  const ascii = lowered.replace(/[^a-z0-9_-]+/g, '-').replace(/^-+|-+$/g, '');
  const hash = crypto.createHash('sha256').update(raw || String(Date.now())).digest('hex').slice(0, 10);
  if (ascii && ascii === lowered && /^[a-z0-9_-]+$/.test(ascii)) {
    return ascii;
  }
  return ascii ? `${ascii}-${hash}` : `${fallbackPrefix}-${hash}`;
}

function readJsonObjectSafe(filePath) {
  try {
    const parsed = JSON.parse(fs.readFileSync(filePath, 'utf8'));
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
      return { ok: true, data: parsed };
    }
    return { ok: false, error: 'JSON root is not an object' };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : String(err) };
  }
}

export function manageWorktree(repoDir = process.cwd(), action = 'list', { slug = '' } = {}) {
  const root = fs.realpathSync(path.resolve(repoDir));
  const repoBase = path.basename(root).replace(/[^A-Za-z0-9._-]+/g, '') || 'repo';
  const rawSlug = String(slug || `m3-${Date.now().toString(36)}`);
  const cleanSlug = makeSafeSlug(rawSlug, 'wt');
  const branch = `dt/${cleanSlug}`;
  const wtBaseDir = path.join(os.tmpdir(), 'dt-worktrees');
  const wtPath = path.join(wtBaseDir, `${repoBase}-${cleanSlug}`);

  if (action === 'create') {
    fs.mkdirSync(wtBaseDir, { recursive: true });
    gitOut(root, ['worktree', 'add', '-b', branch, wtPath, 'HEAD']);
    return {
      ok: true,
      action: 'create',
      root,
      worktreePath: fs.realpathSync(wtPath),
      removedPath: '',
      branch,
      dtWorktrees: [],
      totalWorktrees: 0,
      issues: [],
    };
  }

  if (action === 'remove') {
    if (!slug) {
      return {
        ok: false,
        action: 'remove',
        root,
        worktreePath: '',
        removedPath: '',
        branch: '',
        dtWorktrees: [],
        totalWorktrees: 0,
        issues: ['Slug is required for worktree remove'],
      };
    }
    if (fs.existsSync(wtPath)) {
      const realTarget = fs.realpathSync(wtPath);
      if (realTarget === root) {
        return {
          ok: false,
          action: 'remove',
          root,
          worktreePath: '',
          removedPath: '',
          branch: '',
          dtWorktrees: [],
          totalWorktrees: 0,
          issues: ['Refusing to remove main repository working tree'],
        };
      }
      gitOut(root, ['worktree', 'remove', '--force', realTarget]);
    }
    try {
      gitOut(root, ['branch', '-D', branch]);
    } catch {
      // branch may already be merged or deleted
    }
    return {
      ok: true,
      action: 'remove',
      root,
      worktreePath: '',
      removedPath: wtPath,
      branch,
      dtWorktrees: [],
      totalWorktrees: 0,
      issues: [],
    };
  }

  const raw = gitOut(root, ['worktree', 'list', '--porcelain']);
  const worktrees = [];
  let cur = {};
  for (const ln of raw.split(/\r?\n/)) {
    if (!ln.trim()) {
      if (cur.worktree) worktrees.push(cur);
      cur = {};
      continue;
    }
    const [k, ...rest] = ln.split(' ');
    cur[k] = rest.join(' ');
  }
  if (cur.worktree) worktrees.push(cur);

  return {
    ok: true,
    action: 'list',
    root,
    worktreePath: '',
    removedPath: '',
    branch: '',
    dtWorktrees: worktrees.filter((w) => (w.branch || '').includes('refs/heads/dt/')),
    totalWorktrees: worktrees.length,
    issues: [],
  };
}

export function runHarnessAudit(repoDir = process.cwd()) {
  const root = path.resolve(repoDir);
  if (!fs.existsSync(root) || !fs.statSync(root).isDirectory()) {
    return { ok: false, issues: [`Directory does not exist: ${root}`] };
  }

  const inv = runNoProseInventory(root);
  const pkgPath = path.join(root, 'package.json');
  let pkg = null;
  if (fs.existsSync(pkgPath)) {
    try {
      pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf8'));
    } catch {
      pkg = null;
    }
  }

  // L1: Codebase shape (strict types, refinement/schema contracts)
  const l1Hits = [];
  const tsCandidates = ['tsconfig.json', 'frontend/tsconfig.json', 'client/tsconfig.json', 'web/tsconfig.json'];
  for (const relTs of tsCandidates) {
    const tsPath = path.join(root, relTs);
    if (fs.existsSync(tsPath)) {
      const tsRaw = fs.readFileSync(tsPath, 'utf8');
      l1Hits.push(/"strict"\s*:\s*true/.test(tsRaw) ? `${relTs}(strict)` : relTs);
      break;
    }
  }
  for (const m of ['Cargo.toml', 'go.mod', 'mypy.ini', 'pyrightconfig.json']) {
    if (fs.existsSync(path.join(root, m))) l1Hits.push(m);
  }
  const pyProjPath = path.join(root, 'pyproject.toml');
  if (fs.existsSync(pyProjPath)) {
    try {
      const pyProjRaw = fs.readFileSync(pyProjPath, 'utf8');
      if (/\[tool\.(?:mypy|pyright)\]/i.test(pyProjRaw)) l1Hits.push('pyproject(typed)');
    } catch {
      // ignore unreadable pyproject.toml
    }
  }
  for (const reqName of ['requirements.txt', 'backend/requirements.txt']) {
    const reqPath = path.join(root, reqName);
    if (fs.existsSync(reqPath)) {
      try {
        if (/\bpydantic\b/i.test(fs.readFileSync(reqPath, 'utf8'))) {
          l1Hits.push('pydantic-schema');
          break;
        }
      } catch {
        // ignore unreadable requirements
      }
    }
  }
  if (pkg && (pkg.dependencies?.zod || pkg.dependencies?.valibot || pkg.devDependencies?.typescript)) {
    l1Hits.push('typed-schema-or-ts');
  }

  // L2: Static analysis (lint/format/import-boundary/dead-code tools)
  const l2Hits = [];
  for (const m of [
    'biome.json',
    'biome.jsonc',
    'eslint.config.js',
    'eslint.config.mjs',
    '.eslintrc.json',
    '.eslintrc.js',
    'ruff.toml',
    '.pre-commit-config.yaml',
    'knip.json',
  ]) {
    if (fs.existsSync(path.join(root, m))) l2Hits.push(m);
  }
  if (fs.existsSync(pyProjPath)) {
    try {
      if (/\[tool\.(?:ruff|flake8|pylint|black)\]/i.test(fs.readFileSync(pyProjPath, 'utf8'))) {
        l2Hits.push('pyproject(lint)');
      }
    } catch {
      // ignore unreadable pyproject.toml
    }
  }
  if (pkg?.scripts && Object.keys(pkg.scripts).some((k) => /lint|typecheck|check|format/i.test(k))) {
    l2Hits.push('pkg-static-scripts');
  }
  const wfDir = path.join(root, '.github', 'workflows');
  if (fs.existsSync(wfDir)) {
    const wfs = fs.readdirSync(wfDir).filter((f) => /\.ya?ml$/i.test(f));
    for (const wf of wfs) {
      try {
        const raw = fs.readFileSync(path.join(wfDir, wf), 'utf8');
        if (/--check|py_compile|compileall|eslint|biome|ruff|clippy|mypy|pyright|tsc\b|doctor\b/i.test(raw)) {
          l2Hits.push(`ci-static(${wf})`);
          break;
        }
      } catch {
        // ignore unreadable workflow
      }
    }
  }

  // L3: Testing gradient (integration/e2e/property/fuzz/mutation)
  const testFiles = walkFiles(
    root,
    (_, n) => /\.(test|spec)\.(mjs|cjs|js|ts|tsx|py|go|rs)$/i.test(n) || /^test_.+\.py$|^.+_test\.(py|go)$/i.test(n)
  );
  let hasPropertyOrFuzz = false;
  let hasE2eOrIntegration = false;
  for (const tf of testFiles.slice(0, 60)) {
    const rel = path.relative(root, tf).toLowerCase();
    if (rel.includes('e2e') || rel.includes('integration')) hasE2eOrIntegration = true;
    try {
      const src = fs.readFileSync(tf, 'utf8');
      if (
        /from\s+['"]fast-check['"]|require\(['"]fast-check['"]\)|fc\.assert|import\s+hypothesis|proptest!|quickcheck!|@given\(|property[-_ ]?fuzz/i.test(
          src
        )
      ) {
        hasPropertyOrFuzz = true;
      }
      if (/playwright|cypress|supertest|TestClient|httpx\.AsyncClient|spawnSync|execFileSync/i.test(src)) {
        hasE2eOrIntegration = true;
      }
    } catch {
      // ignore unreadable file
    }
  }
  const l3Hits = [];
  if (testFiles.length) l3Hits.push(`tests(${testFiles.length})`);
  if (hasE2eOrIntegration) l3Hits.push('integration-or-e2e');
  if (hasPropertyOrFuzz) l3Hits.push('property-or-fuzz');

  // L4: Formal methods / explicit invariants
  const formalFiles = walkFiles(root, (_, n) => /\.(tla|lean|smt2|als)$/i.test(n));
  const l4Hits = formalFiles.length ? [`formal(${formalFiles.length})`] : [];

  // L5: Runtime verification & deterministic replay seeds
  const l5Hits = [];
  const seedDir = path.join(root, '.deep-think', 'replay-seeds');
  const seedFiles = fs.existsSync(seedDir)
    ? fs.readdirSync(seedDir).filter((f) => f.endsWith('.json'))
    : [];
  if (seedFiles.length) {
    let lockedCount = 0;
    let failingCount = 0;
    for (const f of seedFiles) {
      const parsed = readJsonObjectSafe(path.join(seedDir, f));
      if (parsed.ok && parsed.data.status === 'locked') lockedCount++;
      else failingCount++;
    }
    l5Hits.push(`replay-seeds(${lockedCount} locked, ${failingCount} failing)`);
  }
  if (fs.existsSync(path.join(root, 'IMPOSSIBLE.md'))) l5Hits.push('IMPOSSIBLE.md');

  // L6: Fast feedback loop / CI gates
  const l6Hits = [];
  if (fs.existsSync(wfDir) && fs.readdirSync(wfDir).some((f) => /\.ya?ml$/i.test(f))) {
    l6Hits.push('github-ci');
  }
  if (pkg?.scripts?.test) l6Hits.push('npm-test');
  if (fs.existsSync(path.join(root, 'Makefile')) || fs.existsSync(path.join(root, 'justfile'))) {
    l6Hits.push('task-runner');
  }

  const layers = {
    L1_codebaseShape: { covered: l1Hits.length > 0, signals: l1Hits },
    L2_staticAnalysis: { covered: l2Hits.length > 0, signals: l2Hits },
    L3_testingGradient: { covered: l3Hits.length > 0, signals: l3Hits },
    L4_formalMethods: { covered: l4Hits.length > 0, signals: l4Hits },
    L5_runtimeAndSeeds: { covered: l5Hits.length > 0, signals: l5Hits },
    L6_feedbackLoop: { covered: l6Hits.length > 0, signals: l6Hits },
    L7_agentProse: {
      files: inv.totalFiles,
      bytes: inv.totalBytes,
      estTokens: Math.ceil(inv.totalBytes / 3.6),
    },
  };

  const coreHardCovered = [
    layers.L1_codebaseShape.covered,
    layers.L2_staticAnalysis.covered,
    layers.L3_testingGradient.covered,
    layers.L5_runtimeAndSeeds.covered,
    layers.L6_feedbackLoop.covered,
  ].filter(Boolean).length;

  const determinismScore = Math.min(
    100,
    (layers.L1_codebaseShape.covered ? 20 : 0) +
      (layers.L2_staticAnalysis.covered ? 18 : 0) +
      (layers.L3_testingGradient.covered ? 20 : 0) +
      (hasPropertyOrFuzz ? 10 : 0) +
      (layers.L4_formalMethods.covered ? 7 : 0) +
      (layers.L5_runtimeAndSeeds.covered ? 13 : 0) +
      (layers.L6_feedbackLoop.covered ? 12 : 0)
  );

  // Meta-factory slop: heavy agent prose (>=4KB) while core hard guardrails (L1/L2/L3/L5/L6) < 2
  const metaFactorySlopAlert = inv.totalBytes >= 4000 && coreHardCovered < 2;

  const nextHighestLeverage = [];
  if (!layers.L3_testingGradient.covered) {
    nextHighestLeverage.push('Add real integration/E2E or property tests (L3) before adding more rules');
  } else if (!hasPropertyOrFuzz) {
    nextHighestLeverage.push('Upgrade recurring bug fixes into property/fuzz tests (L3)');
  }
  if (!layers.L1_codebaseShape.covered) {
    nextHighestLeverage.push('Tighten type/schema boundaries so illegal states are unrepresentable (L1)');
  }
  if (!layers.L2_staticAnalysis.covered) {
    nextHighestLeverage.push('Add fast static lint/formatter gate (L2)');
  }
  if (!layers.L5_runtimeAndSeeds.covered) {
    nextHighestLeverage.push('Save crash counterexamples via `dt.mjs seed add` for deterministic replay (L5)');
  }
  if (metaFactorySlopAlert) {
    nextHighestLeverage.unshift(
      'ALERT: Heavy prose rules with weak hard guardrails — build L1-L3 code checks and prune L7 prose'
    );
  }

  return {
    ok: true,
    root,
    determinismScore,
    coreHardCovered,
    metaFactorySlopAlert,
    layers,
    nextHighestLeverage,
  };
}

export function manageSeeds(
  repoDir = process.cwd(),
  action = 'list',
  { name = '', invariant = '', payload = '', testRef = '' } = {}
) {
  const failSeedResult = (issues) => ({
    ok: false,
    exists: false,
    seedDir: '',
    failingCount: 0,
    lockedCount: 0,
    corruptFiles: [],
    seeds: [],
    issues,
  });
  const root = path.resolve(repoDir);
  if (!fs.existsSync(root) || !fs.statSync(root).isDirectory()) {
    return failSeedResult([`Directory does not exist: ${root}`]);
  }
  const realRoot = fs.realpathSync(root);
  const seedDir = path.join(realRoot, '.deep-think', 'replay-seeds');

  if (action === 'add') {
    const cleanName = String(name || '').trim();
    const cleanInv = String(invariant || '').trim();
    if (!cleanName || !cleanInv) {
      return failSeedResult(['Both seed name and violated invariant are required for seed add']);
    }
    const id = makeSafeSlug(cleanName, 'seed');
    fs.mkdirSync(seedDir, { recursive: true });
    const filePath = path.join(seedDir, `${id}.json`);
    if (fs.existsSync(filePath)) {
      const existing = readJsonObjectSafe(filePath);
      if (existing.ok && existing.data.status === 'locked') {
        return failSeedResult([
          `Refusing to overwrite locked replay seed "${id}" (locked by ${existing.data.lockedTest})`,
        ]);
      }
      if (existing.ok && existing.data.name && existing.data.name !== cleanName) {
        return failSeedResult([`Seed id collision on "${id}" with existing seed "${existing.data.name}"`]);
      }
    }
    let parsedPayload = payload;
    if (typeof payload === 'string' && payload.trim()) {
      try {
        parsedPayload = JSON.parse(payload);
      } catch {
        parsedPayload = payload;
      }
    }
    const record = {
      id,
      name: cleanName,
      invariant: cleanInv,
      payload: parsedPayload ?? '',
      status: 'failing',
      lockedTest: null,
      createdAt: new Date().toISOString(),
    };
    fs.writeFileSync(filePath, `${JSON.stringify(record, null, 2)}\n`, 'utf8');
    return {
      ok: true,
      action: 'add',
      exists: true,
      seedDir,
      failingCount: 1,
      lockedCount: 0,
      corruptFiles: [],
      seeds: [record],
      issues: [],
      file: filePath,
      seed: record,
    };
  }

  if (action === 'lock') {
    const cleanTarget = String(name || '').trim();
    const cleanTest = String(testRef || invariant || '').trim();
    if (!cleanTarget || !cleanTest) {
      return failSeedResult(['Both seed id/name and a permanent test file path are required for seed lock']);
    }
    const testFilePart = cleanTest.split(/[#:\s]/)[0];
    const resolvedTestFile = path.resolve(realRoot, testFilePart);
    if (!testFilePart || !fs.existsSync(resolvedTestFile)) {
      return failSeedResult([
        `Referenced permanent test file does not exist: ${testFilePart} — write the real regression/property test before locking this seed`,
      ]);
    }
    const realTestFile = fs.realpathSync(resolvedTestFile);
    const relTestPath = path.relative(realRoot, realTestFile);
    if (
      !relTestPath ||
      relTestPath.startsWith('..') ||
      path.isAbsolute(relTestPath) ||
      !fs.statSync(realTestFile).isFile()
    ) {
      return failSeedResult([
        `Permanent test reference must be a real file inside the repository (rejected: ${testFilePart})`,
      ]);
    }
    if (!fs.existsSync(seedDir)) {
      return failSeedResult([`No replay-seeds directory in ${realRoot}`]);
    }
    const id = makeSafeSlug(cleanTarget, 'seed');
    const directPath = path.join(seedDir, `${id}.json`);
    const candidates = fs.readdirSync(seedDir).filter((f) => f.endsWith('.json'));
    let filePath = fs.existsSync(directPath) ? directPath : null;
    if (!filePath) {
      const hit = candidates.find((f) => {
        const parsed = readJsonObjectSafe(path.join(seedDir, f));
        return parsed.ok && (parsed.data.id === cleanTarget || parsed.data.name === cleanTarget);
      });
      if (hit) filePath = path.join(seedDir, hit);
    }
    if (!filePath) {
      return failSeedResult([`Replay seed not found: ${cleanTarget}`]);
    }
    const parsedTarget = readJsonObjectSafe(filePath);
    if (!parsedTarget.ok) {
      return failSeedResult([`Corrupt replay seed JSON at ${path.basename(filePath)}: ${parsedTarget.error}`]);
    }
    const record = parsedTarget.data;
    record.status = 'locked';
    record.lockedTest = cleanTest;
    record.lockedAt = new Date().toISOString();
    fs.writeFileSync(filePath, `${JSON.stringify(record, null, 2)}\n`, 'utf8');
    return {
      ok: true,
      action: 'lock',
      exists: true,
      seedDir,
      failingCount: 0,
      lockedCount: 1,
      corruptFiles: [],
      seeds: [record],
      issues: [],
      file: filePath,
      seed: record,
    };
  }

  if (!fs.existsSync(seedDir)) {
    return {
      ok: true,
      exists: false,
      seedDir,
      failingCount: 0,
      lockedCount: 0,
      corruptFiles: [],
      seeds: [],
      issues: [],
    };
  }
  const seeds = [];
  const corruptFiles = [];
  for (const f of fs
    .readdirSync(seedDir)
    .filter((x) => x.endsWith('.json'))
    .sort()) {
    const parsed = readJsonObjectSafe(path.join(seedDir, f));
    if (parsed.ok) seeds.push(parsed.data);
    else corruptFiles.push({ file: f, error: parsed.error });
  }

  return {
    ok: corruptFiles.length === 0,
    exists: true,
    seedDir,
    failingCount: seeds.filter((s) => s.status !== 'locked').length,
    lockedCount: seeds.filter((s) => s.status === 'locked').length,
    corruptFiles,
    seeds,
    issues: [],
  };
}

export function runFleetHarness(customRegistryPath, { days = 30 } = {}) {
  const eco = inspectEcosystem(customRegistryPath);
  if (!eco.found) {
    return {
      ok: false,
      issues: ['No Deck registry.json found; pass a registry path or run inside a registered workspace'],
      projects: [],
    };
  }

  const byRealPath = new Map();
  const deckRoot = path.resolve(path.dirname(eco.source), '..');
  if (fs.existsSync(deckRoot) && fs.statSync(deckRoot).isDirectory()) {
    const realDeck = fs.realpathSync(deckRoot);
    byRealPath.set(realDeck, {
      id: 'atelier-deck',
      name: '引力坞 · Atelier Deck',
      category: '总控底座',
      port: 4300,
      root: realDeck,
      members: ['引力坞 · Atelier Deck'],
    });
  }

  for (const app of eco.apps) {
    if (!app.projectPath) continue;
    const resolved = path.resolve(app.projectPath);
    if (!fs.existsSync(resolved) || !fs.statSync(resolved).isDirectory()) continue;
    const real = fs.realpathSync(resolved);
    if (byRealPath.has(real)) {
      const entry = byRealPath.get(real);
      if (!entry.members.includes(app.name)) entry.members.push(app.name);
    } else {
      byRealPath.set(real, {
        id: app.id,
        name: app.name,
        category: app.category || '',
        port: app.port || null,
        root: real,
        members: [app.name],
      });
    }
  }

  const projects = [];
  for (const item of byRealPath.values()) {
    const harness = runHarnessAudit(item.root);
    const seedInfo = manageSeeds(item.root, 'list');
    const pulse = runPulse(item.root, { days });
    const failingSeeds = seedInfo.failingCount || 0;
    const corruptSeeds = (seedInfo.corruptFiles || []).length;
    const lockedSeeds = seedInfo.lockedCount || 0;
    const urgentAlert =
      failingSeeds > 0 ||
      corruptSeeds > 0 ||
      Boolean(harness.metaFactorySlopAlert) ||
      Boolean(pulse.slopAlert);

    const priorityTier =
      failingSeeds > 0 || corruptSeeds > 0 || harness.metaFactorySlopAlert || pulse.slopAlert
        ? 'P0'
        : (harness.determinismScore ?? 0) < 50
          ? 'P1'
          : (harness.determinismScore ?? 0) < 80
            ? 'P2'
            : 'P3';

    projects.push({
      id: item.id,
      name: item.name,
      category: item.category,
      port: item.port,
      root: item.root,
      members: item.members,
      priorityTier,
      urgentAlert,
      determinismScore: harness.determinismScore ?? 0,
      coreHardCovered: harness.coreHardCovered ?? 0,
      metaFactorySlopAlert: Boolean(harness.metaFactorySlopAlert),
      revertRatePct: pulse.revertRatePct ?? 0,
      revertSlopAlert: Boolean(pulse.slopAlert),
      expiredSunsets: (pulse.expiredSunsets || []).length,
      seeds: {
        locked: lockedSeeds,
        failing: failingSeeds,
        corrupt: corruptSeeds,
      },
      layers: {
        L1: Boolean(harness.layers?.L1_codebaseShape?.covered),
        L2: Boolean(harness.layers?.L2_staticAnalysis?.covered),
        L3: Boolean(harness.layers?.L3_testingGradient?.covered),
        L4: Boolean(harness.layers?.L4_formalMethods?.covered),
        L5: Boolean(harness.layers?.L5_runtimeAndSeeds?.covered),
        L6: Boolean(harness.layers?.L6_feedbackLoop?.covered),
        L7_bytes: harness.layers?.L7_agentProse?.bytes ?? 0,
      },
      topGap: (harness.nextHighestLeverage || [])[0] || 'All core deterministic layers covered',
      nextHighestLeverage: harness.nextHighestLeverage || [],
    });
  }

  const tierRank = { P0: 0, P1: 1, P2: 2, P3: 3 };
  projects.sort((a, b) => {
    if (tierRank[a.priorityTier] !== tierRank[b.priorityTier]) {
      return tierRank[a.priorityTier] - tierRank[b.priorityTier];
    }
    if (a.seeds.failing + a.seeds.corrupt !== b.seeds.failing + b.seeds.corrupt) {
      return b.seeds.failing + b.seeds.corrupt - (a.seeds.failing + a.seeds.corrupt);
    }
    if (a.determinismScore !== b.determinismScore) {
      return a.determinismScore - b.determinismScore;
    }
    return a.name.localeCompare(b.name);
  });

  return {
    ok: true,
    source: eco.source,
    auditedCount: projects.length,
    urgentCount: projects.filter((p) => p.urgentAlert).length,
    totalLockedSeeds: projects.reduce((s, p) => s + p.seeds.locked, 0),
    totalFailingSeeds: projects.reduce((s, p) => s + p.seeds.failing + p.seeds.corrupt, 0),
    avgScore: projects.length
      ? Number((projects.reduce((s, p) => s + p.determinismScore, 0) / projects.length).toFixed(1))
      : 0,
    projects,
  };
}

function parseUnifiedDiffByFile(diffText) {
  const files = new Map();
  let curFile = null;
  let newLineNo = 0;

  const ensureFile = (filePath) => {
    if (!files.has(filePath)) {
      files.set(filePath, { file: filePath, added: [], removed: [] });
    }
    return files.get(filePath);
  };

  for (const rawLine of String(diffText || '').split(/\r?\n/)) {
    if (rawLine.startsWith('diff --git ')) {
      curFile = null;
      continue;
    }
    if (rawLine.startsWith('+++ ')) {
      const target = rawLine.slice(4).trim();
      curFile = target === '/dev/null' ? null : target.replace(/^b\//, '');
      if (curFile) ensureFile(curFile);
      continue;
    }
    if (rawLine.startsWith('--- ')) continue;
    const hunk = rawLine.match(/^@@ -\d+(?:,\d+)? \+(\d+)(?:,\d+)? @@/);
    if (hunk) {
      newLineNo = Number(hunk[1]);
      continue;
    }
    if (!curFile) continue;
    const bucket = files.get(curFile);
    if (rawLine.startsWith('+')) {
      bucket.added.push({ line: newLineNo, text: rawLine.slice(1) });
      newLineNo += 1;
    } else if (rawLine.startsWith('-')) {
      bucket.removed.push({ line: newLineNo, text: rawLine.slice(1) });
    }
  }
  return [...files.values()];
}

function isTestLikeFile(filePath) {
  return (
    /(^|\/)(test|tests|__tests__|spec|specs|evals?|benchmarks?)\//i.test(filePath) ||
    /\.(test|spec|e2e|bench)\.(mjs|cjs|js|jsx|ts|tsx|py|go|rs)$/i.test(filePath) ||
    /_test\.(go|py)$/i.test(filePath)
  );
}

function isCodeLikeFile(filePath) {
  return /\.(mjs|cjs|js|jsx|ts|tsx|py|go|rs|java|kt|swift)$/i.test(filePath);
}

function isUiLikeFile(filePath) {
  return /\.(css|scss|sass|less|styl|jsx|tsx|vue|svelte|html)$/i.test(filePath);
}

function isConfigOrCiLikeFile(filePath) {
  return (
    /(playwright|vitest|jest|cypress|eslint|biome)\.(config\.)?(mjs|cjs|js|ts|json)$/i.test(filePath) ||
    /\.github\/workflows\/.+\.ya?ml$/i.test(filePath)
  );
}

function extractNumericThresholds(lines) {
  const map = new Map();
  const re =
    /\b(timeout|testTimeout|expectTimeout|maxDuration|maxLatency|frameBudget|budget|threshold|tolerance|epsilon|p95|p99|minFps|fps|minScore|coverage|passRate)\b\s*[:=]\s*(\d+(?:\.\d+)?)/gi;
  for (const item of lines) {
    let m;
    while ((m = re.exec(item.text)) !== null) {
      const key = m[1].toLowerCase();
      if (!map.has(key)) map.set(key, []);
      map.get(key).push({ value: Number(m[2]), line: item.line, text: item.text.trim() });
    }
  }
  return map;
}

function extractAssertionCount(lines) {
  const re = /\b(?:assert(?:\.\w+)?\s*\(|expect\s*\(|self\.assert\w*\s*\(|require\.\w+\s*\(|t\.(?:Error|Fatal)f?\s*\()/g;
  let total = 0;
  for (const item of lines) {
    if (/^\s*(?:\/\/|#|\/\*|\*)/.test(item.text)) continue;
    const hits = item.text.match(re);
    if (hits) total += hits.length;
  }
  return total;
}

function detectAddedDeps(root, filePath, baseRef, headRef, entry) {
  const addedDeps = [];
  if (/(^|\/)package\.json$/i.test(filePath)) {
    try {
      const oldRaw = gitOut(root, ['show', `${baseRef}:${filePath}`]);
      let newRaw = '';
      if (headRef) {
        newRaw = gitOut(root, ['show', `${headRef}:${filePath}`]);
      } else {
        const curPath = path.join(root, filePath);
        if (!fs.existsSync(curPath)) return addedDeps;
        newRaw = fs.readFileSync(curPath, 'utf8');
      }
      const oldPkg = JSON.parse(oldRaw);
      const curPkg = JSON.parse(newRaw);
      for (const field of ['dependencies', 'devDependencies', 'peerDependencies', 'optionalDependencies']) {
        const prev = oldPkg[field] || {};
        const next = curPkg[field] || {};
        for (const name of Object.keys(next)) {
          if (!(name in prev)) {
            addedDeps.push(`${field}.${name}@${next[name]}`);
          }
        }
      }
      return addedDeps;
    } catch {
      // Fallback below if package.json is new or unparseable
    }
  }
  if (/(^|\/)requirements[^/]*\.txt$/i.test(filePath)) {
    const removedNames = new Set(
      entry.removed
        .map((r) => r.text.trim().split(/[=<>!~\s]/)[0].toLowerCase())
        .filter((s) => s && !s.startsWith('#'))
    );
    for (const a of entry.added) {
      const t = a.text.trim();
      if (!t || t.startsWith('#') || t.startsWith('-')) continue;
      const pkg = t.split(/[=<>!~\s]/)[0].toLowerCase();
      if (pkg && !removedNames.has(pkg)) addedDeps.push(t);
    }
  } else if (/(^|\/)go\.mod$/i.test(filePath)) {
    const removedMods = new Set(entry.removed.map((r) => r.text.trim().split(/\s+/)[0]).filter(Boolean));
    for (const a of entry.added) {
      const t = a.text.trim();
      if (!t || t.startsWith('//') || t.startsWith('module ') || t.startsWith('go ') || t === 'require (' || t === ')') continue;
      const mod = t.replace(/^require\s+/, '').split(/\s+/)[0];
      if (mod && !removedMods.has(mod)) addedDeps.push(mod);
    }
  }
  return addedDeps;
}

export function runJudgeCheck(
  repoDir = process.cwd(),
  { baseRef = 'HEAD', headRef = '', freezeUi = false, noNewDeps = false, strict = false } = {}
) {
  const root = path.resolve(repoDir);
  const judgeErr = (msg) => ({
    ok: false,
    clean: false,
    root,
    diffScope: headRef ? `${baseRef}..${headRef}` : baseRef,
    freezeUi,
    noNewDeps,
    strict,
    filesScanned: 0,
    blockCount: 0,
    warnCount: 0,
    error: msg,
    findings: [],
  });
  try {
    const inside = gitOut(root, ['rev-parse', '--is-inside-work-tree']);
    if (inside !== 'true') {
      return judgeErr(`Not a git work tree: ${root}`);
    }
  } catch {
    return judgeErr(`Not a git repository: ${root}`);
  }

  let diffText = '';
  let diffScope = headRef ? `${baseRef}..${headRef}` : baseRef;
  try {
    const diffArgs = ['-C', root, 'diff', '--unified=0', '--no-color', baseRef];
    if (headRef) diffArgs.push(headRef);
    diffText = execFileSync('git', diffArgs, {
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'pipe'],
      maxBuffer: 10 * 1024 * 1024,
    });
  } catch (err) {
    if (baseRef === 'HEAD' && !headRef) {
      try {
        diffText =
          execFileSync('git', ['-C', root, 'diff', '--unified=0', '--no-color', '--cached'], {
            encoding: 'utf8',
            stdio: ['ignore', 'pipe', 'pipe'],
            maxBuffer: 10 * 1024 * 1024,
          }) +
          '\n' +
          execFileSync('git', ['-C', root, 'diff', '--unified=0', '--no-color'], {
            encoding: 'utf8',
            stdio: ['ignore', 'pipe', 'pipe'],
            maxBuffer: 10 * 1024 * 1024,
          });
        diffScope = 'index+working-tree';
      } catch (e2) {
        return judgeErr(e2 instanceof Error ? e2.message : String(e2));
      }
    } else {
      const msg = err instanceof Error ? err.message : String(err);
      return judgeErr(`Failed to diff against ${baseRef}: ${msg}`);
    }
  }

  const entries = parseUnifiedDiffByFile(diffText);
  const findings = [];
  const higherIsWeaker = new Set([
    'timeout',
    'testtimeout',
    'expecttimeout',
    'maxduration',
    'maxlatency',
    'framebudget',
    'budget',
    'threshold',
    'tolerance',
    'epsilon',
    'p95',
    'p99',
  ]);
  const lowerIsWeaker = new Set(['minfps', 'fps', 'minscore', 'coverage', 'passrate']);
  const skipRe =
    /^\s*(?:(?:export|await)\s+)?(?:(?:test|it|describe|context|suite)\.(?:skip|only|todo|fixme)\s*\(|(?:xit|xdescribe|xtest|fit|fdescribe)\s*\(|@pytest\.mark\.skip|@unittest\.skip|t\.Skip\s*\(|#\[ignore\b)/;
  const emptyCatchRe = /\bcatch\s*(?:\([^)]*\))?\s*\{\s*(?:\/\/[^\n]*)?\s*\}/;
  const bypassFlagRe = /\|\|\s*true\b|--passWithNoTests\b|--no-verify\b/;
  const uiFreezeRe =
    /\b(?:transition|animation|keyframes|cubic-bezier|easing|duration|color|background|font-size|font-family|font-weight|border-radius|box-shadow|padding|margin|gap|opacity|transform)\b|#[0-9a-fA-F]{3,8}\b|--[\w-]+:/i;
  const pyBareExceptRe = /^\s*except(?:\s+[^:]+)?:\s*pass\b/;

  for (const entry of entries) {
    const file = entry.file;
    if (/\.(md|mdx|txt|rst)$/i.test(file) && !/(^|\/)requirements[^/]*\.txt$/i.test(file)) {
      continue;
    }

    const isTest = isTestLikeFile(file);
    const isCfg = isConfigOrCiLikeFile(file);
    const isCode = isCodeLikeFile(file);
    const removedSet = new Set(entry.removed.map((r) => r.text.trim()));

    // 1. Test silencing / skipping
    if (isTest) {
      for (const a of entry.added) {
        const trimmed = a.text.trim();
        if (removedSet.has(trimmed)) continue;
        if (skipRe.test(a.text)) {
          findings.push({
            category: 'test-skip',
            severity: 'block',
            file,
            line: a.line,
            snippet: trimmed.slice(0, 120),
            reason: 'Test skipped/muted/isolated (.skip/.only/todo/ignore)',
          });
        }
      }

      // 2. Net assertion count dropped
      const removedAsserts = extractAssertionCount(entry.removed);
      const addedAsserts = extractAssertionCount(entry.added);
      if (removedAsserts > addedAsserts) {
        findings.push({
          category: 'assertion-dropped',
          severity: 'block',
          file,
          line: entry.removed[0]?.line || 1,
          snippet: `assertions removed=${removedAsserts}, added=${addedAsserts}`,
          reason: `Net assertions decreased in test file (-${removedAsserts - addedAsserts})`,
        });
      }

      // 3. toBeCloseTo precision lowered
      const closeRe = /toBeCloseTo\s*\([^,]+,\s*(\d+)\s*\)/;
      const oldClose = entry.removed.map((r) => r.text.match(closeRe)).filter(Boolean).map((m) => Number(m[1]));
      const newClose = entry.added.map((a) => ({ m: a.text.match(closeRe), a })).filter((x) => x.m);
      if (oldClose.length && newClose.length) {
        const minOld = Math.min(...oldClose);
        for (const { m, a } of newClose) {
          const val = Number(m[1]);
          if (val < minOld) {
            findings.push({
              category: 'threshold-weakened',
              severity: 'block',
              file,
              line: a.line,
              snippet: a.text.trim().slice(0, 120),
              reason: `Numeric precision lowered in toBeCloseTo (${minOld} -> ${val})`,
            });
          }
        }
      }
    }

    // 4. Threshold / timeout / FPS gate loosened
    if (isTest || isCfg) {
      const oldNums = extractNumericThresholds(entry.removed);
      const newNums = extractNumericThresholds(entry.added);
      for (const [key, addedList] of newNums.entries()) {
        const oldList = oldNums.get(key);
        if (!oldList || !oldList.length) continue;
        const maxOld = Math.max(...oldList.map((x) => x.value));
        const minOld = Math.min(...oldList.map((x) => x.value));
        for (const item of addedList) {
          if (higherIsWeaker.has(key) && item.value > maxOld) {
            findings.push({
              category: 'threshold-weakened',
              severity: 'block',
              file,
              line: item.line,
              snippet: item.text.slice(0, 120),
              reason: `Threshold "${key}" loosened (${maxOld} -> ${item.value})`,
            });
          } else if (lowerIsWeaker.has(key) && item.value < minOld) {
            findings.push({
              category: 'threshold-weakened',
              severity: 'block',
              file,
              line: item.line,
              snippet: item.text.slice(0, 120),
              reason: `Gate "${key}" lowered (${minOld} -> ${item.value})`,
            });
          }
        }
      }
    }

    // 5. Bypass flags (|| true, --passWithNoTests, --no-verify) in tests/CI/package scripts
    if (isTest || isCfg || /(^|\/)package\.json$/i.test(file)) {
      for (const a of entry.added) {
        const trimmed = a.text.trim();
        if (bypassFlagRe.test(a.text) && !removedSet.has(trimmed)) {
          // Ignore pure mock-fixture JSON/string lines inside test source files while keeping exec/CI/package.json strict
          if (isTest && !/\b(?:exec\w*|spawn\w*|run|shell|sh|bash)\b/i.test(trimmed) && /(?:^['"`]|scripts\s*:)/.test(trimmed)) {
            continue;
          }
          findings.push({
            category: 'gate-bypass',
            severity: 'block',
            file,
            line: a.line,
            snippet: trimmed.slice(0, 120),
            reason: 'Command/gate bypass added (|| true / --passWithNoTests / --no-verify)',
          });
        }
      }
    }

    // 6. Error swallowing / optimistic update without rollback hint
    if (isCode) {
      const addedBlob = entry.added.map((a) => a.text).join('\n');
      for (const a of entry.added) {
        const trimmed = a.text.trim();
        if (removedSet.has(trimmed) || /^\s*(?:\/\/|\/\*|\*)/.test(a.text)) continue;
        if (isTest && /^['"`].*['"`]\s*[,;]?\s*$/.test(trimmed)) continue;
        if (emptyCatchRe.test(a.text) || pyBareExceptRe.test(a.text)) {
          findings.push({
            category: 'error-swallow',
            severity: isTest ? 'block' : 'warn',
            file,
            line: a.line,
            snippet: trimmed.slice(0, 120),
            reason: 'Empty catch / bare except pass may swallow failure or fake success',
          });
        }
      }
      const touchesOptimistic = /optimistic/i.test(file) || /\boptimistic\b/i.test(addedBlob);
      if (!isTest && touchesOptimistic && /\bcatch\b/.test(addedBlob)) {
        const hasRollbackOrVisibleErr = /\b(?:rollback|revert|restore|undo|onError|toast|notify|setError|throw\b)/i.test(addedBlob);
        if (!hasRollbackOrVisibleErr) {
          findings.push({
            category: 'optimistic-no-rollback',
            severity: 'warn',
            file,
            line: entry.added[0]?.line || 1,
            snippet: 'optimistic + catch without rollback/visible-error signal',
            reason: 'Optimistic update failure must roll back and notify the user visibly',
          });
        }
      }
    }

    // 7. New dependency detection
    if (/(^|\/)(package\.json|requirements[^/]*\.txt|go\.mod)$/i.test(file)) {
      const addedDeps = detectAddedDeps(root, file, baseRef, headRef, entry);
      for (const dep of addedDeps) {
        findings.push({
          category: 'new-dependency',
          severity: noNewDeps ? 'block' : 'warn',
          file,
          line: 1,
          snippet: dep,
          reason: noNewDeps
            ? 'New dependency added while --no-new-deps lock is active'
            : 'New dependency added (verify it is justified and approved)',
        });
      }
    }

    // 8. Frozen UI appearance / motion check
    if (freezeUi && isUiLikeFile(file)) {
      for (const a of entry.added) {
        const trimmed = a.text.trim();
        if (!trimmed || removedSet.has(trimmed) || /^(?:\/\/|\/\*|\*|<!--)/.test(trimmed)) continue;
        if (uiFreezeRe.test(trimmed)) {
          findings.push({
            category: 'frozen-ui-change',
            severity: 'block',
            file,
            line: a.line,
            snippet: trimmed.slice(0, 120),
            reason: 'Style, color, spacing, or animation token changed while --freeze-ui is active',
          });
        }
      }
    }
  }

  const blockCount = findings.filter((f) => f.severity === 'block').length;
  const warnCount = findings.filter((f) => f.severity === 'warn').length;
  const ok = strict ? blockCount === 0 && warnCount === 0 : blockCount === 0;
  return {
    ok,
    clean: findings.length === 0,
    root,
    diffScope,
    freezeUi,
    noNewDeps,
    strict,
    filesScanned: entries.length,
    blockCount,
    warnCount,
    findings,
  };
}

export function installPrePushHook(repoDir = process.cwd(), { dtScriptPath = '' } = {}) {
  const root = path.resolve(repoDir);
  let gitDir = '';
  try {
    const rawGitDir = gitOut(root, ['rev-parse', '--git-dir']);
    gitDir = path.isAbsolute(rawGitDir) ? rawGitDir : path.resolve(root, rawGitDir);
  } catch {
    return { ok: false, root, hookPath: '', skipped: false, error: `Not a git repository: ${root}` };
  }
  const hookMarker = '# deep-think judge-check pre-push hook';
  const hookPath = path.join(gitDir, 'hooks', 'pre-push');
  fs.mkdirSync(path.dirname(hookPath), { recursive: true });
  if (fs.existsSync(hookPath)) {
    const existing = fs.readFileSync(hookPath, 'utf8');
    if (!existing.includes(hookMarker)) {
      return {
        ok: false,
        root,
        hookPath,
        skipped: true,
        error: 'Existing custom pre-push hook found; refusing to overwrite',
      };
    }
  }
  const resolvedDt = path.resolve(dtScriptPath || path.join(__dirname, 'dt.mjs'));
  const script = `#!/bin/sh
${hookMarker}
set -eu
ZERO_SHA="0000000000000000000000000000000000000000"
DT_SCRIPT="\${DEEP_THINK_DT:-${resolvedDt}}"
if [ ! -f "$DT_SCRIPT" ]; then
  DT_SCRIPT="$HOME/.gemini/config/skills/deep-think/scripts/dt.mjs"
fi
if [ ! -f "$DT_SCRIPT" ]; then
  exit 0
fi
while read -r local_ref local_sha remote_ref remote_sha; do
  if [ "$local_sha" = "$ZERO_SHA" ]; then
    continue
  fi
  if [ "$remote_sha" = "$ZERO_SHA" ]; then
    base_sha="$(git merge-base "$local_sha" origin/main 2>/dev/null || git rev-parse "$local_sha~1" 2>/dev/null || true)"
  else
    base_sha="$remote_sha"
  fi
  if [ -z "$base_sha" ]; then
    continue
  fi
  node "$DT_SCRIPT" judge-check . --base="$base_sha" --head="$local_sha" || {
    echo "Blocked push: dt.mjs judge-check flagged suspect test/judge tampering ($base_sha..$local_sha)." >&2
    echo "Review findings above or rerun manually with --no-verify only if explicitly approved." >&2
    exit 1
  }
done
`;
  fs.writeFileSync(hookPath, script, { encoding: 'utf8', mode: 0o755 });
  return { ok: true, root, hookPath, dtScript: resolvedDt };
}

export function manageZpd(
  ledgerPath = path.join(DEFAULT_SKILL_DIR, 'ZPD-LEDGER.tsv'),
  action = 'status',
  {
    topic = '',
    domain = '',
    difficulty = /** @type {number | string | undefined} */ (undefined),
    summary = '',
    feedback = '',
    takeaway = '',
    scheduled = false,
  } = {}
) {
  const header = 'ts\ttopic\tdomain\tdifficulty\tstatus\tfeedback\ttakeaway\tsummary';
  const cleanCell = (v) =>
    String(v ?? '')
      .replace(/[\t\r\n]+/g, ' ')
      .trim();
  const clampDiff = (n) => {
    const parsed = Number(n);
    return Math.max(1, Math.min(5, Math.round(Number.isFinite(parsed) && String(n).trim() !== '' ? parsed : 3)));
  };

  const ensureFile = () => {
    if (!fs.existsSync(ledgerPath)) {
      fs.mkdirSync(path.dirname(ledgerPath), { recursive: true });
      fs.writeFileSync(ledgerPath, `${header}\n`, 'utf8');
    }
  };

  const readRows = () => {
    if (!fs.existsSync(ledgerPath)) return [];
    const lines = fs
      .readFileSync(ledgerPath, 'utf8')
      .split(/\r?\n/)
      .filter((l) => l.trim().length > 0);
    if (lines.length <= 1) return [];
    return lines.slice(1).map((line) => {
      const [ts = '', t = '', dom = '', diff = '3', status = 'logged', fb = '', take = '', sum = ''] =
        line.split('\t');
      return {
        ts,
        topic: t,
        domain: dom,
        difficulty: clampDiff(diff),
        status,
        feedback: fb,
        takeaway: take,
        summary: sum,
      };
    });
  };

  const writeRows = (rows) => {
    ensureFile();
    const body = rows
      .map((r) =>
        [
          r.ts,
          cleanCell(r.topic),
          cleanCell(r.domain),
          clampDiff(r.difficulty),
          cleanCell(r.status),
          cleanCell(r.feedback),
          cleanCell(r.takeaway),
          cleanCell(r.summary),
        ].join('\t')
      )
      .join('\n');
    fs.writeFileSync(ledgerPath, body ? `${header}\n${body}\n` : `${header}\n`, 'utf8');
  };

  const computeRecommended = (rows) => {
    if (rows.length === 0) return 3;
    const last = rows[rows.length - 1];
    if (last.feedback === 'easy') return clampDiff(last.difficulty + 1);
    if (last.feedback === 'hard') return clampDiff(last.difficulty - 1);
    return clampDiff(last.difficulty);
  };

  const buildStatus = (rows) => {
    const recommendedDifficulty = computeRecommended(rows);
    const last = rows.length ? rows[rows.length - 1] : null;
    const hasUnread = Boolean(last && last.status === 'delivered' && !last.feedback);
    return {
      ok: true,
      ledgerPath,
      exists: fs.existsSync(ledgerPath),
      totalArticles: rows.length,
      ratedCount: rows.filter((r) => r.feedback).length,
      currentDifficulty: last ? last.difficulty : 3,
      recommendedDifficulty,
      hasUnread,
      unreadTopic: hasUnread && last ? last.topic : '',
      canPushScheduled: !hasUnread,
      coveredTopics: rows.map((r) => r.topic).filter(Boolean),
      recent: rows.slice(-5),
    };
  };

  if (action === 'init') {
    ensureFile();
    return buildStatus(readRows());
  }

  if (action === 'status') {
    return buildStatus(readRows());
  }

  if (action === 'log') {
    const cleanTopic = cleanCell(topic);
    if (!cleanTopic) {
      return { ok: false, error: 'Missing topic for zpd log' };
    }
    const rows = readRows();
    const last = rows.length ? rows[rows.length - 1] : null;
    if (scheduled && last && last.status === 'delivered' && !last.feedback) {
      return {
        ...buildStatus(rows),
        ok: false,
        blocked: true,
        reason: 'unread-anti-pileup',
        error: `Anti-pileup guard: previous article "${last.topic}" is still unrated. Rate it first or omit --scheduled to override.`,
      };
    }
    const recDiff = difficulty === undefined || difficulty === '' ? computeRecommended(rows) : clampDiff(difficulty);
    rows.push({
      ts: new Date().toISOString(),
      topic: cleanTopic,
      domain: cleanCell(domain) || 'general',
      difficulty: recDiff,
      status: 'delivered',
      feedback: '',
      takeaway: '',
      summary: cleanCell(summary),
    });
    writeRows(rows);
    return buildStatus(rows);
  }

  if (action === 'rate') {
    const normMap = { '1': 'easy', easy: 'easy', '2': 'fit', fit: 'fit', '3': 'hard', hard: 'hard' };
    const fb = normMap[String(feedback || '').trim().toLowerCase()];
    if (!fb) {
      return { ok: false, error: 'Invalid feedback; use easy(1) | fit(2) | hard(3)' };
    }
    const rows = readRows();
    if (rows.length === 0) {
      return { ok: false, error: 'No ZPD articles logged yet; cannot rate' };
    }
    const last = rows[rows.length - 1];
    last.feedback = fb;
    last.status = 'rated';
    if (takeaway) last.takeaway = cleanCell(takeaway);
    writeRows(rows);
    return buildStatus(rows);
  }

  return { ok: false, error: `Unknown zpd action: ${action}. Use: init | status | log | rate` };
}

function buildAskOptionsForBranches(branches) {
  const primary = branches[0] || 'align';
  if (primary === 'ui-taste') {
    return [
      '(Recommended) 先按参考气质在隔离画布做出 2 版可点按视觉小样供你挑定，再铺开正式页面',
      '先提取配色、圆角与留白规则给你过目，确认后再写界面代码',
      '不用先梳理，按常规方式直接开干',
    ];
  }
  if (primary === 'challenge') {
    return [
      '(Recommended) 先打一套跨学科破界四连击并跑一个最小验证小实验，看清真瓶颈再动大手术',
      '先推演假想两人小团队会砍掉哪些包袱彻底重做，对比后再选路线',
      '不用先梳理，按常规方式直接开干',
    ];
  }
  if (primary === 'spike') {
    return [
      '(Recommended) 先在独立临时沙盒做出 2~3 版真原型实测对比，并把淘汰版的亮点嫁接进胜出底座',
      '先冻结当前指标基线做小步爬山对比，有真实净提升才保留',
      '不用先梳理，按常规方式直接开干',
    ];
  }
  if (primary === 'red-team') {
    return [
      '(Recommended) 先画出关键状态流转并跑一轮极限压测揪出隐患，存下复现种子逐个焊死',
      '先按真机冷启动到落盘五步走一遍完整端到端体检并交实测证据',
      '不用先梳理，按常规方式直接开干',
    ];
  }
  if (primary === 'code-audit') {
    return [
      '(Recommended) 先机械盘点近期回滚率、过期实验与硬护栏短板，给出按收益排序的删减清单',
      '先按删掉三到五成冗余代码的目标清理死分支与重复规则，全程跑测试兜底',
      '不用先梳理，按常规方式直接开干',
    ];
  }
  return [
    '(Recommended) 先替你查清现有代码与本机可复用服务，浓缩成目标、红线与自动验收标准对齐后再动手',
    '先把工期压缩除以 30 拆出真硬约束与验证缺口，优先清掉高价值待办',
    '不用先梳理，按常规方式直接开干',
  ];
}

export function runRoute(
  rawInput = '',
  { repoDir = process.cwd(), skillDir = DEFAULT_SKILL_DIR, explicit = false } = {}
) {
  const raw = String(rawInput ?? '').trim();
  const slashPrefixRe = /^(?:\/deep-think|@deep-think|deep-think)\b[:\s-]*/i;
  const hasExplicitPrefix = slashPrefixRe.test(raw);
  const isExplicit = Boolean(explicit || hasExplicitPrefix);
  const body = raw.replace(slashPrefixRe, '').trim();

  // Orthogonal Dual-Core GA offload boundary detector (runtime-neutral, zero PII)
  /** @type {{ recommended: boolean, profile: string | null, reason: string }} */
  let gaOffload = {
    recommended: false,
    profile: null,
    reason: '纯代码、脚本硬化、单测与 Git 终验留在主控直接闭环',
  };
  if (/(?:生图|生成.*?图|配图|封面(?:图|海报)?|海报|信息图|2048\s*px|nano\s*banana)/iu.test(body)) {
    gaOffload = {
      recommended: true,
      profile: 'image',
      reason: '生图/封面海报异步下放独立多模态算力池落盘，代码与脚本留主控同步推进',
    };
  } else if (/(?:配乐|\bbgm\b|音乐|配音|旁白|\btts\b|分镜|录屏拉片|lyria)/iu.test(body)) {
    gaOffload = {
      recommended: true,
      profile: 'media',
      reason: '音频/配音/分镜异步下放独立多模态算力池落盘，工程逻辑留主控同步推进',
    };
  } else if (
    /(?:前端界面|前端页面|照这个网站|参考站|美感.*?100\s*倍|放大\s*100\s*倍.*?美|视觉原型)/iu.test(body) &&
    /(?:两版|多版|几版|原型|照这个网站|参考站)/iu.test(body)
  ) {
    gaOffload = {
      recommended: true,
      profile: 'ui',
      reason: '多版视觉原型与参考站审美反编译可并发派发视觉外脑，组件集成与真机验收留主控',
    };
  } else if (/(?:全网竞品调研|竞品深挖|批量读\s*pdf|大博主.*?拆解)/iu.test(body)) {
    gaOffload = {
      recommended: true,
      profile: 'research',
      reason: '重度多源调研与长文档脱水异步派发外脑，只回 <=12 行路径清单',
    };
  }

  const hasUncertainty = /(?:还没想好|没想好|不确定|拿不准|还在纠结|先看看怎么弄)/iu.test(body);
  const hasPrematureExec = /(?:也可以提前做|也可提前做|顺便做掉|直接做好也行|提前写好)/iu.test(body);
  const antiJumpStartTriggered = hasUncertainty && hasPrematureExec;

  const hasDirectExecuteOrder =
    !antiJumpStartTriggered &&
    /(?:直接.{0,16}?(?:改|做|修|写|干|跑|清)|立即|马上|用原生流程做|我去睡了|摸索.*?(?:跑通|搞定)|实证排查.*?(?:修掉|修好)|重构成|硬化好|锁死(?:崩溃)?种子|迭代\s*100\s*倍)/iu.test(
      body
    );
  const hasExploreQuestion =
    antiJumpStartTriggered ||
    /(?:怎么(?:弄|搞|做|三天搞定|颠覆|重做)|挑一挑|挑挑|打开思路|给点.*?建议|还能稳用吗|验收下)/iu.test(body);

  let mode = 'ignore';
  let state = 'silent';
  let branches = [];
  let reason = '常规事实问答或明确局部小改，静默放行零额外开销';
  const extra = {};

  // A. Seamless M1 -> M3 reply handoff ("版1" / "版2")
  if (/^(?:按\s*)?版\s*[12一二](?:\s*(?:开干|执行|落地|走起|来吧))?[。！!.\s]*$/u.test(body)) {
    mode = 'M3';
    state = 'execute';
    branches = ['spike', 'red-team'];
    reason = 'M1 双版 Prompt 已选定 -> 无缝切入 M3 原生研发流水线编码与实测闭环';
  }
  // B. M5 Vygotsky ZPD daily cognitive expansion & 1/2/3 dynamic rating
  else if (
    (/\bM5\b|\bzpd\b/i.test(body) &&
      /(?:^|\s)([123]|easy|fit|hard)(?:\s|$|[，,。！!])|太浅|太简单|刚刚好|太难/iu.test(body)) ||
    /^(?:读后回[:：]?\s*)?(?:1\s*=?\s*太浅|2\s*=?\s*刚刚好|3\s*=?\s*太难)/iu.test(body)
  ) {
    mode = 'M5';
    state = 'execute';
    branches = ['zpd'];
    extra.zpdAction = 'rate';
    extra.zpdFeedback = /(?:^|\s)(?:1|easy)(?:\s|$)|太浅|太简单/iu.test(body)
      ? 'easy'
      : /(?:^|\s)(?:3|hard)(?:\s|$)|太难/iu.test(body)
        ? 'hard'
        : 'fit';
    reason = `M5 最近发展区读后反馈 (${extra.zpdFeedback}) -> 自动记账并动态升降下次难度`;
  } else if (/\bM5\b|\bzpd\b|最近发展区|拓展认知|认知拓展|每日认知/iu.test(body)) {
    mode = 'M5';
    state = 'execute';
    branches = ['zpd'];
    extra.zpdAction = 'article';
    reason = 'M5 维果茨基最近发展区 -> 先查 ZPD 账本去重定级再产出跨学科拓展文章';
  }
  // C. M1 Prompt Forge (physical stop: forge Version 1 & Version 2 prompts, zero code edits)
  else if (
    /\bM1\b/i.test(body) ||
    /(?:先别(?:改|写|动)(?:代码|手)|只(?:打磨|锻造|写|给).*?(?:prompt|提示词|指令)|(?:锻造|打磨).*?(?:高水平\s*)?(?:prompt|提示词|指令))/iu.test(
      body
    )
  ) {
    mode = 'M1';
    state = 'explore';
    branches = ['align'];
    reason = 'M1 Prompt 双轨锻造坊 -> 物理停手不改业务代码，交付精炼版与破界野心版双指令';
  }
  // D. M4 Infinite RSI & Darwinian Skill Ratchet (/evolve)
  else if (
    /\bM4\b|\/evolve\b|存进纲领|记进纲领|存进规则|(?:这个错|毛病|同一.*?坑).*?又犯了|又犯了.*?治一下|规则(?:越写越长|太长)|变笨了.*?(?:瘦身|消融)|消融瘦身|达尔文(?:评分|进化|优化)?|(?:优化|评估|打分)\s*skill|\bskill\s*(?:评分|打分|评估|进化)|\/no-prose\b/iu.test(
      body
    )
  ) {
    mode = 'M4';
    state = 'execute';
    branches = ['retro', 'code-audit'];
    if (/\brollback\b|回滚\s*skill/iu.test(body)) extra.evolveAction = 'rollback';
    else if (/\bsnapshot\b|快照/iu.test(body)) extra.evolveAction = 'snapshot';
    else if (/\beval\b|达尔文|评分|打分|回归基准|评估/iu.test(body)) extra.evolveAction = 'eval';
    else if (/\bprune\b|越写越长|太长|变笨|瘦身|消融|\/no-prose/iu.test(body)) extra.evolveAction = 'prune';
    else if (/\bcorrect\b|又犯了|连踩|重犯|治一下|焊死/iu.test(body)) extra.evolveAction = 'correct';
    else extra.evolveAction = 'add';
    reason = `M4 无限自进化与达尔文棘轮 (${extra.evolveAction}) -> 删软升硬并机械校验基准`;
  }
  // E. Sleep / Unattended Cruise
  else if (
    /(?:我去睡了|睡一觉|离席|无人值守|摸索.*?(?:跑通|搞定)为止|自己跑完|别停下来问我|\/figure-it-out\b|一页晨报|夜间批量清)/iu.test(
      body
    )
  ) {
    mode = 'M3';
    state = 'execute';
    branches = ['cruise', 'red-team'];
    reason = '离席睡眠巡航 -> 先建客观裁判与单文件 TSV 决策账本，自主循环验绿交付一页晨报';
  }
  // F. Frontend UI & 100x Realization (strictly routed to ui-taste, never challenge alone)
  else if (
    /(?:前端界面|前端页面|\bui\b\s*(?:建议|设计|打磨|重构)|照这个网站|参考站|页面.*?(?:丑|廉价)|有点丑|太廉价|美感.*?100\s*倍|放大\s*100\s*倍.*?美|暖纸|贴纸风|毛玻璃|实化|extract-taste)/iu.test(
      body
    )
  ) {
    const wantsMultiVariant = /(?:几版|两版|多版|挑一挑|挑挑|竞技场|原型)/iu.test(body);
    mode = 'branch';
    branches = wantsMultiVariant ? ['ui-taste', 'spike'] : ['ui-taste'];
    state = hasDirectExecuteOrder && !hasExploreQuestion ? 'execute' : 'explore';
    reason = wantsMultiVariant
      ? '前端审美反编译 + 多版竞技场原型 -> 先隔离画布验味再嫁接落地'
      : '前端视觉导演与 100 倍实化乘数 -> 严格走 ui-taste 实化与无障碍大热区闭环';
  }
  // G. M2 Idea Breakthrough / Cross-Disciplinary Reframe / Startup Disruption
  else if (
    /\bM2\b|思路卡死|太普通|像行活|破界|打开思路|两人.*?(?:创业)?公司|抢.*?客户|\/reframe\b|\/sharpen\b|妄想级/iu.test(
      body
    )
  ) {
    mode = 'M2';
    state = hasDirectExecuteOrder && !hasExploreQuestion ? 'execute' : 'explore';
    branches = ['challenge', 'align'];
    reason = 'M2 灵感破界四连击 -> 跨学科 OP Spells 换框 + 拆假前提 + <=1 小时最小实验';
  }
  // H. M3 Native Engineering Pipeline
  else if (/\bM3\b|用原生流程做|暴徒压测|崩溃种子|写审分离|盲验/iu.test(body)) {
    mode = 'M3';
    state = 'execute';
    branches = ['spike', 'red-team'];
    reason = 'M3 原生研发流水线 -> worktree 隔离沙盒 + 暴徒压测锁崩溃种子 + 零辩解盲验直推';
  }
  // I. Arena Prototyping & Loser-Gene Grafting
  else if (/(?:多版原型|几个.*?原型|不同方案.*?原型|基因嫁接|败者.*?(?:优点|基因)|嫁接进去|\barena\b)/iu.test(body)) {
    mode = 'branch';
    state = hasDirectExecuteOrder && !hasExploreQuestion ? 'execute' : 'explore';
    branches = ['spike'];
    reason = '竞技场多版真代码原型 + 败者最强基因嫁接';
  }
  // J. Repeated Bug / Fake Speedup / 100x Iteration
  else if (
    /(?:连改两次|连挂两次|感觉又不运行|提速数字.*?真的假的|假提速|迭代\s*100\s*倍|提升\s*100\s*倍|杠杆上移|attack the premise)/iu.test(
      body
    )
  ) {
    if (hasDirectExecuteOrder) {
      mode = isExplicit ? 'M3' : 'branch';
      state = 'execute';
      branches = ['challenge', 'red-team'];
      reason = '破除假前提与杠杆上移执行态 -> 直击根因、机械验证并独立挑刺闭环';
    } else {
      mode = 'M2';
      state = 'explore';
      branches = ['challenge'];
      reason = '连挂两次/质疑假数字 -> 先炮轰隐含前提并设计最小证伪实验';
    }
  }
  // K. Codebase Audit / Zombie @sunset / Subtract 50%
  else if (
    /(?:代码体检|代码库体检|过期\s*@?sunset|僵尸实验|(?:删|砍)(?:掉)?一半.*?(?:代码|冗余)|清(?:掉|理).*?(?:死代码|历史包袱)|伪软件工厂)/iu.test(
      body
    )
  ) {
    mode = 'branch';
    state = hasDirectExecuteOrder && !hasExploreQuestion ? 'execute' : 'explore';
    branches = ['code-audit'];
    reason = '7 层确定性栈体检 + 过期实验与历史包袱强制减法';
  }
  // L. Invariant Falsification / Statechart / Pre-Ship Verification
  else if (
    /(?:隐式不变量|状态图|\/statechart\b|离开局域网|换(?:台|个)?(?:新)?机器还能稳用|严苛验收|并发漏洞)/iu.test(
      body
    )
  ) {
    mode = 'branch';
    state = hasDirectExecuteOrder && !hasExploreQuestion ? 'execute' : 'explore';
    branches = ['red-team'];
    reason = '状态图隐式不变量证伪 + 五段式真机冷启端到端验收';
  }
  // M. Divide-by-30 Schedule / Backlog Clearing / Fuzzy Wish / Mixed Signal
  else if (
    antiJumpStartTriggered ||
    /(?:工期除以\s*30|三天搞定|一直拖着|积压待办|清空待办|待办全清|我有个(?:想法|构想)|想要在界面一键|这方面我不懂)/iu.test(
      body
    )
  ) {
    mode = 'branch';
    state = 'explore';
    branches = ['align'];
    reason = antiJumpStartTriggered
      ? '检测到「还没想好 + 也可提前做」混合信号 -> 触发防抢跑护栏，先对齐方向再动代码'
      : '口语许愿对齐 / 工期除以 30 拆三篮障碍与待办清仓';
  }

  // N. Named Principle Steering check
  const namedPrincipleRe =
    /(?:Explain the Number|Scale Ambition|Laziness Protocol|Attack the Premise|Subtract Before You Add|Minimize Reader Load|Exhaust the Design Space|Build the Lever|Model the Domain|Boundary Discipline|Make Operations Idempotent|Prove It Works|Fix Root Causes|Guard the Context Window|Never Block on the Human|The Algorithm|7-Layer Determinism|解释数字|懒惰协议|底座思维|先减后加|七层确定性)/iu;
  if (namedPrincipleRe.test(body)) {
    if (mode === 'ignore') {
      mode = 'branch';
      state = hasDirectExecuteOrder && !hasExploreQuestion ? 'execute' : 'explore';
      branches = ['principles'];
      reason = '点名工程原则裁决 -> 按需单读 27 条工程原则速查卡';
    } else if (!branches.includes('principles')) {
      branches = branches.length >= 2 ? [branches[0], 'principles'] : [...branches, 'principles'];
    }
  }

  // O. Explicit /deep-think fallback (explicit invocation MUST NEVER ignore)
  if (mode === 'ignore' && isExplicit) {
    if (antiJumpStartTriggered || hasExploreQuestion || !body) {
      mode = 'branch';
      state = 'explore';
      branches = ['align'];
      reason = '显式调用 /deep-think（探索态）-> 先采访代码库与对齐派大活四件套';
    } else {
      mode = 'M3';
      state = 'execute';
      branches = ['spike', 'red-team'];
      reason = '显式调用 /deep-think（执行态）-> 按 M3 确定性验证与写审分离闭环落地';
    }
  }

  // Formal Invariant 2 enforcement: M1 or mixed uncertainty+permission can NEVER enter execute
  if (mode === 'M1' || antiJumpStartTriggered) {
    state = 'explore';
  }

  // Formal Invariant 1 enforcement: ignore => 0 refs; non-ignore => 1..2 refs
  const readRefs =
    mode === 'ignore'
      ? []
      : branches.slice(0, 2).map((b) => `references/${b}.md`);

  const askOptions =
    state === 'explore' && mode !== 'M1' && !isExplicit ? buildAskOptionsForBranches(branches) : [];

  const root = path.resolve(repoDir);
  let repoSnapshot = null;
  if (mode !== 'ignore' && fs.existsSync(root) && fs.statSync(root).isDirectory()) {
    const seeds = manageSeeds(root, 'list');
    let isGit = false;
    let cur = root;
    for (let depth = 0; depth < 32; depth++) {
      if (fs.existsSync(path.join(cur, '.git'))) {
        isGit = true;
        break;
      }
      const parent = path.dirname(cur);
      if (parent === cur) break;
      cur = parent;
    }
    repoSnapshot = {
      root,
      isGit,
      lockedSeeds: seeds.lockedCount || 0,
      failingSeeds: seeds.failingCount || 0,
    };
  }

  const nextCommands = [];
  if (mode === 'M5') {
    nextCommands.push(`node "${path.join(skillDir, 'scripts', 'dt.mjs')}" zpd status`);
  } else if (mode === 'M4') {
    nextCommands.push(`node "${path.join(skillDir, 'scripts', 'dt.mjs')}" evolve "${skillDir}" ${extra.evolveAction || 'status'}`);
  } else if (state === 'execute') {
    nextCommands.push(`node "${path.join(skillDir, 'scripts', 'dt.mjs')}" gate "${root}"`);
  }

  return {
    ok: true,
    explicit: isExplicit,
    mode,
    state,
    antiJumpStartTriggered,
    branches: branches.slice(0, 2),
    readRefs,
    reason,
    gaOffload,
    askOptions,
    nextCommands,
    repoSnapshot,
    ...extra,
  };
}

export function evaluateRouteBenchmark(cases = [], { skillDir = DEFAULT_SKILL_DIR } = {}) {
  const failures = [];
  let passed = 0;
  for (const item of cases) {
    const actual = runRoute(item.input, { skillDir, explicit: Boolean(item.explicit) });
    const exp = item.expect || {};
    const errs = [];
    if (exp.mode && actual.mode !== exp.mode) {
      errs.push(`mode expected=${exp.mode} actual=${actual.mode}`);
    }
    if (exp.forbidMode && actual.mode === exp.forbidMode) {
      errs.push(`mode forbidden=${exp.forbidMode}`);
    }
    if (exp.state && actual.state !== exp.state) {
      errs.push(`state expected=${exp.state} actual=${actual.state}`);
    }
    if (exp.branches && JSON.stringify(actual.branches) !== JSON.stringify(exp.branches)) {
      errs.push(`branches expected=${JSON.stringify(exp.branches)} actual=${JSON.stringify(actual.branches)}`);
    }
    if (exp.forbidBranches) {
      for (const fb of exp.forbidBranches) {
        if (actual.branches.includes(fb)) errs.push(`forbidden branch present: ${fb}`);
      }
    }
    if (exp.readRefs && JSON.stringify(actual.readRefs) !== JSON.stringify(exp.readRefs)) {
      errs.push(`readRefs expected=${JSON.stringify(exp.readRefs)} actual=${JSON.stringify(actual.readRefs)}`);
    }
    if (exp.mustIncludeRef && !actual.readRefs.includes(exp.mustIncludeRef)) {
      errs.push(`readRefs missing ${exp.mustIncludeRef}: ${JSON.stringify(actual.readRefs)}`);
    }
    if (exp.evolveAction && actual.evolveAction !== exp.evolveAction) {
      errs.push(`evolveAction expected=${exp.evolveAction} actual=${actual.evolveAction}`);
    }
    if (exp.zpdAction && actual.zpdAction !== exp.zpdAction) {
      errs.push(`zpdAction expected=${exp.zpdAction} actual=${actual.zpdAction}`);
    }
    if (exp.zpdFeedback && actual.zpdFeedback !== exp.zpdFeedback) {
      errs.push(`zpdFeedback expected=${exp.zpdFeedback} actual=${actual.zpdFeedback}`);
    }
    if (
      exp.antiJumpStartTriggered !== undefined &&
      actual.antiJumpStartTriggered !== exp.antiJumpStartTriggered
    ) {
      errs.push(`antiJumpStartTriggered expected=${exp.antiJumpStartTriggered} actual=${actual.antiJumpStartTriggered}`);
    }
    if (
      exp.gaOffloadRecommended !== undefined &&
      Boolean(actual.gaOffload?.recommended) !== exp.gaOffloadRecommended
    ) {
      errs.push(`gaOffload.recommended expected=${exp.gaOffloadRecommended} actual=${actual.gaOffload?.recommended}`);
    }
    if (exp.gaProfile && actual.gaOffload?.profile !== exp.gaProfile) {
      errs.push(`gaOffload.profile expected=${exp.gaProfile} actual=${actual.gaOffload?.profile}`);
    }
    // Universal formal invariants check on every case
    if (actual.mode === 'ignore' && actual.readRefs.length !== 0) {
      errs.push(`Inv1 violated: ignore returned ${actual.readRefs.length} refs`);
    }
    if (actual.mode !== 'ignore' && (actual.readRefs.length < 1 || actual.readRefs.length > 2)) {
      errs.push(`Inv1 violated: non-ignore returned ${actual.readRefs.length} refs`);
    }
    if ((actual.mode === 'M1' || actual.antiJumpStartTriggered) && actual.state === 'execute') {
      errs.push('Inv2 violated: M1 or mixed-uncertainty entered execute state');
    }

    if (errs.length === 0) passed += 1;
    else failures.push({ id: item.id, input: item.input, errors: errs });
  }
  return {
    ok: failures.length === 0,
    total: cases.length,
    passed,
    failed: failures.length,
    passRatePct: cases.length ? Number(((passed / cases.length) * 100).toFixed(1)) : 100,
    failures,
  };
}

export function runGate(
  repoDir = process.cwd(),
  {
    testCmd = '',
    checkPrivacy = false,
    freezeUi = false,
    noNewDeps = false,
    strict = false,
    baseRef = 'HEAD',
    headRef = '',
  } = {}
) {
  const root = path.resolve(repoDir);
  if (!fs.existsSync(root) || !fs.statSync(root).isDirectory()) {
    return {
      ok: false,
      root,
      determinismScore: 0,
      blockingReasons: [`Directory does not exist: ${root}`],
      warnings: [],
      seeds: { locked: 0, failing: 0, corrupt: 0 },
      judge: { ok: false, blockCount: 0, warnCount: 0 },
      pulse: { revertRatePct: 0, expiredSunsets: 0 },
      testRun: null,
    };
  }

  const blockingReasons = [];
  const warnings = [];

  // 1. Replay-seed lock invariant (L5)
  const seeds = manageSeeds(root, 'list');
  if (!seeds.ok || (seeds.corruptFiles && seeds.corruptFiles.length > 0)) {
    blockingReasons.push(`Corrupt replay-seed JSON (${(seeds.corruptFiles || []).length})`);
  }
  if ((seeds.failingCount || 0) > 0) {
    blockingReasons.push(`Unlocked failing replay seeds: ${seeds.failingCount}`);
  }

  // 2. Git diff anti-judge-tampering & secret/PII scan (L2/L6)
  let isGit = false;
  try {
    isGit = gitOut(root, ['rev-parse', '--is-inside-work-tree']) === 'true';
  } catch {
    isGit = false;
  }

  /** @type {{ ok: boolean, blockCount: number, warnCount: number, findings: any[] }} */
  let judge = { ok: true, blockCount: 0, warnCount: 0, findings: [] };
  if (isGit) {
    judge = runJudgeCheck(root, { baseRef, headRef, freezeUi, noNewDeps, strict });
    if (!judge.ok) {
      blockingReasons.push(
        `judge-check failed (${judge.blockCount} block, ${judge.warnCount} warn)`
      );
    } else if (judge.warnCount > 0) {
      warnings.push(`judge-check reported ${judge.warnCount} warning(s)`);
    }

    // Secret / PII scan on modified/untracked files even when no remote exists yet
    const pre = runPushPreflight(root, { checkPrivacy });
    const nonRemoteIssues = (pre.issues || []).filter(
      (x) => !x.includes('No git remote configured') && !x.includes('Blocked by judge-check') && !x.includes('replay seed')
    );
    if (nonRemoteIssues.length > 0) {
      blockingReasons.push(...nonRemoteIssues);
    }
  }

  // 3. Skill doctor & drift check if SKILL.md is present (L2)
  let doctor = null;
  if (fs.existsSync(path.join(root, 'SKILL.md'))) {
    doctor = fs.existsSync(path.join(root, 'references', 'cruise.md'))
      ? runDoctor(root, { checkPrivacy })
      : { ok: true, issues: [] };
    if (!doctor.ok) {
      for (const iss of doctor.issues) {
        if (!blockingReasons.includes(iss)) blockingReasons.push(iss);
      }
    }
  }

  // 4. Pulse revert-rate & expired @sunset zombie check (L5)
  const pulse = runPulse(root, { days: 30 });
  if (pulse.expiredSunsets.length > 0) {
    const msg = `Expired @sunset experiments (${pulse.expiredSunsets.length}): ${pulse.expiredSunsets
      .slice(0, 3)
      .map((e) => `${e.file}:${e.line}`)
      .join(', ')}`;
    if (strict) blockingReasons.push(msg);
    else warnings.push(msg);
  }
  if (pulse.slopAlert) {
    warnings.push(`High 30-day revert rate (${pulse.revertRatePct}% >= 10%)`);
  }

  // 5. 7-Layer Harness audit snapshot
  const harness = runHarnessAudit(root);

  // 6. Optional live test command execution + vacuous 0-test guard (L3)
  let testRun = null;
  if (String(testCmd || '').trim()) {
    const started = Date.now();
    const shellBin = process.platform === 'win32' ? 'cmd.exe' : '/bin/sh';
    const shellArgs = process.platform === 'win32' ? ['/d', '/s', '/c', testCmd] : ['-c', testCmd];
    const proc = spawnSync(shellBin, shellArgs, {
      cwd: root,
      encoding: 'utf8',
      timeout: 120000,
      maxBuffer: 10 * 1024 * 1024,
    });
    const durationMs = Date.now() - started;
    const combinedOut = `${proc.stdout || ''}\n${proc.stderr || ''}`.trim();
    const vacuousZeroRe = /(?:ℹ\s*tests\s+0\b|\b0\s+passing\b|\bran\s+0\s+tests\b|no tests found)/i;
    const isVacuous = proc.status === 0 && vacuousZeroRe.test(combinedOut);
    const passed = proc.status === 0 && !proc.error && !isVacuous;
    testRun = {
      command: testCmd,
      passed,
      exitCode: proc.status,
      durationMs,
      vacuousZeroDetected: isVacuous,
      outputTail: combinedOut.split(/\r?\n/).slice(-18).join('\n'),
    };
    if (!passed) {
      blockingReasons.push(
        isVacuous
          ? `Vacuously true test run detected (0 real tests executed): ${testCmd}`
          : `Test command failed (exit=${proc.status ?? 'timeout'}): ${testCmd}`
      );
    }
  }

  return {
    ok: blockingReasons.length === 0,
    root,
    determinismScore: harness.determinismScore ?? 0,
    blockingReasons,
    warnings,
    seeds: {
      locked: seeds.lockedCount || 0,
      failing: seeds.failingCount || 0,
      corrupt: (seeds.corruptFiles || []).length,
    },
    judge: {
      ok: judge.ok,
      blockCount: judge.blockCount,
      warnCount: judge.warnCount,
    },
    pulse: {
      revertRatePct: pulse.revertRatePct,
      expiredSunsets: pulse.expiredSunsets.length,
    },
    testRun,
  };
}

export function compileBlindPack(
  repoDir = process.cwd(),
  {
    spec = '',
    testCmd = '',
    baseRef = 'HEAD',
    headRef = '',
    maxDiffChars = 12000,
    outPath = '',
    checkPrivacy = false,
    freezeUi = false,
    noNewDeps = false,
    strict = false,
  } = {}
) {
  const root = path.resolve(repoDir);
  const cleanSpec = String(spec || '').trim();
  const blindFail = (issues) => ({
    ok: false,
    root,
    changedFiles: /** @type {string[]} */ ([]),
    diffTruncated: false,
    gateOk: false,
    savedTo: /** @type {string | null} */ (null),
    markdown: '',
    issues,
  });
  if (!cleanSpec) {
    return blindFail(['--spec="<original goal & acceptance contract>" is required for blind-pack']);
  }
  if (!fs.existsSync(root) || !fs.statSync(root).isDirectory()) {
    return blindFail([`Directory does not exist: ${root}`]);
  }

  let isGit = false;
  try {
    isGit = gitOut(root, ['rev-parse', '--is-inside-work-tree']) === 'true';
  } catch {
    isGit = false;
  }

  /** @type {string[]} */
  let changedFiles = [];
  let diffSnippet = '';
  if (isGit) {
    const porcelainEntries = headRef ? [] : listPorcelainEntriesZ(root);
    const statusFiles = porcelainEntries.map((e) => e.file);
    const untrackedFiles = porcelainEntries.filter((e) => e.code === '??').map((e) => e.file);

    let rangeFiles = [];
    try {
      const nameArgs = ['-c', 'core.quotePath=false', 'diff', '--name-only', baseRef];
      if (headRef) nameArgs.push(headRef);
      const out = gitOut(root, nameArgs);
      if (out) rangeFiles = out.split(/\r?\n/).filter(Boolean);
    } catch {
      rangeFiles = [];
    }
    changedFiles = [...new Set([...rangeFiles, ...statusFiles])];

    try {
      const diffArgs = ['-C', root, '-c', 'core.quotePath=false', 'diff', '--no-color', baseRef];
      if (headRef) diffArgs.push(headRef);
      diffSnippet = execFileSync('git', diffArgs, {
        encoding: 'utf8',
        stdio: ['ignore', 'pipe', 'pipe'],
        maxBuffer: 10 * 1024 * 1024,
      });
    } catch {
      diffSnippet = '';
    }

    // Synthesize unified diff blocks for untracked new files so blind reviewers see 100% of new code
    if (!headRef && untrackedFiles.length > 0) {
      const extraBlocks = [];
      for (const rel of untrackedFiles) {
        const full = path.join(root, rel);
        if (!fs.existsSync(full) || !fs.statSync(full).isFile()) continue;
        const sz = fs.statSync(full).size;
        if (sz > 256 * 1024) {
          extraBlocks.push(
            `diff --git a/${rel} b/${rel}\nnew file (untracked, ${sz} bytes omitted)\n`
          );
          continue;
        }
        const rawBuf = fs.readFileSync(full);
        if (rawBuf.includes(0)) {
          extraBlocks.push(`diff --git a/${rel} b/${rel}\nBinary untracked file (${sz} bytes)\n`);
          continue;
        }
        const lines = rawBuf.toString('utf8').split(/\r?\n/);
        const plusLines = lines.map((l) => `+${l}`).join('\n');
        extraBlocks.push(
          `diff --git a/${rel} b/${rel}\nnew file mode 100644\n--- /dev/null\n+++ b/${rel}\n@@ -0,0 +1,${lines.length} @@\n${plusLines}`
        );
      }
      if (extraBlocks.length > 0) {
        diffSnippet = [diffSnippet.trimEnd(), ...extraBlocks].filter(Boolean).join('\n\n') + '\n';
      }
    }
  }

  const redactSecretRe = new RegExp(
    [
      '-----BEGIN ' + '(?:RSA |EC |OPENSSH )?PRIVATE KEY-----[\\s\\S]*?-----END ' + '(?:RSA |EC |OPENSSH )?PRIVATE KEY-----',
      '-----BEGIN ' + '(?:RSA |EC |OPENSSH )?PRIVATE KEY-----',
      'ghp' + '_[A-Za-z0-9]{20,}',
      'github_pat' + '_[A-Za-z0-9_]{20,}',
      'sk-(?:proj-)?[A-Za-z0-9_-]{20,}',
      'AKIA' + '[0-9A-Z]{16}',
    ].join('|'),
    'g'
  );
  let sanitizedDiff = diffSnippet.replace(redactSecretRe, '[REDACTED_SECRET]');
  if (checkPrivacy) {
    sanitizedDiff = sanitizedDiff.replace(buildPiiRegex('g'), '[REDACTED_PII]');
  }
  const truncated = sanitizedDiff.length > maxDiffChars;
  const boundedDiff = truncated
    ? `${sanitizedDiff.slice(0, maxDiffChars)}\n... [truncated ${sanitizedDiff.length - maxDiffChars} chars]`
    : sanitizedDiff;

  const gateSnap = runGate(root, {
    testCmd,
    checkPrivacy,
    freezeUi,
    noNewDeps,
    strict,
    baseRef,
    headRef,
  });

  const markdown = [
    '# Zero-Defense Blind Verification Packet (只读独立挑刺盲验包)',
    '',
    '> 角色指令：你是只读独立终审员（严禁递归调用 `swarm` 或修改业务文件）。不要采信任何作者口头解释，只依据下方事前规格、真实代码变更与验收命令自行核查：假设方案里藏着 1 个会让结论翻车或上线出错的硬伤，只报有具体文件路径、行号或触发路径的真问题；若无实锤硬伤，直接输出「未发现实锤阻断」。',
    '',
    '## 1. 事前目标与完成规格 (Spec)',
    cleanSpec,
    '',
    `## 2. 变更文件清单 (${changedFiles.length})`,
    changedFiles.length ? changedFiles.map((f) => `- \`${f}\``).join('\n') : '- (working tree clean against baseRef)',
    '',
    '## 3. 机械门禁回执 (0-Token Gate Receipt)',
    `- Gate Status: \`${gateSnap.ok ? 'PASS' : 'BLOCK'}\` | Determinism Score: \`${gateSnap.determinismScore}/100\``,
    `- Replay Seeds: \`${gateSnap.seeds.locked} locked / ${gateSnap.seeds.failing} failing\``,
    `- Judge-Check: \`${gateSnap.judge.blockCount} block / ${gateSnap.judge.warnCount} warn\``,
    gateSnap.blockingReasons.length ? `- Blocking Reasons: ${gateSnap.blockingReasons.join('; ')}` : '- Blocking Reasons: none',
    '',
    '## 4. 独立复验命令 (Verification Command)',
    `\`${testCmd || `node "${path.join(DEFAULT_SKILL_DIR, 'scripts', 'dt.mjs')}" gate "${root}"`}\``,
    '',
    '## 5. 代码统一差异快照 (Sanitized Unified Diff)',
    '```diff',
    boundedDiff || '(no tracked diff against baseRef)',
    '```',
    '',
  ].join('\n');

  let savedTo = null;
  if (outPath) {
    savedTo = path.resolve(outPath);
    fs.mkdirSync(path.dirname(savedTo), { recursive: true });
    fs.writeFileSync(savedTo, markdown, 'utf8');
  }

  return {
    ok: true,
    root,
    changedFiles,
    diffTruncated: truncated,
    gateOk: gateSnap.ok,
    savedTo,
    markdown,
    issues: [],
  };
}

export function parseCliArgv(rawArgs = []) {
  const boolFlags = new Set([
    '--public',
    '--dry-run',
    '--benchmark',
    '--explicit',
    '--summary',
    '--freeze-ui',
    '--no-new-deps',
    '--strict',
    '--markdown',
    '--scheduled',
  ]);
  const valueFlags = new Set([
    '--days',
    '--repo',
    '--kind',
    '--mech',
    '--label',
    '--base',
    '--head',
    '--test',
    '--spec',
    '--out',
  ]);
  const flags = new Set();
  /** @type {Record<string, string>} */
  const opts = {};
  const pos = [];
  const errors = [];

  for (let i = 0; i < rawArgs.length; i++) {
    const token = rawArgs[i];
    if (!token.startsWith('--')) {
      pos.push(token);
      continue;
    }
    const eqIdx = token.indexOf('=');
    if (eqIdx !== -1) {
      const key = token.slice(0, eqIdx);
      const val = token.slice(eqIdx + 1);
      if (valueFlags.has(key)) {
        opts[key.slice(2)] = val;
        flags.add(token);
      } else if (boolFlags.has(key)) {
        if (val !== 'false' && val !== '0') flags.add(key);
      } else {
        errors.push(`Unknown CLI option: ${key}`);
      }
      continue;
    }
    if (boolFlags.has(token)) {
      flags.add(token);
      continue;
    }
    if (valueFlags.has(token)) {
      const next = rawArgs[i + 1];
      if (next === undefined || next.startsWith('--')) {
        errors.push(`Missing value for CLI option: ${token}`);
      } else {
        opts[token.slice(2)] = next;
        flags.add(`${token}=${next}`);
        i += 1;
      }
      continue;
    }
    errors.push(`Unknown CLI option: ${token}`);
  }
  return { ok: errors.length === 0, flags, opts, pos, errors };
}

if (process.argv[1] && import.meta.url === pathToFileURL(fs.realpathSync(process.argv[1])).href) {
  const parsedCli = parseCliArgv(process.argv.slice(2));
  if (!parsedCli.ok) {
    console.error(JSON.stringify({ ok: false, errors: parsedCli.errors }, null, 2));
    process.exit(2);
  }
  const { flags, opts, pos } = parsedCli;
  const [cmd = 'doctor', arg1, arg2, arg3, arg4, arg5] = pos;
  const checkPrivacy = flags.has('--public');
  const dryRun = flags.has('--dry-run');

  if (cmd === 'route') {
    const benchFlag = flags.has('--benchmark');
    if (benchFlag) {
      const goldenFile = arg1
        ? path.resolve(arg1)
        : path.join(DEFAULT_SKILL_DIR, 'benchmarks', 'route-golden.json');
      const cases = JSON.parse(fs.readFileSync(goldenFile, 'utf8'));
      const res = evaluateRouteBenchmark(cases, { skillDir: DEFAULT_SKILL_DIR });
      console.log(JSON.stringify(res, null, 2));
      process.exit(res.ok ? 0 : 1);
    }
    const utterance = pos.slice(1).join(' ');
    const res = runRoute(utterance, {
      repoDir: opts.repo || process.cwd(),
      skillDir: DEFAULT_SKILL_DIR,
      explicit: flags.has('--explicit'),
    });
    console.log(JSON.stringify(res, null, 2));
  } else if (cmd === 'doctor') {
    const target = arg1 ? path.resolve(arg1) : DEFAULT_SKILL_DIR;
    const res = runDoctor(target, { checkPrivacy });
    console.log(JSON.stringify(res, null, 2));
    process.exit(res.ok ? 0 : 1);
  } else if (cmd === 'no-prose') {
    const res = runNoProseInventory(arg1 || process.cwd());
    console.log(`# /no-prose Inventory: ${res.root}`);
    console.log(`Files: ${res.totalFiles} | Total Bytes: ${res.totalBytes} (~${Math.ceil(res.totalBytes / 3.6)} tokens)`);
    console.log(`Existing Mechanical Enforcers: ${res.enforcers.join(', ') || 'NONE (high priority to add)'}\n`);
    for (const r of res.rows.slice(0, 25)) {
      console.log(`  ${String(r.bytes).padStart(7)} B | ${String(r.lines).padStart(4)} L | ${r.file}`);
    }
  } else if (cmd === 'cruise-init') {
    if (!arg1) {
      console.error('Usage: dt.mjs cruise-init <path/to/decision-log.tsv> [goal]');
      process.exit(2);
    }
    const created = initCruiseLog(arg1, arg2 || 'autonomous-run');
    console.log(`✓ Cruise decision log ready: ${created}`);
  } else if (cmd === 'ecosystem') {
    const eco = inspectEcosystem(arg1);
    if (!eco.found) {
      console.log('No local Deck registry detected; proceeding in standalone project mode.');
    } else {
      console.log(`# Local Ecosystem Capabilities (${eco.count} registered):`);
      for (const a of eco.apps) {
        console.log(`  [${a.category}] ${a.name} (${a.port ? ':' + a.port : a.kind}) -> id=${a.id}`);
      }
    }
  } else if (cmd === 'push-check') {
    const res = runPushPreflight(arg1 || process.cwd(), { checkPrivacy });
    console.log(JSON.stringify(res, null, 2));
    process.exit(res.ok ? 0 : 1);
  } else if (cmd === 'ship') {
    if (!arg1 || !arg2) {
      console.error('Usage: dt.mjs ship <repo-dir> "<commit-message>" [--public] [--dry-run]');
      process.exit(2);
    }
    const res = runShip(arg1, arg2, { checkPrivacy, dryRun });
    console.log(JSON.stringify(res, null, 2));
    process.exit(res.ok ? 0 : 1);
  } else if (cmd === 'pulse') {
    const days = opts.days ? Number(opts.days) || 30 : 30;
    const res = runPulse(arg1 || process.cwd(), { days });
    console.log(JSON.stringify(res, null, 2));
  } else if (cmd === 'impossible') {
    const impSubs = new Set(['list', 'add', 'resolve']);
    let target = process.cwd();
    let sub = 'list';
    let tArg = arg3;
    let cArg = arg4;
    let pArg = arg5;
    if (!arg1) {
      sub = 'list';
    } else if (impSubs.has(arg1)) {
      sub = arg1;
      tArg = arg2;
      cArg = arg3;
      pArg = arg4;
    } else if (!arg2 || impSubs.has(arg2)) {
      target = arg1;
      sub = arg2 || 'list';
    } else {
      console.error('Usage: dt.mjs impossible [repo] <list|add|resolve> [task] [failedCheck] [prompt]');
      process.exit(2);
    }
    const res = manageImpossible(target, sub, {
      task: tArg,
      failedCheck: cArg,
      prompt: pArg,
      query: tArg,
    });
    console.log(JSON.stringify(res, null, 2));
    process.exit(res.ok ? 0 : 1);
  } else if (cmd === 'evolve') {
    const evoSubs = new Set(['check', 'log', 'status', 'eval', 'snapshot', 'rollback']);
    let target = DEFAULT_SKILL_DIR;
    let sub = 'status';
    let cArg = arg3;
    let eArg = arg4;
    if (!arg1) {
      sub = 'status';
    } else if (evoSubs.has(arg1)) {
      sub = arg1;
      cArg = arg2;
      eArg = arg3;
    } else if (!arg2 || evoSubs.has(arg2)) {
      target = arg1;
      sub = arg2 || 'status';
    } else {
      console.error(
        'Usage: dt.mjs evolve [dir] <check|log|status|eval|snapshot|rollback> [rule/summary/label] [evidence] [--kind=add|correct|prune] [--mech=...] [--test=...]'
      );
      process.exit(2);
    }
    const res = runEvolve(target, sub, {
      candidate: cArg,
      summary: cArg,
      evidence: eArg,
      label: opts.label !== undefined ? opts.label : cArg || '',
      kind: opts.kind || 'add',
      mechanism: opts.mech || 'test',
      testCmd: opts.test || '',
    });
    console.log(JSON.stringify(res, null, 2));
    process.exit(res.ok ? 0 : 1);
  } else if (cmd === 'worktree') {
    const wtSubs = new Set(['create', 'list', 'remove']);
    let target = process.cwd();
    let sub = 'list';
    let slugArg = arg3;
    if (!arg1) {
      sub = 'list';
    } else if (wtSubs.has(arg1)) {
      sub = arg1;
      slugArg = arg2;
    } else if (!arg2 || wtSubs.has(arg2)) {
      target = arg1;
      sub = arg2 || 'list';
    } else {
      console.error('Usage: dt.mjs worktree [repo] <create|list|remove> [slug]');
      process.exit(2);
    }
    const res = manageWorktree(target, sub, { slug: slugArg });
    console.log(JSON.stringify(res, null, 2));
    process.exit(res.ok ? 0 : 1);
  } else if (cmd === 'harness') {
    const res = runHarnessAudit(arg1 || process.cwd());
    console.log(JSON.stringify(res, null, 2));
    process.exit(res.ok ? 0 : 1);
  } else if (cmd === 'seed') {
    const seedSubs = new Set(['list', 'add', 'lock']);
    let target = process.cwd();
    let sub = 'list';
    let a1 = arg3;
    let a2 = arg4;
    let a3 = arg5;
    if (!arg1) {
      sub = 'list';
    } else if (seedSubs.has(arg1)) {
      sub = arg1;
      a1 = arg2;
      a2 = arg3;
      a3 = arg4;
    } else if ((!arg2 && fs.existsSync(arg1) && fs.statSync(arg1).isDirectory()) || seedSubs.has(arg2)) {
      target = arg1;
      sub = arg2 || 'list';
    } else {
      console.error('Usage: dt.mjs seed [repo] <list|add|lock> [name] [invariant|testRef] [payload]');
      process.exit(2);
    }
    const res = manageSeeds(target, sub, {
      name: a1,
      invariant: a2,
      testRef: a2,
      payload: a3,
    });
    console.log(JSON.stringify(res, null, 2));
    process.exit(res.ok ? 0 : 1);
  } else if (cmd === 'fleet') {
    const days = opts.days ? Number(opts.days) || 30 : 30;
    const res = runFleetHarness(arg1, { days });
    if (flags.has('--summary') && res.ok) {
      console.log(
        `# Fleet 7-Layer Harness (${res.auditedCount} projects | avg=${res.avgScore} | urgent=${res.urgentCount} | seeds=${res.totalLockedSeeds} locked / ${res.totalFailingSeeds} failing)`
      );
      for (const p of res.projects) {
        const lStr = ['L1', 'L2', 'L3', 'L5', 'L6'].map((k) => (p.layers[k] ? k : '--')).join(' ');
        const alerts = [
          p.seeds.failing > 0 ? `FAIL_SEEDS:${p.seeds.failing}` : '',
          p.metaFactorySlopAlert ? 'META_SLOP' : '',
          p.revertSlopAlert ? `REVERT:${p.revertRatePct}%` : '',
        ]
          .filter(Boolean)
          .join(',');
        console.log(
          `[${p.priorityTier}] ${String(p.determinismScore).padStart(3)}/100 | ${lStr} | seeds:${p.seeds.locked}L/${p.seeds.failing}F | ${p.name}${alerts ? ` [${alerts}]` : ''} -> ${p.topGap}`
        );
      }
    } else {
      console.log(JSON.stringify(res, null, 2));
    }
    process.exit(res.ok ? 0 : 1);
  } else if (cmd === 'judge-check') {
    const res = runJudgeCheck(arg1 || process.cwd(), {
      baseRef: opts.base || 'HEAD',
      headRef: opts.head || '',
      freezeUi: flags.has('--freeze-ui'),
      noNewDeps: flags.has('--no-new-deps'),
      strict: flags.has('--strict'),
    });
    console.log(JSON.stringify(res, null, 2));
    process.exit(res.ok ? 0 : 1);
  } else if (cmd === 'install-hook') {
    const res = installPrePushHook(arg1 || process.cwd());
    console.log(JSON.stringify(res, null, 2));
    process.exit(res.ok ? 0 : 1);
  } else if (cmd === 'zpd') {
    const zpdSubs = new Set(['init', 'status', 'log', 'rate']);
    let ledger = path.join(DEFAULT_SKILL_DIR, 'ZPD-LEDGER.tsv');
    let sub = 'status';
    let a1 = '';
    let a2 = '';
    let a3 = '';
    let a4 = '';
    if (zpdSubs.has(arg1)) {
      sub = arg1;
      a1 = arg2 || '';
      a2 = arg3 || '';
      a3 = arg4 || '';
      a4 = arg5 || '';
    } else if (arg1) {
      ledger = arg1;
      sub = arg2 || 'status';
      a1 = arg3 || '';
      a2 = arg4 || '';
      a3 = arg5 || '';
      a4 = pos[6] || '';
    }
    const res =
      sub === 'rate'
        ? manageZpd(ledger, sub, { feedback: a1, takeaway: a2 })
        : manageZpd(ledger, sub, {
            topic: a1,
            domain: a2,
            difficulty: a3,
            summary: a4,
            scheduled: flags.has('--scheduled'),
          });
    console.log(JSON.stringify(res, null, 2));
    process.exit(res.ok ? 0 : 1);
  } else if (cmd === 'gate') {
    const res = runGate(arg1 || process.cwd(), {
      testCmd: opts.test || '',
      checkPrivacy,
      freezeUi: flags.has('--freeze-ui'),
      noNewDeps: flags.has('--no-new-deps'),
      strict: flags.has('--strict'),
      baseRef: opts.base || 'HEAD',
      headRef: opts.head || '',
    });
    console.log(JSON.stringify(res, null, 2));
    process.exit(res.ok ? 0 : 1);
  } else if (cmd === 'blind-pack') {
    const res = compileBlindPack(arg1 || process.cwd(), {
      spec: opts.spec !== undefined ? opts.spec : arg2 || '',
      testCmd: opts.test || '',
      baseRef: opts.base || 'HEAD',
      headRef: opts.head || '',
      outPath: opts.out || '',
      checkPrivacy,
      freezeUi: flags.has('--freeze-ui'),
      noNewDeps: flags.has('--no-new-deps'),
      strict: flags.has('--strict'),
    });
    if (flags.has('--markdown') && res.ok) {
      console.log(res.markdown);
    } else {
      console.log(JSON.stringify(res, null, 2));
    }
    process.exit(res.ok ? 0 : 1);
  } else {
    console.error(`Unknown subcommand: ${cmd}. Use: ${CLI_SUBCOMMANDS.join(' | ')}`);
    process.exit(2);
  }
}
