import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

const script = fileURLToPath(new URL('../skills/worker-verify/scripts/compare.mjs', import.meta.url));

function run(input, status = 0, args = []) {
  const result = spawnSync(process.execPath, [script, ...args], {
    input: typeof input === 'string' ? input : JSON.stringify(input), encoding: 'utf8',
  });
  assert.equal(result.status, status, result.stderr);
  assert.equal(result.stderr, '');
  return JSON.parse(result.stdout);
}

test('compares by ID even when order changes and failure counts match', () => {
  const baseline = [
    { id: 'S1', status: 'pass' },
    { id: 'S2', status: 'fail', symptom: 'missing-hold' },
    { id: 'S3', status: 'fail', symptom: 'private-code' },
    { id: 'S4', status: 'fail', symptom: 'forbidden' },
  ];
  const current = [
    { id: 'S4', status: 'fail', symptom: 'timeout' },
    { id: 'S1', status: 'fail', symptom: 'unexpected-write' },
    { id: 'S2', status: 'pass' },
    baseline[2],
  ];
  assert.deepEqual(run({ baseline, current, comparable: true }), [
    { id: 'S1', before: 'pass', after: 'fail', change: 'new-failure' },
    { id: 'S2', before: 'fail', after: 'pass', change: 'now-passing' },
    { id: 'S3', before: 'fail', after: 'fail', change: 'same-failure' },
    { id: 'S4', before: 'fail', after: 'fail', change: 'changed-failure' },
  ]);
});

test('leaves the comparison uncertain when symptom or baseline evidence is incomplete', () => {
  const baseline = [
    { id: 'S1', status: 'fail' },
    { id: 'S2', status: 'fail', symptom: 'forbidden' },
    { id: 'S3', status: 'skip' },
    { id: 'S4', status: 'skip' },
    { id: 'S5', status: 'fail' },
  ];
  const current = [
    { id: 'S1', status: 'fail', symptom: 'forbidden' },
    { id: 'S2', status: 'fail' },
    { id: 'S3', status: 'fail' },
    { id: 'S4', status: 'pass' },
    { id: 'S5', status: 'fail' },
  ];
  assert.deepEqual(run({ baseline, current, comparable: true }).map(row => row.change),
    ['uncertain', 'uncertain', 'uncertain', 'uncertain', 'uncertain']);
});

test('reports missing, skipped and additional checks separately, including empty runs', () => {
  const baseline = [{ id: 'A', status: 'pass' }, { id: 'B', status: 'fail' }, { id: 'C', status: 'pass' }];
  const current = [baseline[0], { id: 'B', status: 'skip' }, { id: 'D', status: 'fail' }];
  assert.deepEqual(run({ baseline, current, comparable: true }), [
    { id: 'A', before: 'pass', after: 'pass', change: 'still-passing' },
    { id: 'B', before: 'fail', after: 'skip', change: 'skipped' },
    { id: 'C', before: 'pass', after: null, change: 'missing' },
    { id: 'D', before: null, after: 'fail', change: 'added' },
  ]);
  assert.deepEqual(run({ baseline, current: [] }).map(row => row.change), ['missing', 'missing', 'missing']);
  assert.deepEqual(run({ baseline: [], current: [] }), []);
});

test('keeps current evidence without attributing failures under unknown or different conditions', () => {
  const baseline = [{ id: 'S1', status: 'pass' }, { id: 'S2', status: 'fail', symptom: 'timeout' }];
  const current = [{ id: 'S1', status: 'fail' }, baseline[1], { id: 'S3', status: 'fail' }];
  for (const comparable of [false, undefined]) {
    assert.deepEqual(run({ baseline, current, comparable }).map(row => row.change),
      ['incomparable', 'incomparable', 'incomparable']);
  }
  assert.deepEqual(run({ current: [current[0]], comparable: true }), [
    { id: 'S1', before: null, after: 'fail', change: 'no-baseline' },
  ]);
});

test('rejects invalid or ambiguous input without echoing any of it', () => {
  const row = { id: 'S1', status: 'pass' };
  for (const input of [
    'private text', {}, { current: null }, { current: [], baseline: null },
    { current: [row, row] }, { current: [], baseline: [row, row] },
    { current: [], comparable: 'true' }, { current: [], command: 'private' },
    { current: [{ ...row, id: '' }] }, { current: [{ ...row, id: 'private text' }] },
    { current: [{ ...row, id: 'S'.repeat(65) }] }, { current: [{ ...row, status: 'unknown' }] },
    { current: [{ ...row, log: 'private' }] }, { current: [{ ...row, symptom: 'private' }] },
    { current: [{ id: 'S1', status: 'fail', symptom: '' }] },
    { current: [{ id: 'S1', status: 'fail', symptom: 'private text' }] },
  ]) {
    assert.deepEqual(run(input, 2), { error: 'invalid-input' });
  }
  assert.deepEqual(run({ current: [] }, 2, ['private']), { error: 'invalid-input' });
});
