import assert from 'node:assert/strict';
import { spawnSync, execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

const script = fileURLToPath(new URL('../skills/worker-handoff/scripts/workspace.mjs', import.meta.url));

function fixture(t) {
  const office = mkdtempSync(join(tmpdir(), 'workerhelper-'));
  t.after(() => rmSync(office, { recursive: true, force: true }));
  const env = Object.fromEntries(Object.entries(process.env).filter(([key]) => !key.startsWith('GIT_')));
  Object.assign(env, { HOME: office, GIT_CONFIG_NOSYSTEM: '1', GIT_CEILING_DIRECTORIES: tmpdir() });
  const git = (cwd, ...args) => execFileSync('git',
    ['-c', 'user.name=Example', '-c', 'user.email=demo@example.invalid', ...args],
    { cwd, env, encoding: 'utf8' }).trim();
  const check = (cwd, args = [], status = 0, overrides = {}) => {
    const result = spawnSync(process.execPath, [script, ...args],
      { cwd, env: { ...env, ...overrides }, encoding: 'utf8' });
    assert.equal(result.status, status, result.stderr || result.stdout);
    assert.equal(result.stderr, '');
    return JSON.parse(result.stdout);
  };
  return { office, git, check };
}

test('two workspaces distinguish local drafts, changed commits and unavailable history', t => {
  const { office, git, check } = fixture(t);
  const home = mkdtempSync(join(tmpdir(), 'workerhelper-'));
  t.after(() => rmSync(home, { recursive: true, force: true }));
  git(office, 'init', '-q', '--template=');
  writeFileSync(join(office, 'order.js'), 'original');
  git(office, 'add', 'order.js');
  git(office, 'commit', '-qm', 'initial');
  const base = git(office, 'rev-parse', 'HEAD');
  git(office, 'clone', '--quiet', '--local', '--no-hardlinks', '.', home);

  const name = process.platform === 'win32' ? '草稿 file' : '草稿\n file';
  writeFileSync(join(office, name), 'sensitive draft');
  writeFileSync(join(office, 'order.js'), 'sensitive edit');
  const index = readFileSync(join(office, '.git/index'));
  const sent = check(office);
  assert.equal(sent.branch, git(office, 'branch', '--show-current'));
  assert.equal(sent.head, base);
  assert.deepEqual(sent.changes, [{ xy: ' M', path: 'order.js' }, { xy: '??', path: name }]);
  assert.ok(!JSON.stringify(sent).includes('sensitive'));
  assert.deepEqual(readFileSync(join(office, '.git/index')), index);
  const received = check(home, [base]);
  assert.deepEqual(received.comparison, { relation: 'same', paths: [] });
  assert.deepEqual(received.changes, []);

  git(office, 'commit', '-qam', 'office edit');
  const work = check(office, [base]);
  assert.deepEqual(work.comparison, { relation: 'ahead', paths: ['order.js'] });
  assert.deepEqual(check(home, [work.head]).comparison, { relation: 'unavailable', paths: null });
  git(home, 'fetch', '-q', 'origin');
  assert.equal(check(home, [work.head]).comparison.relation, 'behind');
  writeFileSync(join(home, 'other.js'), 'new work');
  git(home, 'add', 'other.js');
  assert.deepEqual(check(home).changes, [{ xy: 'A ', path: 'other.js' }]);
  git(home, 'commit', '-qm', 'other edit');
  assert.deepEqual(check(home, [work.head]).comparison, {
    relation: 'diverged', paths: ['order.js', 'other.js'],
  });
  git(home, 'switch', '--quiet', '--detach');
  assert.equal(check(home).branch, null);
});

test('rejects arbitrary revisions, missing Git and non-repositories without echoing input', t => {
  const { office, git, check } = fixture(t);
  assert.ok(check(office, [], 1).error);
  assert.ok(check(office, [], 1, { PATH: '' }).error);
  git(office, 'init', '-q', '--template=');
  assert.equal(check(office).head, null);
  for (const args of [['--help'], ['HEAD'], ['deadbeef'], ['a'.repeat(40), '; echo secret']]) {
    assert.deepEqual(check(office, args, 1), { error: 'invalid-base' });
  }
});

test('does not invoke repository-configured helpers while inspecting changes', t => {
  const { office, git, check } = fixture(t);
  git(office, 'init', '-q', '--template=');
  writeFileSync(join(office, '.gitattributes'), '*.js filter=sample\n');
  writeFileSync(join(office, 'file.js'), 'original');
  git(office, 'add', '.');
  git(office, 'commit', '-qm', 'initial');
  git(office, 'config', 'filter.sample.clean', 'echo clean > touched; cat');
  git(office, 'config', 'core.fsmonitor', 'echo monitor > touched');
  writeFileSync(join(office, 'file.js'), 'editing');
  assert.deepEqual(check(office).changes, [{ xy: ' M', path: 'file.js' }]);
  assert.equal(existsSync(join(office, 'touched')), false);
});
