---
name: verify-slice
description: Run before declaring any implementation task done.
  Use when finishing a slice, before opening a PR, or when the
  owner asks for verification evidence.
---

1. Run `npm run build` and capture exact output.
2. If tests exist, run them and capture output. If no test framework is configured, state that explicitly.
3. Check: did you modify any file outside the task scope?
4. Check: does the diff add any new table without RLS policies?
5. Report: build result, test result, scope check, RLS check.

Do not declare done until all checks pass or gaps are reported.
