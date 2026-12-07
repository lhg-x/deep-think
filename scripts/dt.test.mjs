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
