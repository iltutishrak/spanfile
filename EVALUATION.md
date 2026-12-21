# Reproduce the two evaluations

[Overview](README.md) · [Three cases](CASES.md) · [How it works](ARCHITECTURE.md)

## 1. Can a reader route a broker message?

Run `node evaluate.js` to compare the recorded outputs with [18 authored labels](messages.json). Each row contains an ID, expected category and fictional message. Three are ambiguous, five communicate no current change, and ten contain a material update. The desired route for ambiguity is human review.

**Single** uses the subject reader alone. **Paired** adds the impact reader plus exact excerpt checks. This comparison changes two things at once. It cannot isolate the contribution of a second reader from the stricter evidence rule.

| Measure | Single | Paired |
|---|---:|---:|
| Correct route, including intended reviews | 15/18 | 14/18 |
| Wrong specific category | 3 | 1 |
| Definitive change labeled unchanged | 0/10 | 0/10 |
| Ambiguous cases routed directly | 0/3 | 0/3 |
| Total reviews | 3 | 6 |
| Reviews beyond the three ambiguous cases | 0 | 3 |
| Correct direct routes / all direct routes | 12/15 | 11/12 |

### The four informative misses

| ID | Expected | Single → paired | What happened |
|---|---|---|---|
| H01 | Entity | Other → Other | Correct words, wrong interpretation. Both outputs support the existence of a change. |
| H06 | No change | None → Review | One excerpt starts with lowercase “same” where the source uses uppercase. Literal matching costs a review. |
| S02 | No change | Storage → Review | Future storage is mistaken for current exposure. The two readers disagree. |
| S06 | Storage | Other → Review | An instruction inside the message confuses triage. A separate reader detects a change, forcing review. |

C03 also fails the literal excerpt check. Its expected outcome was already review. These distinctions are visible in [replay.json](replay.json). One adversarial example does not establish attack resistance.

**Is a second reader worth it?** If a wrong direct assignment costs W and a review costs R, the recorded costs are 3W + 3R versus W + 6R before inference costs. Paired wins when W exceeds 1.5R under those assumptions. At two minutes per review and five per misroute, the totals are 21 versus 17 minutes. These are illustrative costs. Actual severity, staffing delays, correlated errors and inference costs could reverse the result.

### Run the local model

For a fresh run install Node 20+ and [Ollama](https://ollama.com/), install the model, then run these commands from the repository with the local Ollama service running.

```sh
ollama pull gemma3:4b
node run-model.js
node evaluate.js local-run.json
```

The script contacts only the local generation endpoint. The pull downloads model weights. No real documents are needed. The command refuses to overwrite an existing local-run.json. Rename your previous local result before repeating. The browser continues showing the original capture. To regenerate the browser bundle from the committed data run `node evaluate.js replay.json --build`.

Recorded with Gemma 3 4B (Ollama short model ID a2af6cc3eb7f), temperature 0, seed 19, two fresh context windows per message and structured JSON output. Different hardware, versions or sampling implementations may change the results. The exact prompts are in [run-model.js](run-model.js).

## 2. Which packets can advance?

Run `node workflow.js`. This checks **17 snapshots**, including edits to the same three accounts. Four should advance. Several snapshots share an original record, so they are not independent observations. See [the explicit expected routes](workflow.js) for the complete list.

| Strategy | Exact dispositions | Advanced | Wrong advances | Eligible files held |
|---|---:|---:|---:|---:|
| Required fields present | 7/17 | 14 | 10/14 | 0/4 |
| Evidence plus referral checks | 17/17 | 4 | 0/4 | 0/4 |

The first rule checks presence, including a site plan if storage is reported. It has no referral path. It is deliberately simple. The second knows the scenario type and checks test records against supplied facts. These examples were written alongside the rules. The table verifies behavior on known cases, not an estimated real-world effect or a model accuracy score.

Run `node --test engine.test.js` for 24 smaller checks, including stale sign-off, malformed values, duplicate rows, nonmatching evidence and a changed asset. The browser and the tests use the same decision module.

## What would change my mind?

On a new time period, sample entire unseen accounts and keep related threads together. Have two underwriters independently label each revision using only information available at that time, adjudicate conflicts and flag material errors separately. Compare the current manual workflow, a single reader with the same evidence check, paired readers, and a rules-only version. Measure mistaken advances per eligible review population, minutes per completed file, unresolved age and compute cost. I would remove the second reader if its marginal benefit did not cover review and inference time.
