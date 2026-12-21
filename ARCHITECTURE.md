# How evidence travels through Spanfile

[Overview](README.md) · [Case files](CASES.md) · [Model results](EVALUATION.md)

## Decision contract

The only question is **what should happen next?** A result of `ready` puts a file in front of a person for pricing review. Nothing is bound, quoted, declined or emailed.

```text
Fictional broker message
  ├── Impact reader ── change / none / unclear + excerpt
  └── Subject reader ─ payroll / entity / storage / other / none / unclear + excerpt
                  ↓
          Exact source check and reconciliation
                  ↓
Pre-entered records → version comparison → field and row checks
                  ↓
      Missing evidence?       → request documents
      Else specialist needed? → refer to human
      Otherwise               → ready for human pricing review
                  ↓
     Session receipt scoped to this snapshot only
```

## Where the model can act

[run-model.js](run-model.js) runs two isolated prompts per message with the same local weights. Each agent sees the original message and its own task, never the other's answer, expected label, file identifier or decision status. The calls execute sequentially to limit memory. Their errors can be correlated. Each returns one enumerated label and supporting text, with no write permissions or tools.

[engine.js](engine.js) checks for an exact message match and an excerpt at least four nonblank characters long from each output. A missing response, an out-of-date message, disagreement or uncertain label leads to review. A matching quote can still be irrelevant. In H01 the source check passes on the wrong interpretation.

## Where the rules act

[cases.js](cases.js) supplies the original, a proposed change and the complete replacement record. This represents an operator transcribing the fields. Steps are selectable snapshots, not a production inbox. The model never calculates a new payroll total or certifies a document. The expected change category is configured by scenario. A real intake system would need validated source extraction and independent program identification.

- **Completeness.** Required typed values, nonempty schedules, unique state/trade combinations and a same-site response plan for batteries. The demo supports only the two states and trades in the concrete case.
- **Consistency.** Exact dollar reconciliation, legal name equality after trimming and per-row criteria. A change message cannot replace a signed record. Positive whole units and a narrow JV name pattern are simplifying assumptions.
- **Authority.** Document gaps take precedence. Matched records may still trigger a referral. New or changed edited values outside the supplied records require review. Drafts are case templates.
- **Review.** A receipt contains a serialized snapshot key including the record, evidence, version, model outputs and rules version. Changing steps or editing clears the receipt in the desk. The key catches stale state in this demo. It is neither a digital signature nor protection against tampering.

## Failure boundaries

A network error stops the local model run without publishing a new snapshot. A malformed response is recorded as invalid. The website has no model endpoint. [snapshot.js](snapshot.js) packages the recorded output and metrics for local file use. The UI escapes user fields and exports a local JSON file. Each case has its own in-memory history. Reset and reload discard that history.

## What I would build before a real pilot

1. Replay versioned broker threads as they arrived. Keep original attachments, file hashes, timestamps, sender permissions, source page and row references. Detect duplicate forwards and require explicit supersession.
2. Put signed facts and inferences in separate fields. Validate units, effective dates, signatures, entity identifiers and authority against authenticated sources. Route missing or ambiguous evidence to a named owner.
3. Persist append-only events. Require an authenticated review against the latest server version and policy revision in a transaction. Reject stale writes and make retries idempotent.
4. Have underwriters label held-out changes blind. Track delayed mistakes, review time and aging queues. Start in shadow mode, with a switch back to the original manual workflow. Treat every document as untrusted and isolate each account.

The demo does not implement these production controls. The narrow scope makes the two places a decision can fail visible: understanding a message and deciding whether its evidence is sufficient.
