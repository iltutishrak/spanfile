# Spanfile
### What happens when a broker changes a submission after an underwriter checked it?

A concrete contractor reported **$3.2 million** in payroll. A follow-up adds a crew and moves the total to **$3.6 million**. Every field is filled in. The attached rows still add up to the old number.

Spanfile reopens the review, shows the $400,000 difference and drafts a specific request for the missing records. Only a person can mark the corrected file checked for pricing. A change to the file clears that mark.

[**Open the interactive desk**](https://iltutishrak.github.io/spanfile/) · [Walk through three files](CASES.md) · [How it works](ARCHITECTURE.md) · [Reproduce the results](EVALUATION.md)

[Watch the narrated demo · 1 min 38 sec](https://iltutishrak.github.io/spanfile/walkthrough.mp4) · [Download the step-by-step build guide](https://iltutishrak.github.io/spanfile/build-guide.pdf)

![The submission desk flags a $400,000 payroll gap and drafts a request for revised records.](preview.png)

## Try it in a minute

Open the demo or download the repository and double-click `index.html`. No account, install, or model download is required for the recorded run.

1. Choose **Alder Formworks**. Select **Original** and **Mark checked for pricing**.
2. Open the broker revision. Watch sign-off expire. Compare the new total with the two payroll rows. Read both agents’ evidence.
3. Click **Receive revised records**. The forming crew now accounts for $800,000. Check the new version.
4. On **Mesa Two Solar**, receive the records again. Everything matches, yet a specialist still needs to review the battery installation.
5. Open **Agent trace**. Remove one reader or substitute an unsupported excerpt. Watch the coordinator switch to review. These are simulations on a copy of the response.
6. Open **Model audit** and expand H01. Both agents quote real words. The specialist still assigns the wrong category.

## Where this fits

For a commercial underwriting team, the fragile moment is often the second email. Someone has to notice what changed, find the previous assumption, identify the right document and decide whose judgment is needed. This prototype keeps that evidence together in a single handoff. An export includes the facts, conflicting sources, model excerpts, rules version, decision and local review history.

Two roles run separately on the same local Gemma 3 4B model. One detects a change. The other classifies it. A deterministic coordinator checks their excerpts, reconciles the documents and enforces the referral rules. The website replays the recorded responses. Each case has pre-entered facts. There is no hidden PDF reader, live inbox or model service behind the page.

## What the experiment found

| Routing on 18 fictional messages | One reader | Two readers + evidence check |
|---|---:|---:|
| Exact route | 15 | 14 |
| Wrong category | 3 | 1 |
| Sent for review | 3 | 6 |
| Changed message called unchanged | 0 of 10 | 0 of 10 |

The paired check made fewer wrong assignments but added work. Two unchanged messages went to review. The result depends on the cost of a wrong assignment relative to an extra review. [Inspect the errors and assumptions](EVALUATION.md).

A separate **17-snapshot workflow check** compares a presence-only rule with the full evidence policy. Ten files that should have stopped advanced under the simple rule. None advanced incorrectly under the full policy on these authored examples. This is a regression test with known cases, not independent validation.

## Run locally

Node.js 20+ and Git are sufficient for the offline checks. No third-party packages.

```sh
git clone https://github.com/iltutishrak/spanfile.git
cd spanfile
node --test engine.test.js
node evaluate.js
node workflow.js
```

To run both prompts yourself with Ollama, follow [the model instructions](EVALUATION.md#run-the-local-model). The recorded model outputs are in [replay.json](replay.json).

## Boundaries

Independent educational prototype. The public [case studies](CASES.md) supplied business situations only. All account names, records, messages, decisions, thresholds and rules here are invented. No insurer endorsement or internal data. Use fictional inputs only. The desk does not issue quotes, set prices, bind coverage, send messages or provide insurance advice. Reloading clears edits and history.
