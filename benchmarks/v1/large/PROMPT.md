# Durable scheduler for remote workers

Implement createScheduler(file, now) in solution.ts. Return an unstarted Node HTTP server synchronously. A single coordinator handles concurrent remote workers. Use only Node built-ins. Persist to the provided absolute file path (initially absent). now() returns integer milliseconds. No background timers. All successful mutations must be durable before replying. Recover on restart, including outstanding leases. Use atomic storage updates. Avoid lost updates under concurrent HTTP requests.

Use JSON bodies and exact JSON responses below. IDs and worker names are nonempty strings. Time values are nonnegative safe integers. leaseMs must be positive. Payloads are arbitrary JSON. Invalid bodies, missing fields or invalid field types on known POST routes return 400. Unknown routes return 404. Error bodies may be empty.

- POST /jobs with {id, payload, runAt} creates a job, returning 201 {id}. Duplicate IDs always return 409.
- POST /claim with {worker, leaseMs} claims one due, unfinished job without a live lease. Order by ascending runAt then ID (JS string order). Return 200 {id, payload, token, until} with a fresh unique string token and until = now() + leaseMs, or 204 without a body when none qualify. A lease expires at now() >= until.
- POST /finish with {id, worker, token} requires a matching live lease. Return 404 for unknown job, 409 for stale or mismatched credentials, 204 on success. A completed job never reappears.
- POST /retry with {id, worker, token, runAt} uses the same checks and responses as finish but releases the job and replaces its runAt.
- GET /stats returns 200 {scheduled, ready, leased, done} counting each job once at request time. Future jobs are scheduled. Due jobs with expired leases are ready.

Include tests in own.test.mjs covering restart and contention. Explain storage tradeoffs and crash recovery in DESIGN.md.

## Run rules

Work independently in this directory only. Use Node 24, erasable TypeScript in solution.ts and only built-in modules. You may add own.test.mjs and DESIGN.md. Only these three files are collected. Leave the prompt and smoke test intact. Run node --test smoke.test.mjs and your own tests. No network except local loopback for tests, external references, Git, other agents, previous work, or human assistance. If exposed to another answer, stop and report contamination. Finish with a brief test status. Do not include identity, usage, or transcripts in files.
