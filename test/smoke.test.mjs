import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '..');
const WRAPPED_SCRIPT = path.join(ROOT, 'scripts', 'wrapped.mjs');
const FIXTURE_CLAUDE_DIR = path.join(HERE, 'fixtures', 'claude');
const FIXTURE_CHAT_JSON = path.join(HERE, 'fixtures', 'chat', 'conversations.json');

function makeTempDir(prefix = 'claude-wrapped-arabic-test-') {
  return fs.mkdtempSync(path.join(os.tmpdir(), prefix));
}

function runWrapped(args, configDir) {
  return spawnSync(process.execPath, [WRAPPED_SCRIPT, ...args], {
    cwd: ROOT,
    env: { ...process.env, CLAUDE_CONFIG_DIR: configDir },
    encoding: 'utf8',
  });
}

test('Test A: code history only with --name Test', () => {
  const outDir = makeTempDir();
  try {
    const res = runWrapped(
      ['--no-open', '--year', '2026', '--name', 'Test', '--out', outDir],
      FIXTURE_CLAUDE_DIR
    );
    assert.equal(res.status, 0, `expected exit 0, got ${res.status}\nstderr:\n${res.stderr}`);

    const jsonPath = path.join(outDir, 'claude-wrapped-arabic-2026.json');
    const htmlPath = path.join(outDir, 'claude-wrapped-arabic-2026.html');
    assert.equal(fs.existsSync(jsonPath), true, 'expected JSON output file to exist');
    assert.equal(fs.existsSync(htmlPath), true, 'expected HTML output file to exist');

    const data = JSON.parse(fs.readFileSync(jsonPath, 'utf8'));
    assert.equal(data.name, 'Test');
    assert.ok(data.totals.prompts >= 3, `expected totals.prompts >= 3, got ${data.totals.prompts}`);
    assert.equal(data.models[0]?.name, 'Opus 5.5');
    assert.ok(data.value.usd > 0, `expected value.usd > 0, got ${data.value.usd}`);
    assert.equal(typeof data.personality?.name, 'string');
    assert.ok(data.personality.name.length > 0, 'expected non-empty personality.name');
    assert.ok(data.skills.length >= 1, `expected skills.length >= 1, got ${data.skills.length}`);
    assert.ok(data.receipts.please >= 1, `expected receipts.please >= 1, got ${data.receipts.please}`);
    assert.ok(data.receipts.thanks >= 1, `expected receipts.thanks >= 1, got ${data.receipts.thanks}`);

    const html = fs.readFileSync(htmlPath, 'utf8');
    assert.equal(html.includes('__COMMUNITY_LOGO__'), false, 'HTML must not contain literal __COMMUNITY_LOGO__');
    assert.equal(html.includes('__FAVICON__'), false, 'HTML must not contain literal __FAVICON__');
    assert.equal(html.includes('/*__WRAPPED_DATA__*/null'), false, 'HTML must not contain literal /*__WRAPPED_DATA__*/null');
    for (const old of ['Wrapped مصر', 'Wrapped</bdi> مصر', 'ClaudeWrappedEgypt', 'claude-wrapped-egypt']) assert.equal(html.includes(old), false, `HTML must not contain the old name "${old}"`);

    if (fs.existsSync(path.join(ROOT, 'assets', 'fonts'))) {
      assert.equal(html.includes('fonts.googleapis.com'), false, 'HTML must not reference fonts.googleapis.com when local fonts are inlined');
    }
  } finally {
    fs.rmSync(outDir, { recursive: true, force: true });
  }
});

test('Test B: code history combined with --chat export', async (t) => {
  const outDir = makeTempDir();
  try {
    const res = runWrapped(
      ['--no-open', '--year', '2026', '--chat', FIXTURE_CHAT_JSON, '--out', outDir],
      FIXTURE_CLAUDE_DIR
    );
    assert.equal(res.status, 0, `expected exit 0, got ${res.status}\nstderr:\n${res.stderr}`);

    const jsonPath = path.join(outDir, 'claude-wrapped-arabic-2026.json');
    assert.equal(fs.existsSync(jsonPath), true, 'expected JSON output file to exist');

    const rawJson = fs.readFileSync(jsonPath, 'utf8');
    const data = JSON.parse(rawJson);

    assert.equal(data.totals.chats, 2);
    assert.ok(data.chat?.longest, 'expected chat.longest to exist');

    await t.test('no English labels in Arabic UI', () => {
      for (const forbidden of ['the Claude app', 'Claude app chats', 'Untitled chat']) {
        assert.equal(
          rawJson.includes(forbidden),
          false,
          `no English labels in Arabic UI: JSON should not contain "${forbidden}"`
        );
      }
    });
  } finally {
    fs.rmSync(outDir, { recursive: true, force: true });
  }
});

test('Test C: no --name produces null or a non-empty string', () => {
  const outDir = makeTempDir();
  try {
    const res = runWrapped(
      ['--no-open', '--year', '2026', '--out', outDir],
      FIXTURE_CLAUDE_DIR
    );
    assert.equal(res.status, 0, `expected exit 0, got ${res.status}\nstderr:\n${res.stderr}`);

    const jsonPath = path.join(outDir, 'claude-wrapped-arabic-2026.json');
    const data = JSON.parse(fs.readFileSync(jsonPath, 'utf8'));
    assert.ok(
      data.name === null || (typeof data.name === 'string' && data.name.length > 0),
      `expected name to be null or a non-empty string, got ${JSON.stringify(data.name)}`
    );
  } finally {
    fs.rmSync(outDir, { recursive: true, force: true });
  }
});

test('Test D: empty CLAUDE_CONFIG_DIR and no --chat exits with code 2', () => {
  const emptyConfigDir = makeTempDir('claude-wrapped-empty-config-');
  const outDir = makeTempDir();
  try {
    const res = runWrapped(
      ['--no-open', '--year', '2026', '--out', outDir],
      emptyConfigDir
    );
    assert.equal(res.status, 2, `expected exit 2, got ${res.status}\nstderr:\n${res.stderr}`);
  } finally {
    fs.rmSync(emptyConfigDir, { recursive: true, force: true });
    fs.rmSync(outDir, { recursive: true, force: true });
  }
});
