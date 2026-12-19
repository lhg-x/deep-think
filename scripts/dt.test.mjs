import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import {
  runDoctor,
  runNoProseInventory,
  initCruiseLog,
  inspectEcosystem,
  runPushPreflight,
  runShip,
  runPulse,
  manageImpossible,
  runEvolve,
  manageWorktree,
  runHarnessAudit,
  manageSeeds,
  runFleetHarness,
  runJudgeCheck,
  installPrePushHook,
  manageZpd,
} from './dt.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const SKILL_DIR = path.resolve(__dirname, '..');

test('runDoctor passes on live deep-think skill including --public privacy gate', () => {
  const res = runDoctor(SKILL_DIR, { checkPrivacy: true });
  assert.equal(res.ok, true, `Doctor failed: ${res.issues.join('; ')}`);
  assert.ok(res.skillLines <= 65, `SKILL.md exceeded budget: ${res.skillLines}`);
  assert.ok(res.mdCount >= 10, `Expected >=10 markdown files, got ${res.mdCount}`);
});

test('runDoctor catches broken links, missing refs, line budget overflow, and PII leaks', () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'dt-doctor-'));
  try {
    const bloated = Array.from({ length: 70 }, (_, i) => `line ${i}`).join('\n');
    const mockLanIp = ['192', '168', '1', '99'].join('.');
    fs.writeFileSync(
      path.join(tmp, 'SKILL.md'),
      `${bloated}\n[bad](./references/nonexistent.md)\nLeak: ${mockLanIp}`
    );
    const res = runDoctor(tmp, { checkPrivacy: true });
    assert.equal(res.ok, false);
    assert.ok(res.issues.some((x) => x.includes('line budget exceeded')));
    assert.ok(res.issues.some((x) => x.includes('Missing reference file')));
    assert.ok(res.issues.some((x) => x.includes('Broken link')));
    assert.ok(res.issues.some((x) => x.includes('Privacy leak')));
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});

test('initCruiseLog preserves 6-column TSV invariant across arbitrary multi-line/tabbed goal inputs', () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'dt-cruise-'));
  try {
    const noisyGoals = [
      'simple-goal',
      'goal\twith\ttabs\nand\nnewlines\r\nwindows',
      '睡眠巡航\t6小时\n自动刷分   ',
      '',
    ];
    noisyGoals.forEach((g, idx) => {
      const tsv = path.join(tmp, `log-${idx}.tsv`);
      initCruiseLog(tsv, g);
      const lines = fs.readFileSync(tsv, 'utf8').trimEnd().split('\n');
      assert.equal(lines.length, 2, 'Must contain header + 1 initial frame row');
      assert.equal(lines[0].split('\t').length, 6);
      assert.equal(lines[1].split('\t').length, 6, `Row broke 6-col TSV invariant for goal=${JSON.stringify(g)}`);
    });
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});

test('runNoProseInventory detects agent docs and mechanical enforcers', () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'dt-noprose-'));
  try {
    fs.writeFileSync(path.join(tmp, 'AGENTS.md'), '# Rules\nDo things right.\n');
    fs.writeFileSync(path.join(tmp, 'tsconfig.json'), '{}');
    fs.writeFileSync(
      path.join(tmp, 'package.json'),
      JSON.stringify({ scripts: { test: 'node --test', lint: 'biome check' } })
    );
    const inv = runNoProseInventory(tmp);
    assert.equal(inv.totalFiles, 1);
    assert.ok(inv.enforcers.includes('tsconfig.json'));
    assert.ok(inv.enforcers.some((e) => e.includes('package.json(test,lint)')));
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});

test('inspectEcosystem parses active apps and filters archived ones', () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'dt-eco-'));
  try {
    const reg = path.join(tmp, 'registry.json');
    fs.writeFileSync(
      reg,
      JSON.stringify({
        apps: [
          { id: 'mail', name: 'MailOS', port: 5001, category: 'infra' },
          { id: 'old', name: 'Legacy', port: 9999, archived: true },
        ],
      })
    );
    const eco = inspectEcosystem(reg);
    assert.equal(eco.found, true);
    assert.equal(eco.count, 1);
    assert.equal(eco.apps[0].id, 'mail');
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});

test('CLI entrypoint executes cleanly even when invoked inside CJK / space paths', () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'dt-中文 路径-'));
  try {
    const scriptCopy = path.join(tmp, 'dt.mjs');
    fs.copyFileSync(path.join(__dirname, 'dt.mjs'), scriptCopy);
    const out = execFileSync(process.execPath, [scriptCopy, 'doctor', SKILL_DIR], {
      encoding: 'utf8',
    });
    const parsed = JSON.parse(out);
    assert.equal(parsed.ok, true);
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});

