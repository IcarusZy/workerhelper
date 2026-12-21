---
name: worker-sync
description: Sync changed or missing locations in a feature route map after implementation, or audit existing entries on request. Include confirmed gaps even without path changes. Archive only on explicit request.
---

# Route Sync

Keep `Entry`, `Core` and critical `Tests` useful for the next lookup. Store navigation facts only. Keep progress, decisions and handoffs in their task artifacts.

## When to Check

- Check after implementation when a feature, entry, core location or critical test is added, moved, replaced or removed. Also check stale routes, broken module links and **confirmed gaps** from `worker-lookup`. For example, a bug fix may reveal a missing controller and test even if neither path changed.
- Skip changes such as formatting or dependency updates when no relevant location changed or was newly confirmed.
- Do not write on read-only requests, analysis, handoff creation or inspection. An audit alone reports findings. Explicit requests to add, update or repair routes can proceed without implementation.

## Workflow

1. Read `docs/workerhelper/feature-routes.md` or the existing `feature-routes/` index (`index.md` or `README.md`) and relevant modules. If the map is absent, use `worker-init` for a task-scoped map when writing is allowed and there are verified locations. Avoid initializing an unrelated project.
2. Compare the map to current files read for the task, including paths verified outside the diff. Use lookup results, actual changes and test evidence. Treat plans and handoffs as leads only. An absent map entry or an unscanned module proves nothing about deletion.
3. Decide by location:
   - Already accurate → leave it alone. No confirmed changes or gaps → report why, no writes.
   - Confirmed addition or correction → merge into the matching feature or add a verified feature. Fill missing locations **even when the path itself did not change**. Avoid duplicate entries. A new feature needs a confirmed entry or core location.
   - Unconfirmed → omit guesses and report uncertainty. If verification failed or implementation is incomplete, sync only independently confirmed facts and flag remaining gaps as `partial` or `uncertain`.
4. For verified deprecations, note the replacement if known. Remove obsolete locations only after confirming removal or replacement in code. Only move entries to `feature-routes-archive.md` when the user explicitly requests archiving.
5. Preserve existing format, notes, inventory scope and unrelated entries. In directory mode, add a module file only for a newly confirmed module and update the active index's affected links and recorded counts. A normal sync never upgrades `progressive` to `full` or requires migration of an older map.
6. Report the changed paths, confirmed additions and any unresolved gaps.

## Output Format

```md
# Route Sync Summary

## Result
- Updated / No update needed / partial / uncertain

## Added Feature Routes
- None / ...

## Modified Feature Routes
- None / ...

## Deprecated or Removed
- None / ...

## File Location Changes
- None / ...

## Structural Adjustments
- None / Added module index / Entries moved into module / Directory index updated / ...

## Unconfirmed Content
- None / ...

## Follow-up Recommendations
- None / Recommend manual confirmation / Recommend running worker-sync audit mode again ...
```

## Audit Mode

When the user requests checking whether the route map is outdated, perform a lightweight audit first. By default, only check modules related to the current task; only check all feature location entries one by one when the user explicitly requests a comprehensive audit or full check:

1. Whether files referenced in `Core` exist.
2. Whether the locations described in `Entry` still match the code.
3. Whether files referenced in `Tests` exist and are still the critical test or verification entry points for that feature.
4. Whether any critical test entry migrations, renames, or deletions have occurred but are not reflected in the route map.
5. Whether any features have been deleted or migrated but are not reflected in the route map.
6. Whether each entry contains at least one entry or core code location usable for next-time location lookup.
7. When the number of entries is large or module boundaries are clear, whether there is a lack of module index causing location difficulty.

If all pass, report "No update needed" for the audited scope. Otherwise list missing or stale locations and evidence. Only apply confirmed corrections when the user requested repairs. To inventory previously unexamined modules across the project on explicit request, use `worker-init` in full mode.
