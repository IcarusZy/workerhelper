import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { cpSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const read = (...parts) => readFileSync(join(root, ...parts), 'utf8');
const frontmatter = /^---\r?\n([\s\S]*?)\r?\n---\r?\n/;
const guide = read('skills', 'using-workerhelper', 'SKILL.md').trim();
const skills = readdirSync(join(root, 'skills'), { withFileTypes: true })
  .filter(entry => entry.isDirectory()).map(entry => entry.name).sort();

test('Codex manifest discovers skills with matching names and single-line descriptions', () => {
  const manifest = JSON.parse(read('.codex-plugin', 'plugin.json'));
  assert.ok(skills.includes('worker-handoff'));
  assert.ok(skills.includes('worker-verify'));
  for (const name of skills) {
    const source = read(manifest.skills, name, 'SKILL.md');
    const metadata = source.match(frontmatter)?.[1];
    assert.equal(metadata?.match(/^name: (.+)$/m)?.[1], name);
    assert.match(metadata, /^description: \S.+$/m);
  }
  assert.ok(guide.includes('worker-handoff'));
  assert.ok(guide.includes('worker-verify'));
});

test('Claude SessionStart hook returns the bundled guide in the Claude field', t => {
  if (spawnSync('bash', ['--version']).status !== 0) return t.skip('Bash unavailable');
  const env = { ...process.env, CLAUDE_PLUGIN_ROOT: root, CURSOR_PLUGIN_ROOT: '', COPILOT_CLI: '' };
  const result = execFileSync('bash', ['hooks/run-hook.cmd', 'session-start'], { cwd: root, env });
  const { hookSpecificOutput } = JSON.parse(result);
  assert.equal(hookSpecificOutput.hookEventName, 'SessionStart');
  assert.ok(hookSpecificOutput.additionalContext.includes(guide));
});

test('OpenCode setup registers all skills and injects the guide only once per context', async t => {
  // Run the bundled entry point against a local stand-in for the plugin SDK.
  const dir = mkdtempSync(join(tmpdir(), 'workerhelper-plugin-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const stub = join(dir, 'node_modules/@opencode/plugin');
  mkdirSync(stub, { recursive: true });
  writeFileSync(join(stub, 'package.json'), '{"exports":"./index.mjs"}');
  writeFileSync(join(stub, 'index.mjs'), 'export const Plugin = { define: plugin => plugin };');
  cpSync(join(root, 'skills'), join(dir, 'skills'), { recursive: true });
  const entry = join(dir, '.opencode/plugins/workerhelper.mjs');
  mkdirSync(join(dir, '.opencode/plugins'), { recursive: true });
  writeFileSync(entry, read('.opencode/plugins/workerhelper.js'));
  const plugin = (await import(pathToFileURL(entry))).default;
  const registered = [];
  const hooks = new Map();
  await plugin.setup({
    skill: { transform: register => register({ add: skill => registered.push(skill) }) },
    session: { hook: (name, callback) => hooks.set(name, callback) },
  });
  assert.deepEqual(registered.map(skill => skill.id).sort(), skills);
  for (const id of ['worker-handoff', 'worker-verify']) {
    const skill = registered.find(entry => entry.id === id);
    assert.equal(skill.name, id);
    assert.ok(skill.description);
    assert.equal(skill.content, read('skills', id, 'SKILL.md'));
  }
  const event = { system: [] };
  await hooks.get('context')(event);
  await hooks.get('context')(event);
  assert.equal(event.system.length, 1);
  assert.ok(event.system[0].text.includes(guide.replace(frontmatter, '').trim()));
});
