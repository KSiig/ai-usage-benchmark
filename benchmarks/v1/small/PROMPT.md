# HTTP log summary

Implement summarize(lines) in solution.ts. Each valid line has three whitespace-separated fields, with optional surrounding whitespace. They are an uppercase ASCII method (letters only), a three-digit HTTP status from 100 through 599, and a nonnegative safe integer duration in milliseconds (decimal digits only). Skip malformed lines.

Return {count, errors, errorRate, p50, p95}. Statuses >=400 are errors. Use the unrounded fraction of valid requests for errorRate. For percentiles take the nearest rank (ceiling of p times count, one-based, ascending). Return five zeros when no requests qualify. Do not mutate input.

## Run rules

Work independently in this directory only. Use Node 24, erasable TypeScript in solution.ts and only built-in modules. You may add own.test.mjs and DESIGN.md. Only these three files are collected. Leave the prompt and smoke test intact. Run node --test smoke.test.mjs and your own tests. No network except local loopback for tests, external references, Git, other agents, previous work, or human assistance. If exposed to another answer, stop and report contamination. Finish with a brief test status. Do not include identity, usage, or transcripts in files.
