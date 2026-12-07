#!/usr/bin/env node
/**
 * dt.mjs — Deterministic executable companion for /deep-think
 * Replaces fragile prose reminders with 0-token mechanical checks:
 *   1. doctor [skill-dir]          Verify SKILL.md budget, links, branch completeness & PII safety
 *   2. no-prose [repo-dir]         Inventory agent-facing prose bytes & existing mechanical enforcers
 *   3. cruise-init <tsv> [goal]    Initialize canonical TSV decision trail (/show-me-your-work)
 *   4. ecosystem [registry-json]   Print compact local app/port capabilities for flywheel reuse
 *   5. push-check [repo] [--public] Mechanical secret/PII/doctor preflight before auto-pushing
 *   6. ship <repo> <msg> [--public] Zero-prompt commit + normal git push after passing preflight
 *   7. pulse [repo] [--days=30]     Revert-rate slop detector + @sunset Kill-Date zombie scanner
 *   8. impossible [repo] [action]   Manage IMPOSSIBLE.md capability-boundary calibration ledger
 */
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DEFAULT_SKILL_DIR = path.resolve(__dirname, '..');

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
];

function walkFiles(dir, predicate, out = [], depth = 0) {
  if (depth > 5 || !fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (
      entry.name === '.git' ||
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

export function runDoctor(skillDir = DEFAULT_SKILL_DIR, { checkPrivacy = false } = {}) {
  const issues = [];
  const skillPath = path.join(skillDir, 'SKILL.md');
  if (!fs.existsSync(skillPath)) {
    return { ok: false, issues: [`Missing SKILL.md in ${skillDir}`] };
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
      const piiRe = new RegExp(['/' + 'Users/[A-Za-z0-9_-]+', '192' + '\\.168\\.\\d+\\.\\d+'].join('|'), 'g');
      const hit = content.match(piiRe);
      if (hit) {
        issues.push(`Privacy leak in ${path.relative(skillDir, file)}: ${hit[0]}`);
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
  const testFiles = walkFiles(root, (_, name) => /\.(test|spec)\.(mjs|cjs|js|ts|tsx|py)$/.test(name));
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
  const candidates = [
    customPath,
    process.env.DECK_REGISTRY_PATH,
    '/Volumes/work/antigravity/apps/data/registry.json',
  ].filter(Boolean);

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

  const statusRaw = execFileSync('git', ['-C', root, 'status', '--porcelain', '-uall'], {
    encoding: 'utf8',
  });
  const changedFiles = [];
  for (const line of statusRaw.split(/\r?\n/)) {
    if (!line.trim()) continue;
    const code = line.slice(0, 2);
    let rel = line.slice(3).trim();
    if (rel.includes(' -> ')) rel = rel.split(' -> ').pop().trim();
    if (rel.startsWith('"') && rel.endsWith('"')) rel = rel.slice(1, -1);
    changedFiles.push({ code, file: rel });
  }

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
  const piiRe = new RegExp(['/' + 'Users/[A-Za-z0-9_-]+', '192' + '\\.168\\.\\d+\\.\\d+'].join('|'));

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

export function runPulse(repoDir = process.cwd(), { days = 30, nowIso } = {}) {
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
  { task = '', failedCheck = '', prompt = '', query = '', nowIso } = {}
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

if (process.argv[1] && import.meta.url === pathToFileURL(fs.realpathSync(process.argv[1])).href) {
  const flags = new Set(process.argv.slice(3).filter((a) => a.startsWith('--')));
  const daysFlag = process.argv.slice(3).find((a) => a.startsWith('--days='));
  const pos = process.argv.slice(2).filter((a) => !a.startsWith('--'));
  const [cmd = 'doctor', arg1, arg2, arg3, arg4, arg5] = pos;
  const checkPrivacy = flags.has('--public');
  const dryRun = flags.has('--dry-run');

  if (cmd === 'doctor') {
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
    const days = daysFlag ? Number(daysFlag.split('=')[1]) || 30 : 30;
    const res = runPulse(arg1 || process.cwd(), { days });
    console.log(JSON.stringify(res, null, 2));
  } else if (cmd === 'impossible') {
    const sub = ['list', 'add', 'resolve'].includes(arg2) ? arg2 : 'list';
    const target = arg1 || process.cwd();
    const res = manageImpossible(target, sub, {
      task: arg3,
      failedCheck: arg4,
      prompt: arg5,
      query: arg3,
    });
    console.log(JSON.stringify(res, null, 2));
    process.exit(res.ok ? 0 : 1);
  } else {
    console.error(
      `Unknown subcommand: ${cmd}. Use: doctor | no-prose | cruise-init | ecosystem | push-check | ship | pulse | impossible`
    );
    process.exit(2);
  }
}