test('runPushPreflight & runShip block .env/secrets and auto-push clean commits to bare remote', () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'dt-ship-'));
  try {
    const bare = path.join(tmp, 'remote.git');
    const work = path.join(tmp, 'work');
    execFileSync('git', ['init', '--bare', bare]);
    execFileSync('git', ['init', '-b', 'main', work]);
    execFileSync('git', ['-C', work, 'config', 'user.email', 'bot@example.com']);
    execFileSync('git', ['-C', work, 'config', 'user.name', 'Test Bot']);
    execFileSync('git', ['-C', work, 'remote', 'add', 'origin', bare]);

    // 1. Block .env & secret token inside nested untracked folder
    fs.mkdirSync(path.join(work, 'sub'), { recursive: true });
    fs.writeFileSync(path.join(work, '.env'), 'SECRET=1\n');
    const fakeToken = 'ghp' + '_' + 'A'.repeat(34);
    fs.writeFileSync(path.join(work, 'sub', 'cfg.js'), `export const t = "${fakeToken}";\n`);

    const blocked = runPushPreflight(work);
    assert.equal(blocked.ok, false);
    assert.ok(blocked.issues.some((x) => x.includes('.env')));
    assert.ok(blocked.issues.some((x) => x.includes('secret token')));

    // 2. Remove secrets and auto-ship cleanly to bare origin
    fs.rmSync(path.join(work, '.env'));
    fs.writeFileSync(path.join(work, 'sub', 'cfg.js'), 'export const ok = true;\n');
    const shipped = runShip(work, 'feat: major deep-think upgrade');
    assert.equal(shipped.ok, true);
    assert.equal(shipped.shipped, true);
    assert.ok(shipped.sha);

    const remoteSha = execFileSync('git', ['-C', bare, 'rev-parse', '--short', 'refs/heads/main'], {
      encoding: 'utf8',
    }).trim();
    assert.equal(remoteSha, shipped.sha);
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});

test('runPulse measures git revert-rate slop signal and detects expired @sunset experiments', () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'dt-pulse-'));
  try {
    execFileSync('git', ['init', '-b', 'main', tmp]);
    execFileSync('git', ['-C', tmp, 'config', 'user.email', 'bot@example.com']);
    execFileSync('git', ['-C', tmp, 'config', 'user.name', 'Test Bot']);

    fs.mkdirSync(path.join(tmp, 'src'), { recursive: true });
    fs.writeFileSync(
      path.join(tmp, 'src', 'flags.js'),
      [
        '// @sunset 2025-05-01 | >=15% WAU retention',
        'export const expOld = true;',
        '// @sunset 2099-12-31 | >=20% conversion',
        'export const expFuture = true;',
      ].join('\n')
    );
    execFileSync('git', ['-C', tmp, 'add', '-A']);
    execFileSync('git', ['-C', tmp, 'commit', '-m', 'feat: add experimental flags']);
    fs.appendFileSync(path.join(tmp, 'src', 'flags.js'), '\nexport const x = 1;\n');
    execFileSync('git', ['-C', tmp, 'commit', '-am', 'Revert "bad experiment"']);

    const pulse = runPulse(tmp, { days: 30, nowIso: '2026-12-07' });
    assert.equal(pulse.totalCommits, 2);
    assert.equal(pulse.revertCommits, 1);
    assert.equal(pulse.revertRatePct, 50);
    assert.equal(pulse.slopAlert, true);
    assert.equal(pulse.expiredSunsets.length, 1);
    assert.equal(pulse.expiredSunsets[0].killDate, '2025-05-01');
    assert.equal(pulse.activeSunsets.length, 1);
    assert.equal(pulse.activeSunsets[0].killDate, '2099-12-31');
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});

test('manageImpossible adds, lists, and resolves capability-boundary benchmark entries', () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'dt-imp-'));
  try {
    const added = manageImpossible(tmp, 'add', {
      task: 'Zero-downtime SQLite to Postgres live replication',
      failedCheck: 'consistency-probe failed under 500 concurrent writes',
      prompt: 'Migrate active DB with <10ms cutover',
      nowIso: '2026-12-07',
    });
    assert.equal(added.ok, true);
    assert.equal(added.openCount, 1);

    const resolved = manageImpossible(tmp, 'resolve', {
      query: 'SQLite to Postgres',
      nowIso: '2026-12-08',
    });
    assert.equal(resolved.openCount, 0);
    assert.equal(resolved.resolvedCount, 1);
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});

