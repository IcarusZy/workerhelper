// Compare normalized, redacted observations. The caller checks the run conditions.
import { readFileSync } from 'node:fs';

const label = value => typeof value === 'string' && /^[A-Za-z0-9][A-Za-z0-9._-]{0,63}$/.test(value);
const fields = (value, allowed) => value && typeof value === 'object' && !Array.isArray(value)
  && Object.keys(value).every(key => allowed.includes(key));

function index(rows) {
  if (!Array.isArray(rows)) throw new Error();
  const checks = new Map();
  for (const row of rows) {
    if (!fields(row, ['id', 'status', 'symptom'])) throw new Error();
    const { id, status, symptom } = row;
    if (!label(id) || checks.has(id) || !['pass', 'fail', 'skip'].includes(status)) throw new Error();
    if (symptom !== undefined && (status !== 'fail' || !label(symptom))) throw new Error();
    checks.set(id, row);
  }
  return checks;
}

function classify(before, after, comparable) {
  if (!after) return 'missing';
  if (after.status === 'skip') return 'skipped';
  if (!comparable) return 'incomparable';
  if (!before) return 'added';
  if (before.status === 'skip') return 'uncertain';
  if (after.status === 'pass') return before.status === 'pass' ? 'still-passing' : 'now-passing';
  if (before.status === 'pass') return 'new-failure';
  if (!before.symptom || !after.symptom) return 'uncertain';
  return before.symptom === after.symptom ? 'same-failure' : 'changed-failure';
}

function compare(input) {
  if (!fields(input, ['baseline', 'current', 'comparable'])) throw new Error();
  const { baseline, current, comparable = false } = input;
  if (typeof comparable !== 'boolean') throw new Error();
  const previous = baseline === undefined ? new Map() : index(baseline);
  const latest = index(current);
  const ids = new Set([...previous.keys(), ...latest.keys()]);
  return [...ids].map(id => {
    const before = previous.get(id);
    const after = latest.get(id);
    return {
      id, before: before?.status ?? null, after: after?.status ?? null,
      change: baseline === undefined ? 'no-baseline' : classify(before, after, comparable),
    };
  });
}

try {
  if (process.argv.length !== 2) throw new Error();
  const input = JSON.parse(readFileSync(0, 'utf8'));
  console.log(JSON.stringify(compare(input)));
} catch {
  // JSON parser errors can contain fragments of the original input.
  console.log(JSON.stringify({ error: 'invalid-input' }));
  process.exitCode = 2;
}
