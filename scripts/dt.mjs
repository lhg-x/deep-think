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
 *   9. evolve [dir] <action> [...]  M4 Infinite RSI gate: 3-question anti-noise check & hardening ledger
 *  10. worktree [repo] <action>     M3 isolated git worktree sandbox (create / list / remove)
 *  11. harness [repo]               7-layer determinism ladder audit + anti-meta-factory slop alert
 *  12. seed [repo] <action> [...]   Deterministic crash replay-seed corpus (list / add / lock)
 *  13. fleet [registry-json]        Batch 7-layer harness + seed audit across all registered local projects
 *  14. judge-check [repo] [flags]   Anti-judge-tampering diff guard (--base=<ref> --head=<ref> --freeze-ui --no-new-deps --strict)
 *  15. install-hook [repo]          Install idempotent local git pre-push hook running judge-check
 *  16. zpd <ledger> <action> [...]  M5 Vygotsky ZPD daily learning ledger (init/status/log/rate)
 */
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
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
  'zpd.md',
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
      const hit = content.match(buildPiiRegex('g'));
      if (hit) {
        issues.push(`Privacy leak in ${path.relative(skillDir, file)}: ${hit[0]}`);
      }
    }
  }

  if (checkPrivacy) {
    const codeFiles = walkFiles(skillDir, (_, name) =>
      /\.(mjs|cjs|js|ts|json|sh|ya?ml)$/i.test(name)
    );
    for (const file of codeFiles) {
      const hit = fs.readFileSync(file, 'utf8').match(buildPiiRegex('g'));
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

export function runEvolve(
  targetDir = DEFAULT_SKILL_DIR,
  action = 'status',
  { candidate = '', kind = 'add', mechanism = 'test', summary = '', evidence = '' } = {}
) {
  const root = path.resolve(targetDir);
  const ledgerPath = path.join(root, 'EVOLUTION.tsv');
  const validMechs = new Set(['architecture', 'type', 'lint', 'test', 'script', 'prose']);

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
    return { ok: true, action: 'create', root, worktreePath: fs.realpathSync(wtPath), branch };
  }

  if (action === 'remove') {
    if (!slug) return { ok: false, issues: ['Slug is required for worktree remove'] };
    if (fs.existsSync(wtPath)) {
      const realTarget = fs.realpathSync(wtPath);
      if (realTarget === root) {
        return { ok: false, issues: ['Refusing to remove main repository working tree'] };
      }
      gitOut(root, ['worktree', 'remove', '--force', realTarget]);
    }
    try {
      gitOut(root, ['branch', '-D', branch]);
    } catch {
      // branch may already be merged or deleted
    }
    return { ok: true, action: 'remove', removedPath: wtPath, branch };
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
    root,
    dtWorktrees: worktrees.filter((w) => (w.branch || '').includes('refs/heads/dt/')),
    totalWorktrees: worktrees.length,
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
  const tsPath = path.join(root, 'tsconfig.json');
  if (fs.existsSync(tsPath)) {
    const tsRaw = fs.readFileSync(tsPath, 'utf8');
    l1Hits.push(/"strict"\s*:\s*true/.test(tsRaw) ? 'tsconfig(strict)' : 'tsconfig');
  }
  for (const m of ['Cargo.toml', 'go.mod', 'mypy.ini', 'pyrightconfig.json']) {
    if (fs.existsSync(path.join(root, m))) l1Hits.push(m);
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
  if (pkg?.scripts && Object.keys(pkg.scripts).some((k) => /lint|typecheck|check|format/i.test(k))) {
    l2Hits.push('pkg-static-scripts');
  }
  const wfDir = path.join(root, '.github', 'workflows');
  if (fs.existsSync(wfDir)) {
    const wfs = fs.readdirSync(wfDir).filter((f) => /\.ya?ml$/i.test(f));
    for (const wf of wfs) {
      try {
        const raw = fs.readFileSync(path.join(wfDir, wf), 'utf8');
        if (/--check|eslint|biome|ruff|clippy|mypy|tsc\b|doctor\b/i.test(raw)) {
          l2Hits.push(`ci-static(${wf})`);
          break;
        }
      } catch {
        // ignore unreadable workflow
      }
    }
  }

  // L3: Testing gradient (integration/e2e/property/fuzz/mutation)
  const testFiles = walkFiles(root, (_, n) => /\.(test|spec)\.(mjs|cjs|js|ts|tsx|py|go|rs)$/.test(n));
  let hasPropertyOrFuzz = false;
  let hasE2eOrIntegration = false;
  for (const tf of testFiles.slice(0, 60)) {
    const rel = path.relative(root, tf).toLowerCase();
    if (rel.includes('e2e') || rel.includes('integration')) hasE2eOrIntegration = true;
    try {
      const src = fs.readFileSync(tf, 'utf8');
      if (
        /from\s+['"]fast-check['"]|require\(['"]fast-check['"]\)|fc\.assert|import\s+hypothesis|proptest!|quickcheck!|@given\(/i.test(
          src
        )
      ) {
        hasPropertyOrFuzz = true;
      }
      if (/playwright|cypress|supertest|spawnSync|execFileSync/i.test(src)) {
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
  const root = path.resolve(repoDir);
  if (!fs.existsSync(root) || !fs.statSync(root).isDirectory()) {
    return { ok: false, issues: [`Directory does not exist: ${root}`] };
  }
  const realRoot = fs.realpathSync(root);
  const seedDir = path.join(realRoot, '.deep-think', 'replay-seeds');

  if (action === 'add') {
    const cleanName = String(name || '').trim();
    const cleanInv = String(invariant || '').trim();
    if (!cleanName || !cleanInv) {
      return {
        ok: false,
        issues: ['Both seed name and violated invariant are required for seed add'],
      };
    }
    const id = makeSafeSlug(cleanName, 'seed');
    fs.mkdirSync(seedDir, { recursive: true });
    const filePath = path.join(seedDir, `${id}.json`);
    if (fs.existsSync(filePath)) {
      const existing = readJsonObjectSafe(filePath);
      if (existing.ok && existing.data.status === 'locked') {
        return {
          ok: false,
          issues: [
            `Refusing to overwrite locked replay seed "${id}" (locked by ${existing.data.lockedTest})`,
          ],
        };
      }
      if (existing.ok && existing.data.name && existing.data.name !== cleanName) {
        return {
          ok: false,
          issues: [`Seed id collision on "${id}" with existing seed "${existing.data.name}"`],
        };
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
    return { ok: true, action: 'add', file: filePath, seed: record };
  }

  if (action === 'lock') {
    const cleanTarget = String(name || '').trim();
    const cleanTest = String(testRef || invariant || '').trim();
    if (!cleanTarget || !cleanTest) {
      return {
        ok: false,
        issues: ['Both seed id/name and a permanent test file path are required for seed lock'],
      };
    }
    const testFilePart = cleanTest.split(/[#:\s]/)[0];
    const resolvedTestFile = path.resolve(realRoot, testFilePart);
    if (!testFilePart || !fs.existsSync(resolvedTestFile)) {
      return {
        ok: false,
        issues: [
          `Referenced permanent test file does not exist: ${testFilePart} — write the real regression/property test before locking this seed`,
        ],
      };
    }
    const realTestFile = fs.realpathSync(resolvedTestFile);
    const relTestPath = path.relative(realRoot, realTestFile);
    if (
      !relTestPath ||
      relTestPath.startsWith('..') ||
      path.isAbsolute(relTestPath) ||
      !fs.statSync(realTestFile).isFile()
    ) {
      return {
        ok: false,
        issues: [
          `Permanent test reference must be a real file inside the repository (rejected: ${testFilePart})`,
        ],
      };
    }
    if (!fs.existsSync(seedDir)) {
      return { ok: false, issues: [`No replay-seeds directory in ${realRoot}`] };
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
      return { ok: false, issues: [`Replay seed not found: ${cleanTarget}`] };
    }
    const parsedTarget = readJsonObjectSafe(filePath);
    if (!parsedTarget.ok) {
      return {
        ok: false,
        issues: [`Corrupt replay seed JSON at ${path.basename(filePath)}: ${parsedTarget.error}`],
      };
    }
    const record = parsedTarget.data;
    record.status = 'locked';
    record.lockedTest = cleanTest;
    record.lockedAt = new Date().toISOString();
    fs.writeFileSync(filePath, `${JSON.stringify(record, null, 2)}\n`, 'utf8');
    return { ok: true, action: 'lock', file: filePath, seed: record };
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
  try {
    const inside = gitOut(root, ['rev-parse', '--is-inside-work-tree']);
    if (inside !== 'true') {
      return { ok: false, root, error: `Not a git work tree: ${root}`, findings: [] };
    }
  } catch {
    return { ok: false, root, error: `Not a git repository: ${root}`, findings: [] };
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
        return { ok: false, root, error: e2.message, findings: [] };
      }
    } else {
      return { ok: false, root, error: `Failed to diff against ${baseRef}: ${err.message}`, findings: [] };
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

export function installPrePushHook(repoDir = process.cwd(), { dtScriptPath } = {}) {
  const root = path.resolve(repoDir);
  let gitDir = '';
  try {
    const rawGitDir = gitOut(root, ['rev-parse', '--git-dir']);
    gitDir = path.isAbsolute(rawGitDir) ? rawGitDir : path.resolve(root, rawGitDir);
  } catch {
    return { ok: false, root, error: `Not a git repository: ${root}` };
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
  { topic = '', domain = '', difficulty = 3, summary = '', feedback = '', takeaway = '' } = {}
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
    return {
      ok: true,
      ledgerPath,
      exists: fs.existsSync(ledgerPath),
      totalArticles: rows.length,
      ratedCount: rows.filter((r) => r.feedback).length,
      currentDifficulty: rows.length ? rows[rows.length - 1].difficulty : 3,
      recommendedDifficulty,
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

if (process.argv[1] && import.meta.url === pathToFileURL(fs.realpathSync(process.argv[1])).href) {
  const rawArgs = process.argv.slice(2);
  const flags = new Set(rawArgs.filter((a) => a.startsWith('--')));
  const daysFlag = rawArgs.find((a) => a.startsWith('--days='));
  const pos = rawArgs.filter((a) => !a.startsWith('--'));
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
    const evoSubs = new Set(['check', 'log', 'status']);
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
      console.error('Usage: dt.mjs evolve [dir] <check|log|status> [rule/summary] [evidence] [--kind=add|correct|prune] [--mech=...]');
      process.exit(2);
    }
    const kindFlag = [...flags].find((f) => f.startsWith('--kind='));
    const mechFlag = [...flags].find((f) => f.startsWith('--mech='));
    const res = runEvolve(target, sub, {
      candidate: cArg,
      summary: cArg,
      evidence: eArg,
      kind: kindFlag ? kindFlag.split('=')[1] : 'add',
      mechanism: mechFlag ? mechFlag.split('=')[1] : 'test',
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
    const days = daysFlag ? Number(daysFlag.split('=')[1]) || 30 : 30;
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
    const baseFlag = [...flags].find((f) => f.startsWith('--base='));
    const headFlag = [...flags].find((f) => f.startsWith('--head='));
    const res = runJudgeCheck(arg1 || process.cwd(), {
      baseRef: baseFlag ? baseFlag.slice('--base='.length) : 'HEAD',
      headRef: headFlag ? headFlag.slice('--head='.length) : '',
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
        : manageZpd(ledger, sub, { topic: a1, domain: a2, difficulty: a3, summary: a4 });
    console.log(JSON.stringify(res, null, 2));
    process.exit(res.ok ? 0 : 1);
  } else {
    console.error(
      `Unknown subcommand: ${cmd}. Use: doctor | no-prose | cruise-init | ecosystem | push-check | ship | pulse | impossible | evolve | worktree | harness | seed | fleet | judge-check | install-hook | zpd`
    );
    process.exit(2);
  }
}