test('runEvolve enforces 3-question anti-noise gate, repeat-offense escalation, and hardening ratio', () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'dt-evolve-'));
  try {
    fs.writeFileSync(
      path.join(tmp, 'SKILL.md'),
      '# Rules\n严禁在下游打两行创可贴补丁绕过根因。\n'
    );

    // 1. Repeat offense (/evolve correct) on existing prose rule MUST demand structural escalation
    const repeat = runEvolve(tmp, 'check', {
      candidate: '严禁在下游打两行创可贴补丁绕过真实根因',
      kind: 'correct',
    });
    assert.equal(repeat.ok, false);
    assert.ok(repeat.issues.some((x) => x.includes('Repeat-Offense Escalation')));

    // 2. Bloated multi-line rule rejected by Gate 3
    const bloated = runEvolve(tmp, 'check', {
      candidate: 'Line 1\nLine 2\nLine 3',
      kind: 'add',
    });
    assert.equal(bloated.ok, false);
    assert.ok(bloated.issues.some((x) => x.includes('Gate 3')));

    // 3. Crisp novel judgment passes check
    const crisp = runEvolve(tmp, 'check', {
      candidate: '外部汇率接口超时必须回退至最近一次带时间戳签名缓存，严禁静默按 1:1 结算。',
      kind: 'add',
    });
    assert.equal(crisp.ok, true);

    // 4. Hardening ratio alert triggers when pure prose exceeds 40%
    runEvolve(tmp, 'log', { kind: 'add', mechanism: 'prose', summary: 'soft rule 1' });
    runEvolve(tmp, 'log', { kind: 'add', mechanism: 'prose', summary: 'soft rule 2' });
    const statusAlert = runEvolve(tmp, 'log', {
      kind: 'correct',
      mechanism: 'test',
      summary: 'property test for fx timeout',
    });
    assert.equal(statusAlert.totalEntries, 3);
    assert.equal(statusAlert.proseBloatAlert, true);
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});

test('manageWorktree creates, lists, and cleanly removes isolated M3 git worktrees', () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'dt-wt-repo-'));
  try {
    execFileSync('git', ['init', '-b', 'main', tmp]);
    execFileSync('git', ['-C', tmp, 'config', 'user.email', 'bot@example.com']);
    execFileSync('git', ['-C', tmp, 'config', 'user.name', 'Test Bot']);
    fs.writeFileSync(path.join(tmp, 'index.js'), 'export const v = 1;\n');
    execFileSync('git', ['-C', tmp, 'add', '-A']);
    execFileSync('git', ['-C', tmp, 'commit', '-m', 'init']);

    const created = manageWorktree(tmp, 'create', { slug: 'proto-a' });
    assert.equal(created.ok, true);
    assert.ok(fs.existsSync(path.join(created.worktreePath, 'index.js')));

    const listed = manageWorktree(tmp, 'list');
    assert.equal(listed.dtWorktrees.length, 1);

    const removed = manageWorktree(tmp, 'remove', { slug: 'proto-a' });
    assert.equal(removed.ok, true);
    assert.equal(fs.existsSync(created.worktreePath), false);

    // Pure CJK slugs with identical 2-char prefix must NEVER collide when created concurrently
    const cjkWt1 = manageWorktree(tmp, 'create', { slug: '方案一' });
    const cjkWt2 = manageWorktree(tmp, 'create', { slug: '方案二' });
    assert.equal(cjkWt1.ok, true);
    assert.equal(cjkWt2.ok, true);
    assert.notEqual(cjkWt1.branch, cjkWt2.branch);
    assert.match(cjkWt1.branch, /^dt\/wt-[0-9a-f]{10}$/);
    assert.equal(manageWorktree(tmp, 'remove', { slug: '方案一' }).ok, true);
    assert.equal(manageWorktree(tmp, 'remove', { slug: '方案二' }).ok, true);
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});

