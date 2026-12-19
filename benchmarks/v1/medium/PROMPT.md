# In-memory job queue

Implement Queue in solution.ts. Inputs are valid. The constructor takes a positive integer concurrency limit and an optional async sleep(ms) function defaulting to a real timer.

add(id, work, priority = 0, retries = 0) immediately returns a promise for the eventual result of work(). Reject duplicate active IDs with Error('duplicate'). Allow reuse after settlement. Begin dispatch in a microtask so same-turn additions compete. Take highest numeric priority first and break ties by original submission order. Never exceed the concurrency limit. Running jobs are never preempted.

Treat synchronous throws and rejected promises alike. After failure wait 10, 20, 40, ... milliseconds using sleep before becoming eligible again, up to retries extra attempts. Waiting releases the slot. Propagate the final error unchanged. Assume sleep always resolves.

cancel(id) synchronously returns true only for queued or sleeping jobs, rejects their promise with Error('cancelled') and prevents future attempts. A stale timer must never affect a reused ID. Return false for running or unknown IDs.

## Run rules

Work independently in this directory only. Use Node 24, erasable TypeScript in solution.ts and only built-in modules. You may add own.test.mjs and DESIGN.md. Only these three files are collected. Leave the prompt and smoke test intact. Run node --test smoke.test.mjs and your own tests. No network except local loopback for tests, external references, Git, other agents, previous work, or human assistance. If exposed to another answer, stop and report contamination. Finish with a brief test status. Do not include identity, usage, or transcripts in files.
