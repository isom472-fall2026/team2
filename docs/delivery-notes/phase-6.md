# Phase 6 delivery note

**Phase Lead** · Hadi Haidar

**Snapshot** · 10 December 2026

## What was delivered

The final sprint completed **12 stories** across the incoming student, outgoing student, partner coordinator, and KU coordinator workflows.

- **Before applying.** Outgoing students can read the application requirements and walkthrough, check the current cycle dates, and see partner university locations. Incoming students can see which CBA subjects have a syllabus and filter the catalog by syllabus availability. Partner coordinators can see nomination and application deadlines and follow the steps from nomination through approval.
- **While applying.** Incoming and outgoing students can see the deadline for each saved draft in Kuwait time, remove or replace draft attachments, and mark individual inbox updates as read.
- **After submitting.** Outgoing students can propose multiple host-to-KU course equivalencies. The KU coordinator can review the same pairings, and either role can export the saved pairings for that application on the official KU form. Approved students can track their own pre-travel checklist, with different tasks for incoming and outgoing students.
- **After the exchange.** Returning outgoing students can rate their host university. Returning incoming students can give KU feedback on their exchange, and KU coordinators can review it by cycle and home university.

The sprint also fixed access to application drafts, restored nomination progress for partner coordinators, improved the partner directory controls, and aligned the database documentation with the schema. The team recorded the signed 8 December scope approval and prepared the demo and handover materials. [Technical fixes](https://github.com/isom472-fall2026/team2/issues/190) · [Scope changes](../scope-changes.md) · [Demo](../pitch/demo.md) · [Pitch-day roles](../pitch/roles.md)

## Review outcome

All Phase 6 acceptance criteria passed as written, so reviewers accepted the work without sending any stories back for revision.

## Who did what

| Name | Stories |
|---|---|
| Hadi Haidar | #76, #198. Also led Phase 6 and completed the #190 fixes. |
| Almaha Alajmi | #105, #195 |
| Aysha Jan | #117, #197 |
| Fatma Alshimmari | #28, #194 |
| Rawan Abdrabou | #103, #196 |
| Yousef Almohammed | #72, #193 |

## Links to the stories

See the [Phase 6 backlog](../backlog.md#phase-6--saved-10-december) for the full snapshot.

- Course equivalency PDF export [#28](https://github.com/isom472-fall2026/team2/issues/28)
- Host university feedback [#72](https://github.com/isom472-fall2026/team2/issues/72)
- Incoming exchange feedback [#76](https://github.com/isom472-fall2026/team2/issues/76)
- Outgoing application requirements and walkthrough [#103](https://github.com/isom472-fall2026/team2/issues/103)
- Approved student checklist [#105](https://github.com/isom472-fall2026/team2/issues/105)
- Partner coordinator cycle guide [#117](https://github.com/isom472-fall2026/team2/issues/117)
- Mark inbox updates as read [#193](https://github.com/isom472-fall2026/team2/issues/193)
- Syllabus availability in the subject catalog [#194](https://github.com/isom472-fall2026/team2/issues/194)
- Submission deadlines for saved drafts [#195](https://github.com/isom472-fall2026/team2/issues/195)
- Partner university locations [#196](https://github.com/isom472-fall2026/team2/issues/196)
- Remove files from draft applications [#197](https://github.com/isom472-fall2026/team2/issues/197)
- Propose host course equivalencies [#198](https://github.com/isom472-fall2026/team2/issues/198)

## The tag cut for this phase

`phase-6` is pending as of this snapshot. The Phase Lead will cut it from `main` after the final Phase 6 pull request merges. [Tagging instructions](../how-we-work.md#how-to-create-the-tag)

## Anything not finished, and where it went

All six stories carried over from Phase 5 and all six stories added in Phase 6 were closed as completed. The team replaced the original outbound eligibility verification scope of #28 with course equivalency PDF export and delivered that revised story. [Scope change log](../scope-changes.md)

The proposed Spring 2027 live pilot goes to the Student Exchange Office and KU IT for a decision. It requires a `ku.edu.kw` subdomain, coordinator training, and approvals from the Deanship of Student Affairs and KU senior management before the office uses real student records. [Pilot ask](../pitch/ask.md)