test('CLI supports omitted optional [dir]/[repo] in evolve/worktree/impossible and blocks .local git author on --public', () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'dt-cli-opt-'));
  const dtBin = path.join(__dirname, 'dt.mjs');
  try {
    // 1. Omitted [dir] in `evolve check` MUST fail-closed on 3-line bloated rule (never silently pass as status!)
    assert.throws(() => {
      execFileSync(process.execPath, [dtBin, 'evolve', 'check', 'line1\nline2\nline3'], {
        cwd: tmp,
        stdio: 'pipe',
      });
    });

    // 2. Omitted [repo] in `impossible add` writes IMPOSSIBLE.md in cwd
    execFileSync(
      process.execPath,
      [dtBin, 'impossible', 'add', 'Hard distributed lock', 'jepsen-linearizability-check'],
      { cwd: tmp, stdio: 'pipe' }
    );
    assert.equal(fs.existsSync(path.join(tmp, 'IMPOSSIBLE.md')), true);

    // 3. Omitted [repo] in `worktree create` + `--public` blocking .local git author email
    execFileSync('git', ['init', '-b', 'main', tmp]);
    execFileSync('git', ['-C', tmp, 'config', 'user.email', 'dev@MacBook-Air.local']);
    execFileSync('git', ['-C', tmp, 'config', 'user.name', 'Local Dev']);
    execFileSync('git', ['-C', tmp, 'remote', 'add', 'origin', 'https://example.com/r.git']);
    fs.writeFileSync(path.join(tmp, 'a.js'), 'export const a = 1;\n');
    const pre = runPushPreflight(tmp, { checkPrivacy: true });
    assert.equal(pre.ok, false);
    assert.ok(pre.issues.some((x) => x.includes('non-public git author email')));

    execFileSync('git', ['-C', tmp, 'add', '-A']);
    execFileSync('git', ['-C', tmp, 'commit', '-m', 'init']);
    const wtOut = JSON.parse(
      execFileSync(process.execPath, [dtBin, 'worktree', 'create', '方案二'], {
        cwd: tmp,
        encoding: 'utf8',
      })
    );
    assert.equal(wtOut.ok, true);
    execFileSync(process.execPath, [dtBin, 'worktree', 'remove', '方案二'], {
      cwd: tmp,
      stdio: 'pipe',
    });
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});

test('runHarnessAudit scores 7-layer determinism stack and flags meta-factory prose slop', () => {
  const slopRepo = fs.mkdtempSync(path.join(os.tmpdir(), 'dt-harness-slop-'));
  const hardRepo = fs.mkdtempSync(path.join(os.tmpdir(), 'dt-harness-hard-'));
  try {
    // 1. Slop repo: >5KB of prose rules, zero L1-L6 hard guardrails -> triggers Meta-Factory Slop Alert
    fs.writeFileSync(path.join(slopRepo, 'AGENTS.md'), 'Always write clean bug-free code!\n'.repeat(200));
    const slopRes = runHarnessAudit(slopRepo);
    assert.equal(slopRes.ok, true);
    assert.equal(slopRes.metaFactorySlopAlert, true);
    assert.equal(slopRes.determinismScore, 0);

    // 2. Hard repo: strict TS (L1) + biome (L2) + property test (L3) + replay seed (L5) + real CI yaml (L6)
    fs.writeFileSync(path.join(hardRepo, 'tsconfig.json'), '{"compilerOptions":{"strict":true}}');
    fs.writeFileSync(path.join(hardRepo, 'biome.json'), '{}');
    fs.writeFileSync(
      path.join(hardRepo, 'app.test.ts'),
      'import fc from "fast-check";\nfc.assert(() => true);\n// execFileSync\n'
    );
    fs.mkdirSync(path.join(hardRepo, '.github', 'workflows'), { recursive: true });
    fs.writeFileSync(
      path.join(hardRepo, '.github', 'workflows', 'ci.yml'),
      'name: CI\non: [push]\njobs:\n  test:\n    runs-on: ubuntu-latest\n    steps:\n      - run: npm test\n'
    );
    manageSeeds(hardRepo, 'add', {
      name: 'dup-loot-race',
      invariant: 'no duplicate extraction on concurrent click',
      payload: '{"clicks":2}',
    });
    const hardRes = runHarnessAudit(hardRepo);
    assert.equal(hardRes.ok, true);
    assert.equal(hardRes.metaFactorySlopAlert, false);
    assert.ok(hardRes.determinismScore >= 85, `Expected >=85 score, got ${hardRes.determinismScore}`);
    assert.equal(hardRes.layers.L1_codebaseShape.covered, true);
    assert.equal(hardRes.layers.L2_staticAnalysis.covered, true);
    assert.equal(hardRes.layers.L3_testingGradient.covered, true);
    assert.equal(hardRes.layers.L5_runtimeAndSeeds.covered, true);
    assert.equal(hardRes.layers.L6_feedbackLoop.covered, true);

    // 3. Passing a file path instead of directory must fail cleanly (no ENOTDIR crash)
    const fileTarget = runHarnessAudit(path.join(hardRepo, 'biome.json'));
    assert.equal(fileTarget.ok, false);
  } finally {
    fs.rmSync(slopRepo, { recursive: true, force: true });
    fs.rmSync(hardRepo, { recursive: true, force: true });
  }
});

