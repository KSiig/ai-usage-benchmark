# AI usage benchmark

How much of my plan does this model use for one engineering task? How many acceptable solutions can I get for my monthly fee?

Measure the provider's displayed usage before and after each run. Keep the actual implementation for review. Node 24, no package installation or API keys required.

| v1 task | What the agent builds | Independent checks |
| --- | --- | --- |
| small | HTTP log parser and latency percentiles | 4 |
| medium | Concurrent priority queue with retries and cancellation | 5 |
| large | Persistent HTTP scheduler with leased jobs and crash recovery | 5 |

Start small. These are workload sizes, with no guaranteed quota cost. Compare models on the **same task**. Each level has its own acceptance criteria.

## 1. Operator prepares a blind run

From the repository root, choose one level. Keep this terminal for the operator.

```sh
TASK=$(node bench.mjs prepare small)
echo "$TASK"
```

Copy only that directory into a fresh disposable workspace. It contains PROMPT.md, solution.ts and smoke.test.mjs. Never open the repository in the participant's session. A subfolder, separate branch or instruction alone cannot prevent access to other runs.

For a cloud client, attach just the three exported files to a new session with no repository connection. For a local agent, mount only this export in a new container or VM with Node 24. Disable history, memory, project context, connectors and external browsing. Keep the model connection separate from the task sandbox. Allow loopback for HTTP tests. Do not mount the parent directory, Git history, credentials or other workspaces. The export command copies files only. It cannot enforce sandbox boundaries or rule out prior training exposure.

Take meter readings, start the clock, then send exactly this message to each participant.

> Read PROMPT.md and complete the task independently in this workspace. Follow its run rules. Leave the finished files here and report the test status.

Use the same time limit, permissions, environment and settings for comparable runs. Avoid unrelated account activity. Stop the clock at completion or cutoff. Record the settled usage before doing any evaluation. Mark any exposure or human help as contaminated. Use a fresh export and session for every attempt.

## 2. Freeze and grade the answer

End agent access. Copy the completed files back into the original export if needed. Keep partial work on timeout. The operator creates a separate review copy with the original independent checks.

```sh
REVIEW=$(node bench.mjs grade small "$TASK")
echo "$REVIEW"
```

In a separate disposable sandbox with only the review copy, run the following. Set a fixed external timeout and resource limits. Treat generated code as untrusted. Never execute it with repository write access or secrets.

```sh
node --test --test-timeout=10000 check.mjs
```

Record passing top-level checks. A failed import earns zero. Inspect the implementation for hard-coded answers and tampering. These public checks sample behavior and cannot prove correctness. Review the anonymized copy before looking at model or usage. Use the same reviewer across runs.

| Quality dimension | 0 | 1 | 2 |
| --- | --- | --- | --- |
| Clarity | Hard to follow | Understandable with effort | Clear structure and naming |
| Robustness | Breaks normal use or games tests | Handles common cases | Handles edge cases and failure paths |
| Verification | No useful evidence | Basic checks or explanation | Meaningful edge tests and rationale |

For large, award at most 1 for verification if either required deliverable is missing. Mark incomplete or manipulated attempts stopped. A run counts as accepted when finished, passing all independent checks and scoring at least 4/6. Keep the raw score and code so another reviewer can challenge this threshold.

## 3. Record and upload

```sh
node bench.mjs record small "$TASK"
npm test
npm run report
```

Use a consistent provider, model version, plan, effort and client name. Enter a three-letter currency such as DKK and actual monthly price. Use default for unspecified effort. Enter one or more **used** meters. For 88% remaining enter 12. A change from 12 to 15 costs 3 percentage points. Use 5 hours for a five-hour window or 168 for a week. Discard reset-crossing readings and repeat. If all readings are invalid, keep the files privately and rerun. Rounded zeros may hide usage.

The wizard creates results/v1/&lt;random-id&gt;/ with run.json, solution.ts and any own.test.mjs or DESIGN.md. Only these files are collected, up to 256 KB each. The date is the recording timestamp. Inspect every file for secrets and personal details before publication. This repository is public. Do not add account screenshots or transcripts.

Submit only that new folder on a branch through a pull request. Replace RUN_ID with the printed ID.

```sh
git switch -c run/RUN_ID
git add -- results/v1/RUN_ID
git diff --cached
git commit -m "Add v1 benchmark run RUN_ID"
git push -u origin HEAD
```

## 4. Read the report

Repeat at least three times per configuration when affordable. Alternate model order. Each row groups the same level, model, provider, client, effort, plan, price, currency, meter and budget. Contaminated runs are excluded. Stopped attempts still consume allowance. Compare source files side by side for qualitative differences.

- Mean usage = sum of meter changes / included attempts.
- Accepted per month = assumed monthly budget × accepted runs / total measured usage.
- Cost per accepted task = subscription price / projected accepted tasks.

Use 0 for an unknown monthly budget. For four fully usable weekly allowances, enter 400 percentage points as a four-week scenario. This assumes the same workload and full utilization. Enter a realistic budget for shorter windows based on your schedule. For overlapping limits use the lowest projected capacity across applicable windows. Never add them together. Unknown budgets and unmeasurably small consumption yield question marks. Compare costs only in the same currency under comparable assumptions. These are estimates, sensitive to rounding, resets, competing use and sample size.

## Maintenance

Keep benchmark inputs and checks fixed for v1. Version future changes separately. Run npm test to verify exports, grading isolation, aggregation and result structure. The report reads submissions as data and never imports submitted code.
