# Three files, three reasons to stop

[Back to the desk](README.md) · [Decision rules](ARCHITECTURE.md) · [Experiments](EVALUATION.md)

These sketches draw on published descriptions of real placements. The public accounts below are **context only**. The corrections, dollar amounts, legal names, underwriting rules and outcomes in the demo are entirely fictional. No claim is made that these problems occurred on the original accounts.

## 1. Alder Formworks · annual contractor renewal

**Context.** A [Virginia concrete subcontractor placement](https://www.shepherdinsurance.com/case-studies/80m-concrete-subcontractor-in-virginia) illustrates why a broker may need a quick answer on a contractor’s annual program.

**Our scenario.** The signed total is $3.2M. Virginia concrete work accounts for $2.8M and North Carolina forming work for $400K. A new message reports $3.6M. The message tells us something changed. It does not establish which crew or state should get the additional $400K.

- Request the new signed total and a breakdown for the same period. Do not distribute the gap proportionally.
- The supplied revision keeps Virginia unchanged and moves North Carolina to $800K. The sum reconciles. Pricing review may proceed.
- Under **Test a different record**, move the forming crew to VA. The total still matches. The fictional program requires a specialist for Virginia forming. An unsupported edit also needs confirmation.

The scope matters. The original contains Virginia and forming in *different* rows. A rule that checks for each anywhere in the document produces a false referral.

## 2. Junction 18 · highway joint venture

**Context.** In a [Texas highway placement](https://www.shepherdinsurance.com/case-studies/263m-highway-project-in-texas), a joint venture and changing layer requirements made the exact request important.

**Our scenario.** An application initially names North Fork Paving LLC. The broker asks for Junction 18 JV LLC. The $10M limit and $10M attachment remain the same. The limit is how much this illustrative layer can cover. The attachment describes where it starts. Neither resolves who is applying.

1. The executed agreement is still for the original applicant. Request matching documents.
2. The replacement agreement matches the new name. A joint venture specialist still has to establish the members and authority.
3. In **Model audit**, open H01. The change reader detected a correction. The second reader returned “other.” An exact excerpt is evidence of text, not proof of comprehension. The separate document check prevents the name change from slipping through.

Try clearing the attachment by replacing it with `null`. Missing evidence takes priority over specialist review, and the specialist reason remains visible.

## 3. Mesa Two Solar · operating storage addition

**Context.** A [utility-scale operational solar program](https://www.shepherdinsurance.com/case-studies/utility-scale-operational-solar-program) describes a second asset involving batteries and a possible future change to an existing policy.

**Our scenario.** An 85 MW solar site reports zero battery storage. The broker then requests 40 MWh of storage now. Power in MW and stored energy in MWh are separate fields. Neither can fill the other.

- With no site-specific response plan, ask for one.
- Set the plan site to Mesa One. A plan exists, but it belongs to a different asset.
- Receive a matching plan. The fictional rules still require specialist judgment for battery exposure. No coverage decision is made.
- Compare S01 with S02. A possible project next year is different from a current request. The model confuses them.

## What a pilot would measure

Ask a reviewer to reconstruct each decision using the exported JSON alone. Can they identify the changed fact, its earlier value, what is missing, who should act and what is still subject to judgment? Then compare time spent and overlooked changes against the team’s current process on a time-ordered sample. Never put real submissions into this demo.