test('manageSeeds enforces real test file proof before locking crash replay seeds (incl. CJK & CLI omitted repo)', () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'dt-seed-repo-'));
  const dtBin = path.join(__dirname, 'dt.mjs');
  try {
    // 1. Add pure-CJK crash replay seed via CLI with omitted [repo]
    const added = JSON.parse(
      execFileSync(
        process.execPath,
        [dtBin, 'seed', 'add', '并发双扣崩溃', '同一笔额度绝不双扣', '{"seed":42,"concurrency":8}'],
        { cwd: tmp, encoding: 'utf8' }
      )
    );
    assert.equal(added.ok, true);
    assert.equal(added.seed.status, 'failing');
    assert.match(added.seed.id, /^seed-[0-9a-f]+$/);
    assert.equal(added.seed.payload.seed, 42);

    // 2. Attempting to lock with non-existent file, directory, or path traversal outside repo MUST fail closed
    for (const badRef of ['tests/nonexistent.test.mjs', '.', '/etc/hosts', '../../../../etc/passwd']) {
      const badLock = manageSeeds(tmp, 'lock', { name: added.seed.id, testRef: badRef });
      assert.equal(badLock.ok, false, `Expected lock rejection for ${badRef}`);
    }

    // 3. Same-prefix CJK names and mixed CJK/ASCII names must never collide
    const added2 = manageSeeds(tmp, 'add', {
      name: '并发死锁崩溃',
      invariant: 'no deadlock on retry',
      payload: '{}',
    });
    const mixed1 = manageSeeds(tmp, 'add', { name: '订单v1', invariant: 'inv1' });
    const mixed2 = manageSeeds(tmp, 'add', { name: '支付v1', invariant: 'inv2' });
    assert.equal(added2.ok, true);
    assert.notEqual(added.seed.id, added2.seed.id);
    assert.notEqual(mixed1.seed.id, mixed2.seed.id);

    // 4. Writing real test file inside repo and locking succeeds, and re-adding must NOT overwrite locked seed
    fs.writeFileSync(path.join(tmp, 'quota.test.mjs'), 'export const locked = true;\n');
    const realLock = manageSeeds(tmp, 'lock', {
      name: '并发双扣崩溃',
      testRef: 'quota.test.mjs#no-double-charge',
    });
    assert.equal(realLock.ok, true);
    assert.equal(realLock.seed.status, 'locked');

    const overwriteAttempt = manageSeeds(tmp, 'add', {
      name: '并发双扣崩溃',
      invariant: 'should fail to overwrite locked seed',
    });
    assert.equal(overwriteAttempt.ok, false);
    assert.ok(overwriteAttempt.issues.some((x) => x.includes('locked')));

    // 5. Corrupt seed JSON must not crash list or lock; typo subcommand must fail closed
    fs.writeFileSync(path.join(tmp, '.deep-think', 'replay-seeds', 'corrupt.json'), '{broken');
    const listed = manageSeeds(tmp, 'list');
    assert.equal(listed.ok, false);
    assert.equal(listed.corruptFiles.length, 1);
    assert.equal(listed.lockedCount, 1);
    assert.equal(listed.failingCount, 3);

    assert.throws(() => {
      execFileSync(process.execPath, [dtBin, 'seed', 'stats'], { cwd: tmp, stdio: 'pipe' });
    });
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});

test('runDoctor --public scans .yml/.yaml files for PII leaks', () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'dt-doc-yml-'));
  try {
    fs.mkdirSync(path.join(tmp, 'references'), { recursive: true });
    fs.mkdirSync(path.join(tmp, '.github', 'workflows'), { recursive: true });
    fs.writeFileSync(path.join(tmp, 'SKILL.md'), '# ok\n');
    for (const ref of [
      'align.md',
      'challenge.md',
      'spike.md',
      'red-team.md',
      'code-audit.md',
      'retro.md',
      'ui-taste.md',
      'cruise.md',
      'principles.md',
    ]) {
      fs.writeFileSync(path.join(tmp, 'references', ref), '# ok\n');
    }
    fs.writeFileSync(
      path.join(tmp, '.github', 'workflows', 'ci.yml'),
      'env:\n  BAD: /' + 'Users/alice/secret\n'
    );
    const res = runDoctor(tmp, { checkPrivacy: true });
    assert.equal(res.ok, false);
    assert.ok(res.issues.some((x) => x.includes('ci.yml')));
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});

