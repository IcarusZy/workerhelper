// Run from a trusted checkout root. Output is local evidence, never a sync verdict.
import { execFileSync } from 'node:child_process';
import { dirname } from 'node:path';

const env = Object.fromEntries(Object.entries(process.env).filter(([key]) => !/^GIT_/i.test(key)));
Object.assign(env, {
  GIT_CEILING_DIRECTORIES: dirname(process.cwd()),
  GIT_ALLOW_PROTOCOL: '',
  GIT_NO_LAZY_FETCH: '1',
  GIT_OPTIONAL_LOCKS: '0',
  GIT_NO_REPLACE_OBJECTS: '1',
});

function git(args, allowedFailures = []) {
  try {
    return execFileSync('git', ['-c', 'core.fsmonitor=false', ...args], {
      env, stdio: ['ignore', 'pipe', 'ignore'], encoding: 'utf8', maxBuffer: 16 * 1024 * 1024,
    });
  } catch (error) {
    if (allowedFailures.includes(error.status)) return null;
    throw error;
  }
}

const records = output => output.split('\0').filter(Boolean);

function compare(base, head) {
  if (!head || base.length !== head.length || git(['cat-file', '-t', base], [128])?.trim() !== 'commit') {
    return { relation: 'unavailable', paths: null };
  }
  if (base === head) return { relation: 'same', paths: [] };
  const common = git(['merge-base', base, head], [1])?.trim();
  const relation = common === base ? 'ahead' : common === head ? 'behind' : common ? 'diverged' : 'unknown';
  const paths = records(git(['diff', '--no-ext-diff', '--no-textconv', '--no-renames',
    '--name-only', '-z', base, head, '--']));
  return { relation, paths };
}

function inspect(base) {
  if (git(['rev-parse', '--is-inside-work-tree', '--show-prefix']).trim() !== 'true') {
    throw new Error('Expected a worktree root');
  }
  // Status may invoke a clean/process filter, even though no files are being staged.
  const keys = git(['config', '-z', '--name-only', '--get-regexp', '^filter\\..*\\.(clean|process)$'], [1]);
  const filters = new Set(records(keys ?? '').map(key => key.slice(0, key.lastIndexOf('.'))));
  const options = [];
  for (const filter of filters) {
    if (filter.includes('=')) throw new Error('Unsupported filter');
    options.push('-c', filter + '.clean=', '-c', filter + '.process=', '-c', filter + '.required=false');
  }
  const branch = git(['symbolic-ref', '--short', '-q', 'HEAD'], [1])?.trim() ?? null;
  const head = git(['rev-parse', '--verify', '-q', 'HEAD'], [1])?.trim() ?? null;
  const changes = records(git([...options, 'status', '--porcelain=v1', '-z', '--no-renames',
    '--untracked-files=all', '--ignore-submodules=dirty']))
    .map(record => ({ xy: record.slice(0, 2), path: record.slice(3) }));
  const result = { branch, head, changes };
  if (filters.size) result.filtersDisabled = true;
  if (base) result.comparison = compare(base.toLowerCase(), head);
  return result;
}

const args = process.argv.slice(2);
if (args.length > 1 || (args.length && !/^(?:[a-f0-9]{40}|[a-f0-9]{64})$/i.test(args[0]))) {
  console.log(JSON.stringify({ error: 'invalid-base' }));
  process.exitCode = 1;
} else {
  try {
    console.log(JSON.stringify(inspect(args[0])));
  } catch {
    console.log(JSON.stringify({ error: 'workspace-unavailable' }));
    process.exitCode = 1;
  }
}
