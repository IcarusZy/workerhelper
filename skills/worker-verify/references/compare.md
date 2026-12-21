# Compare checks locally

For larger runs, feed one normalized JSON object on standard input to [compare.mjs](../scripts/compare.mjs). Resolve `<skill-dir>` to the installed `worker-verify` directory. The optional tool reads no project files and runs no tests. Without Node.js, compare the observations manually.

```sh
node "<skill-dir>/scripts/compare.mjs" <<'JSON'
{
  "comparable": true,
  "baseline": [
    {"id":"S1.rows","status":"fail","symptom":"missing-row"},
    {"id":"S1.quota","status":"pass"}
  ],
  "current": [
    {"id":"S1.rows","status":"fail","symptom":"missing-row"},
    {"id":"S1.quota","status":"fail","symptom":"decremented"}
  ]
}
JSON
```

- Supply `current`. Omit `baseline` when unavailable. An empty array means a known run with no cases. Set `comparable` to `true` only after checking conditions and assertions for the entire group. Split mixed groups or leave comparability unknown.
- Use a unique, stable `id` per check in each run and `status` of `pass`, `fail` or `skip`. For failures only, optionally include a `symptom` identifying the observed mismatch. IDs and symptoms use 1–64 ASCII letters, digits, dots, underscores or hyphens, starting with a letter or digit. Use redacted labels. Omit all other fields.

Output rows contain `id`, `before`, `after` (absent results are `null`) and `change`. The sample yields `same-failure` for rows and `new-failure` for quota. Other comparable results include `changed-failure`, `now-passing` and `still-passing`.

Inspect gaps separately. `no-baseline`, `missing`, `added`, `skipped`, `incomparable` and `uncertain` cannot establish regression or recovery. Check both statuses even when only one gap is labeled. Two failures without both symptom labels leave the comparison uncertain.

Exit 0 means the comparison ran. Judge acceptance from the actual evidence. Exit 2 (`invalid-input`) requires correcting the input or comparing manually.