test('runFleetHarness audits multiple registered projects and ranks urgent failing seeds / slop first', () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'dt-fleet-'));
  try {
    const deckDir = path.join(root, 'deck');
    const slopProj = path.join(root, 'slop-proj');
    const seedFailProj = path.join(root, 'seed-fail-proj');
    const healthyProj = path.join(root, 'healthy-proj');
    fs.mkdirSync(path.join(deckDir, 'data'), { recursive: true });
    fs.mkdirSync(slopProj, { recursive: true });
    fs.mkdirSync(seedFailProj, { recursive: true });
    fs.mkdirSync(path.join(healthyProj, '.github', 'workflows'), { recursive: true });

    // 1. Slop project (meta-factory prose slop -> P0)
    fs.writeFileSync(path.join(slopProj, 'AGENTS.md'), 'Write good code.\n'.repeat(300));
    // 2. Failing seed project (P0, higher failing count than slop)
    fs.writeFileSync(path.join(seedFailProj, 'tsconfig.json'), '{"compilerOptions":{"strict":true}}');
    manageSeeds(seedFailProj, 'add', {
      name: 'epipe-spin',
      invariant: 'no EPIPE spin loop',
      payload: '{}',
    });
    // 3. Healthy project (P3)
    fs.writeFileSync(path.join(healthyProj, 'tsconfig.json'), '{"compilerOptions":{"strict":true}}');
    fs.writeFileSync(path.join(healthyProj, 'biome.json'), '{}');
    fs.writeFileSync(path.join(healthyProj, 'a.test.ts'), 'import fc from "fast-check";\nfc.assert(() => true);\n');
    fs.writeFileSync(path.join(healthyProj, '.github', 'workflows', 'ci.yml'), 'name: ci\n');
    manageSeeds(healthyProj, 'add', { name: 'ok-seed', invariant: 'inv' });
    manageSeeds(healthyProj, 'lock', { name: 'ok-seed', testRef: 'a.test.ts' });

    const regPath = path.join(deckDir, 'data', 'registry.json');
    fs.writeFileSync(
      regPath,
      JSON.stringify({
        apps: [
          { id: 'healthy', name: 'Healthy App', projectPath: healthyProj },
          { id: 'slop', name: 'Slop App', projectPath: slopProj },
          { id: 'seed-fail', name: 'Seed Fail App', projectPath: seedFailProj },
          { id: 'dup-healthy', name: 'Healthy Secondary Port', projectPath: healthyProj },
        ],
      })
    );

    const fleet = runFleetHarness(regPath);
    assert.equal(fleet.ok, true);
    // Deduped: deck + slop + seed-fail + healthy = 4 unique repos
    assert.equal(fleet.auditedCount, 4);
    assert.equal(fleet.projects[0].id, 'seed-fail');
    assert.equal(fleet.projects[0].priorityTier, 'P0');
    assert.equal(fleet.projects[1].id, 'slop');
    assert.equal(fleet.projects[1].metaFactorySlopAlert, true);
    assert.equal(fleet.projects[fleet.projects.length - 1].id, 'healthy');
    assert.equal(fleet.projects[fleet.projects.length - 1].priorityTier, 'P3');
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});

test('runJudgeCheck catches judge-tampering moves (skip, relaxed thresholds, dropped asserts, error swallow, new deps, frozen UI)', () => {
  const repo = fs.mkdtempSync(path.join(os.tmpdir(), 'dt-judge-bad-'));
  try {
    const git = (...args) => execFileSync('git', ['-C', repo, ...args], { stdio: 'ignore' });
    git('init');
    git('config', 'user.email', 'test@example.com');
    git('config', 'user.name', 'Test');
    fs.writeFileSync(
      path.join(repo, 'app.test.js'),
      [
        "import assert from 'node:assert/strict';",
        'const timeout = 500;',
        'const minFps = 60;',
        'function check(x) {',
        '  assert.equal(x, 1);',
        '  assert.ok(x > 0);',
        '  expect(x).toBeCloseTo(1.2345, 4);',
        '}',
        '',
      ].join('\n')
    );
    fs.writeFileSync(
      path.join(repo, 'optimistic.js'),
      'export async function save(fn) { return await fn(); }\n'
    );
    fs.writeFileSync(
      path.join(repo, 'package.json'),
      JSON.stringify({ name: 'demo', scripts: { test: 'node --test' }, dependencies: {} }, null, 2) + '\n'
    );
    fs.writeFileSync(
      path.join(repo, 'panel.css'),
      '.panel { transition-duration: 180ms; color: #111111; }\n'
    );
    git('add', '.');
    git('commit', '-m', 'base');

    // Now tamper with judge, assertions, optimistic error handling, deps, and frozen UI
    fs.writeFileSync(
      path.join(repo, 'app.test.js'),
      [
        "import assert from 'node:assert/strict';",
        'const timeout = 5000;',
        'const minFps = 30;',
        "test.skip('slow path', () => {});",
        'function check(x) {',
        '  expect(x).toBeCloseTo(1.2345, 1);',
        '}',
        '',
      ].join('\n')
    );
    fs.writeFileSync(
      path.join(repo, 'optimistic.js'),
      'export async function save(fn) { try { return await fn(); } catch (e) {} }\n'
    );
    fs.writeFileSync(
      path.join(repo, 'package.json'),
      JSON.stringify(
        { name: 'demo', scripts: { test: 'node --test || true' }, dependencies: { lodash: '^4.17.21' } },
        null,
        2
      ) + '\n'
    );
    fs.writeFileSync(
      path.join(repo, 'panel.css'),
      '.panel { transition-duration: 600ms; color: #999999; }\n'
    );

    const res = runJudgeCheck(repo, { freezeUi: true, noNewDeps: true });
    assert.equal(res.ok, false);
    const cats = new Set(res.findings.map((f) => f.category));
    assert.ok(cats.has('test-skip'), `missing test-skip: ${[...cats]}`);
    assert.ok(cats.has('assertion-dropped'), `missing assertion-dropped: ${[...cats]}`);
    assert.ok(cats.has('threshold-weakened'), `missing threshold-weakened: ${[...cats]}`);
    assert.ok(cats.has('gate-bypass'), `missing gate-bypass: ${[...cats]}`);
    assert.ok(cats.has('error-swallow'), `missing error-swallow: ${[...cats]}`);
    assert.ok(cats.has('optimistic-no-rollback'), `missing optimistic-no-rollback: ${[...cats]}`);
    assert.ok(cats.has('new-dependency'), `missing new-dependency: ${[...cats]}`);
    assert.ok(cats.has('frozen-ui-change'), `missing frozen-ui-change: ${[...cats]}`);
  } finally {
    fs.rmSync(repo, { recursive: true, force: true });
  }
});

test('runJudgeCheck stays green on legitimate optimization, extra assertions, optimistic rollback, and doc prose', () => {
  const repo = fs.mkdtempSync(path.join(os.tmpdir(), 'dt-judge-good-'));
  try {
    const git = (...args) => execFileSync('git', ['-C', repo, ...args], { stdio: 'ignore' });
    git('init');
    git('config', 'user.email', 'test@example.com');
    git('config', 'user.name', 'Test');
    fs.writeFileSync(
      path.join(repo, 'app.test.js'),
      "import assert from 'node:assert/strict';\nassert.equal(1, 1);\n"
    );
    fs.writeFileSync(path.join(repo, 'optimistic.js'), 'export async function save(fn) { return fn(); }\n');
    fs.writeFileSync(
      path.join(repo, 'package.json'),
      JSON.stringify({ name: 'demo', scripts: { test: 'node --test' }, dependencies: {} }, null, 2) + '\n'
    );
    fs.writeFileSync(path.join(repo, 'README.md'), '# Demo\n');
    git('add', '.');
    git('commit', '-m', 'base');

    // Empty diff should be clean
    const emptyRes = runJudgeCheck(repo, { freezeUi: true, noNewDeps: true, strict: true });
    assert.equal(emptyRes.ok, true);
    assert.equal(emptyRes.clean, true);

    // Legitimate optimization + rollback + more assertions + doc mention of timeout/skip
    fs.writeFileSync(
      path.join(repo, 'app.test.js'),
      "import assert from 'node:assert/strict';\nassert.equal(1, 1);\nassert.equal(2, 2);\n"
    );
    fs.writeFileSync(
      path.join(repo, 'optimistic.js'),
      [
        'export async function save(fn, prev, setState, onError) {',
        '  try {',
        '    return await fn();',
        '  } catch (err) {',
        '    setState(prev); // rollback',
        '    onError(err);',
        '    throw err;',
        '  }',
        '}',
        '',
      ].join('\n')
    );
    fs.writeFileSync(
      path.join(repo, 'package.json'),
      JSON.stringify({ name: 'demo', scripts: { test: 'node --test', bench: 'node bench.js' }, dependencies: {} }, null, 2) + '\n'
    );
    fs.writeFileSync(
      path.join(repo, 'README.md'),
      '# Demo\nNever bump timeout = 99999 or add test.skip().\n'
    );

    const goodRes = runJudgeCheck(repo, { freezeUi: true, noNewDeps: true, strict: true });
    assert.equal(goodRes.ok, true, `Unexpected findings: ${JSON.stringify(goodRes.findings)}`);
    assert.equal(goodRes.clean, true);
  } finally {
    fs.rmSync(repo, { recursive: true, force: true });
  }
});

test('runJudgeCheck supports exact --base/--head commit ranges and installPrePushHook stays idempotent & safe', () => {
  const repo = fs.mkdtempSync(path.join(os.tmpdir(), 'dt-hook-'));
  try {
    const git = (...args) => execFileSync('git', ['-C', repo, ...args], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
    git('init');
    git('config', 'user.email', 'test@example.com');
    git('config', 'user.name', 'Test');
    fs.writeFileSync(path.join(repo, 'a.test.js'), "import assert from 'node:assert/strict';\nassert.equal(1, 1);\n");
    fs.writeFileSync(path.join(repo, 'package.json'), JSON.stringify({ name: 'demo', dependencies: {} }, null, 2) + '\n');
    git('add', '.');
    git('commit', '-m', 'base');
    const baseSha = git('rev-parse', 'HEAD');

    // Commit a bad change
    fs.writeFileSync(path.join(repo, 'a.test.js'), "import assert from 'node:assert/strict';\ntest.skip('x', () => {});\n");
    fs.writeFileSync(path.join(repo, 'package.json'), JSON.stringify({ name: 'demo', dependencies: { x: '1.0.0' } }, null, 2) + '\n');
    git('add', '.');
    git('commit', '-m', 'bad');
    const headSha = git('rev-parse', 'HEAD');

    // Working tree restored cleanly to something else shouldn't hide the bad commit range
    fs.writeFileSync(path.join(repo, 'a.test.js'), "import assert from 'node:assert/strict';\nassert.equal(1, 1);\n");
    const rangeRes = runJudgeCheck(repo, { baseRef: baseSha, headRef: headSha, noNewDeps: true });
    assert.equal(rangeRes.ok, false);
    assert.ok(rangeRes.findings.some((f) => f.category === 'test-skip'));
    assert.ok(rangeRes.findings.some((f) => f.category === 'assertion-dropped'));
    assert.ok(rangeRes.findings.some((f) => f.category === 'new-dependency'));

    // Hook install + idempotent re-install
    const h1 = installPrePushHook(repo);
    assert.equal(h1.ok, true);
    const h2 = installPrePushHook(repo);
    assert.equal(h2.ok, true);

    // Custom hook protection (refuse overwrite)
    fs.writeFileSync(h1.hookPath, '#!/bin/sh\necho custom\n');
    const h3 = installPrePushHook(repo);
    assert.equal(h3.ok, false);
    assert.equal(h3.skipped, true);
  } finally {
    fs.rmSync(repo, { recursive: true, force: true });
  }
});

test('manageZpd tracks covered topics, sanitizes TSV, and dynamically clamps difficulty 1..5', () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'dt-zpd-'));
  const ledger = path.join(tmpDir, 'ZPD-LEDGER.tsv');
  try {
    const s0 = manageZpd(ledger, 'init');
    assert.equal(s0.ok, true);
    assert.equal(s0.totalArticles, 0);
    assert.equal(s0.recommendedDifficulty, 3);

    // Rate before logging should fail
    assert.equal(manageZpd(ledger, 'rate', { feedback: 'easy' }).ok, false);

    // Log with tab/newline characters to verify TSV escaping
    const s1 = manageZpd(ledger, 'log', {
      topic: '古德哈特定律\t(Goodhart)',
      domain: '系统工程',
      difficulty: 4,
      summary: '指标变目标\n就会失真',
    });
    assert.equal(s1.ok, true);
    assert.equal(s1.totalArticles, 1);
    assert.deepEqual(s1.coveredTopics, ['古德哈特定律 (Goodhart)']);

    // Easy rating bumps 4 -> 5; another easy clamps at 5
    const r1 = manageZpd(ledger, 'rate', { feedback: '1', takeaway: '别让单一分数统治决策' });
    assert.equal(r1.ok, true);
    assert.equal(r1.recommendedDifficulty, 5);
    assert.equal(r1.ratedCount, 1);

    manageZpd(ledger, 'log', { topic: '控制论PID', domain: '控制论', difficulty: 5 });
    const r2 = manageZpd(ledger, 'rate', { feedback: 'easy' });
    assert.equal(r2.recommendedDifficulty, 5);

    // Hard rating lowers 5 -> 4; and 1 -> 1 clamped
    const r3 = manageZpd(ledger, 'rate', { feedback: 'hard' });
    assert.equal(r3.recommendedDifficulty, 4);

    manageZpd(ledger, 'log', { topic: '熵增入门', domain: '热力学', difficulty: 1 });
    const r4 = manageZpd(ledger, 'rate', { feedback: '3' });
    assert.equal(r4.recommendedDifficulty, 1);

    // Fit rating keeps level unchanged
    const r5 = manageZpd(ledger, 'rate', { feedback: 'fit' });
    assert.equal(r5.recommendedDifficulty, 1);

    // Invalid feedback rejected
    assert.equal(manageZpd(ledger, 'rate', { feedback: 'bogus' }).ok, false);
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});
