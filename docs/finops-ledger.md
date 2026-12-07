# FinOps ledger

What the AI work cost you, and what you changed because of it.

This ledger lives in the repository and is committed. It is never kept in a spreadsheet, a
chat thread, or anywhere else. It is checked as **present and current** — it is not scored
on how accurate the numbers are. An honest rough figure beats a precise invented one.

The FinOps Lead keeps it. Every member supplies their own rows.

## The plan — written in Phase 2

*We do not feel limited as we have found a free student plan that allows for a very high limit on advanced coding models, at anyways we will include our usages and token counts*

| Kind of work | What we use | Why |
|---|---|---|
| writing stories from the proposal | KU account Gemini Enterprise | it is free and no code is involved |
| building a story | Antigravity + VS code agents | it edits the files directly |

Our limit: 6 Million tokens per month + 10000 tokens per week compounded into 50 thousand extra per month

## Phase 2

| Story | Assistant used | What it used (tokens, requests, or your own estimate) | What we gave it (files, story, schema) | What we would do differently |
|---|---|---|---|---|
|updated RLS, implemented edit and delete nominations and cycles, showed nomination history to concerned coordinator [#45](https://github.com/isom472-fall2026/team2/issues/45) |GPT Luna + Antigravity | 123.21K |Schema + Story Description | Nothing |
|KU coordinator can edit exchange cycle details and delete exchange cycle [#44](https://github.com/isom472-fall2026/team2/issues/44)| GPT Luna + Antigravity | 42K | Story Description | Nothing |
|Change portal UI [#36](https://github.com/isom472-fall2026/team2/issues/36)| GPT Luna + Antigravity | 2K | Description of the issue that existed | Nothing |
|Start New Exchange Cycle [#33](https://github.com/isom472-fall2026/team2/issues/33)| GPT Luna + Antigravity | 35.4K Tokens | Story Description | Nothing |
|System can verify KU students and coordinators are real  [#22](https://github.com/isom472-fall2026/team2/issues/22) | GPT Luna + Antigravity | 6K | Story Description | Nothing |
|A university employee coordinator can access a portal to nominate students [#21](https://github.com/isom472-fall2026/team2/issues/21)| GPT Luna + Antigravity | 66.9K Tokens | Story Description | Nothing |
|Edit or Delete Nominations [#45](https://github.com/isom472-fall2026/team2/issues/45)| GPT Luna + Antigravity | 159.9K Tokens | Story Description | Nothing |
| Prototype (UI) | Claude + Antigravity | Estimate: about 20-30 prompts over several hours | Project proposal and the university website as a visual reference | The top bar took several extra prompts.a screenshot or clear spec of it (layout, items, colors) up front. |
| [#27](https://github.com/isom472-fall2026/team2/issues/27) Nationality-based visa |  Antigravity + agent | Estimate: 70000tokens/ 2prompt | Story description | a slight change in layout|
| [#28](https://github.com/isom472-fall2026/team2/issues/28) Real-time outbound verification (NOT COMPLETE YET) | antigravity+ agent | Estimate: 60000tokens | Story description  | State the verification flow clearly before prompting. |
| [#47](https://github.com/isom472-fall2026/team2/issues/47) validate gpa usage not exceed 4.0 | antigravity + agent | Estimate: 47800tokens | Story description | it did it correctly, |
| Visa and Nationality Checker [#27](https://github.com/isom472-fall2026/team2/issues/27) | GPT and Antigravity | 507.9K Tokens | No Db data and a lot of prompts regarding the requirements | Nothing, it achieved the required task better than expectations |
| Maintenance Mode [#62](https://github.com/isom472-fall2026/team2/issues/62) | GPT and Antigravity | 180.23K Tokens | maintenance mode column in coordinator table | would have found a way to hard reset after every reload (Ctrl + F5) |
| KU student can sign up and log in to the portal [#19](https://github.com/isom472-fall2026/team2/issues/19) | mais-code agent | 34K Tokens | KU student table and auth table | None |
| Incoming can sign up and log in to the portal [#20](https://github.com/isom472-fall2026/team2/issues/20) | mais-code agent | 20K Tokens | incoming student table and auth table | None |
| Users can delete their accounts from the portal [#23](https://github.com/isom472-fall2026/team2/issues/23) | GPT Luna | 41K Tokens | KU student table and incoming student table and coordinator table and auth table | None |
| Explore Partner University Directory & Details [#25](https://github.com/isom472-fall2026/team2/issues/25) | GPT Luna | 210K Tokens | Partner universities table schemas and its RLS policies | None |
| Interactive World Map & Nearest Airport Lookup [#26](https://github.com/isom472-fall2026/team2/issues/26) | GPT Luna and Antigravity | 123K Tokens | Partner universities table schemas and its RLS policies + MapBox UI Public API key | None |
| Switch Between Light and Dark Mode [#38](https://github.com/isom472-fall2026/team2/issues/38) | GPT Luna and Mais-code agent | 90K Tokens | whole frontend code | None |
| Coordinator Accepts System Invitation [#37](https://github.com/isom472-fall2026/team2/issues/37) | GPT Luna and Mais-code agent | 23K Tokens | whole frontend code | None |
| No home screen button [#48](https://github.com/isom472-fall2026/team2/issues/48) | GPT Luna and Mais-code agent | 9K Tokens | None | None |
| Adjust nominations to give out a bigger id [#50](https://github.com/isom472-fall2026/team2/issues/50) | GPT Luna and Mais-code agent | 2K Tokens | Student nominations table primary key column | None |
| Nominations must expire to ensure they dont get reused ever [#51](https://github.com/isom472-fall2026/team2/issues/51) | GPT Luna and Mais-code agent | 14.26K Tokens | Student nominations table columns and exchange cycle table | None |
|  |  |  |  |  |

## Phase 3

| Story | Assistant used | What it used (tokens, requests, or your own estimate) | What we gave it (files, story, schema) | What we would do differently |
|---|---|---|---|---|
| Blog "Record exact token usage" | GPT Luna | 58.1K Tokens | the method that student needs to follow | Nothing |
| Start Outbound Student Exchange Application [#32](https://github.com/isom472-fall2026/team2/issues/32) | GPT Luna 6 | 342.51K Tokens (out of a 700K token session) | Outbound application table columns and exchange cycle table | None |
| KU Student exports their submitted outgoing application as a PDF [#74](https://github.com/isom472-fall2026/team2/issues/74) | GPT Luna 6 | 80.2K Tokens (out of a 700K token session) | Outbound application table columns and exchange cycle table | None |
| KU Student’s application changes are saved automatically [#77](https://github.com/isom472-fall2026/team2/issues/77) | GPT Luna 6 | 277.29K Tokens (out of a 700K token session) | Outbound application table columns | None |
| Incoming student can view submitted application and status [#95](https://github.com/isom472-fall2026/team2/issues/95) | Copilot SDK in VS Code | 8.21K tokens | Inbound application summary, status, submission date, and document details; issue description | Have an authenticated incoming-student account available for end-to-end verification. |
| KU student can view submitted application and status [#94](https://github.com/isom472-fall2026/team2/issues/94) | Copilot SDK in VS Code | 2K tokens | Outbound application details and status; issue description | Have an authenticated KU-student account available for end-to-end verification. |
| Inbound Student Exchange Application [#34](https://github.com/isom472-fall2026/team2/issues/34) | Copilot SDK in VS Code | 110K tokens | Outbound application flow as a reference, inbound application fields, and `db/schemanew.sql` | Verify the nomination-to-submission flow with an authenticated incoming-student account. |
| Incoming student can export their application as a PDF [#93](https://github.com/isom472-fall2026/team2/issues/93) | Copilot SDK in VS Code | 73K tokens because new pdf visualizing package was added | Inbound application summary and submitted documents; outbound PDF implementation as a reference | Test the generated PDF with real submitted attachments and an authenticated account. |
| Incoming student applications are saved automatically [#92](https://github.com/isom472-fall2026/team2/issues/92) | Copilot SDK in VS Code | 14K tokens | Inbound application form, draft-saving flow, and `db/schemanew.sql` | Test draft save, reload, and coordinator visibility with authenticated accounts. |
| KU student requests to withdraw their application [#109](https://github.com/isom472-fall2026/team2/issues/109) | GPT Luna and Mais-code agent | 72.2K Tokens | Outboundapplication and coordinator | None |
| KU student requests to withdraw their application [#87](https://github.com/isom472-fall2026/team2/issues/87) | GPT Luna | 69.12K Tokens | inboundapplication and coordinator | None |
| Implement Zustand store and Ensure updated libraries and availability [#108](https://github.com/isom472-fall2026/team2/issues/108) | GPT Luna and Mais-code agent | 12.5K Tokens | Outboundapplication and coordinator | None |
| KU Coordinator Views Historical Application Log [#39](https://github.com/isom472-fall2026/team2/issues/39) | GPT Luna and Mais-code agent | 93.41K Tokens | Outboundapplication and inbound and coordinator | None |
| Coordinator exports a student’s application as a PDF
 [#73](https://github.com/isom472-fall2026/team2/issues/73) | GPT Luna agent | 31.77K Tokens | Outboundapplication and inbound and coordinator | None |
 | Partner coordinator sees whether each nominee has applied [#107](https://github.com/isom472-fall2026/team2/issues/107) | GPT Luna agent | 20.8K Tokens | inbound application only | None |
  | KU coordinator can review application withdrawals and accept or reject them [#110](https://github.com/isom472-fall2026/team2/issues/110) | GPT Luna agent | 33.53K Tokens | inbound application and outbound application | None |
  | Coordinator is signed out after inactivity [#106](https://github.com/isom472-fall2026/team2/issues/106) | GPT Luna agent | 10.22K Tokens | coordinator table | None |
| Drafts rejected when applications close [#116](https://github.com/isom472-fall2026/team2/issues/116) | GPT Luna agent | 4.1K Tokens | application tables | None | 
| Coordinator edits their own account details [#118](https://github.com/isom472-fall2026/team2/issues/118) | GPT Luna agent | 91.4K Tokens | application tables | None | 
|  |  |  |  |  |

## Phase 4

| Story | Assistant used | What it used (tokens, requests, or your own estimate) | What we gave it (files, story, schema) | What we would do differently |
|---|---|---|---|---|
| KU coordinator reviews outgoing students applications [#140](https://github.com/isom472-fall2026/team2/issues/140) | VS agents | 120K Tokens | Story description, outboundapplication table, application_status_log, updates table, outbound storage bucket and RLS policies | none |
| KU Coordinator Reviews Incoming Student Applications [#141](https://github.com/isom472-fall2026/team2/issues/141) | VS agents | 20.2K Tokens | Story description, inboundapplication table, application_status_log, inbound storage bucket and RLS policies, the #140 manage page as a reference | none |
| KU coordinator sends application updates [#143](https://github.com/isom472-fall2026/team2/issues/143) | VS agents | 110K Tokens | Story description, schema.sql (updates table, inboundapplication and outboundapplication tables, review functions, RLS policies), the default acceptance and rejection messages | None |  
| KU Coordinators and Incoming Students Edit Applications Before a Decision [#144](https://github.com/isom472-fall2026/team2/issues/144) | VS agents | 225K Tokens | Story description, inboundapplication and outboundapplication tables, application_status_log, updates table, both storage buckets and their RLS policies, the rule that an edit creates a copy and marks the old one 'Modified' | None |
| KU coordinator can fetch all CBA subjects and their syllabi [#146](https://github.com/isom472-fall2026/team2/issues/146) | VS agents | 330K | Story description, the live CBA syllabus site (signed in by me), `db/schema.sql` (storage buckets, RLS, testing and maintenance policies), the coordinator portal code, our extension icons | none |
| Student updates their user details after signing up [#104](https://github.com/isom472-fall2026/team2/issues/104) | VS agents | 75K tokens | Story description, `db/schema.sql` (kustudentauth, incomingstudentauth, outboundapplication, testing tables), `update_my_coordinator_account` and `CoordinatorAccount.jsx` as references, the coordinator portal layout | none |
| Incoming students view the list of KU courses and their syllabi [#97](https://github.com/isom472-fall2026/team2/issues/97) | VS agents | 93.2K | Story and acceptance criteria, `db/schema.sql` (subjects table, syllabi bucket and RLS, studentnominations, inboundapplication, testing-mode policies and trigger), the importer extension (`extension/`), `SubjectImport.jsx` and the student portal code, the live CBA syllabus site (signed in by me in the built-in browser) | None |
| Incoming Students and KU coordinators search and filter subjects at Kuwait University [#98](https://github.com/isom472-fall2026/team2/issues/98) | VS agents | 70.1K | Story and acceptance criteria, the #97 catalog page and the coordinator CBA subjects tab, the coordinator applications filters as a style reference, the real CBA course list for testing | None |
| KU coordinator can offer alternative partner universities to outbound applicant [#86](https://github.com/isom472-fall2026/team2/issues/86) | VS agents | 90.3K tokens | Story and acceptance criteria, `db/schema.sql` (outboundapplication, partneruniversity, coordinator, kustudentauth, `is_ku_coordinator()`, `modify_outbound_application`, testing and maintenance policies), the coordinator Manage page and the student applications page | None |
| KU coordinator filters applications by status or GPA [#100](https://github.com/isom472-fall2026/team2/issues/100) | VS agents | 30.23K tokens | Story and acceptance criteria, the application statuses and GPA columns in `db/schema.sql`, the coordinator applications list with its historical filters as a style reference, the inbound GPA conversion on the Manage page | None |
| KU coordinator adds a partner university to the website [#114](https://github.com/isom472-fall2026/team2/issues/114) | VS agents | 150K tokens | Story and acceptance criteria, `db/schema.sql` (partneruniversity, country, storage buckets, `is_ku_coordinator()`, testing and maintenance policies), the partner directory and `PartnerUniversityMap.jsx` (Mapbox), the coordinator portal code | None |
| KU coordinator manages Partner universities [#138](https://github.com/isom472-fall2026/team2/issues/138) | VS agents | 200K tokens | Story and acceptance criteria, the #114 add form, `db/schema.sql` (partneruniversity, coordinator, studentnominations, outbound_offers, the testing registry and `end_testing_mode()`, testing and maintenance policies), our rule that deleting a university hides it and blocks its coordinators instead of dropping the row | None |
|  |  |  |  |  |

## Phase 5

| Story | Assistant used | What it used (tokens, requests, or your own estimate) | What we gave it (files, story, schema) | What we would do differently |
|---|---|---|---|---|
| Incoming student adds an emergency contact [#101](https://github.com/isom472-fall2026/team2/issues/101) | GPT-6.2 Sol | 25K tokens / 2 story prompts, including 1 follow-up. Weekly limit remaining went from 49% to 48%. | Story and acceptance criteria, `AGENTS.md`, `db/schema.sql`, incoming student and KU coordinator portal code, and feedback on live search and result layout | None |
| KU coordinator generates graphs summarizing an exchange cycle [#113](https://github.com/isom472-fall2026/team2/issues/113) | GPT-6.2 Sol | 45K Tokens / 2 story prompts, including 1 follow-up. Weekly limit remaining went from 48% to 45%. | Story and acceptance criteria, `AGENTS.md`, `db/schema.sql`, the coordinator portal code, and feedback on separating inbound and outbound analytics | None |
| Incoming student contacts the Student Exchange Office through a support request form [#131](https://github.com/isom472-fall2026/team2/issues/131) | VS Agents | 94K Tokens | Story and acceptance criteria, `db/schema.sql` (updates, incomingstudentauth, coordinator and feedback tables, the testing registry and its functions, testing and maintenance policies, the inbound storage bucket and its RLS), `StudentInbox.jsx`, the student and coordinator portal code, our answers on the categories, attachment limits and how replies work | none |
| Nominated or accepted incoming student selects preferred CBA subjects [#159](https://github.com/isom472-fall2026/team2/issues/159) | VS agents | 75.21K tokens | Story and acceptance criteria, db/schema.sql, incoming student portal, subject catalog and detail view, coordinator application view, RLS, testing and maintenance rules | None |
| KU coordinator issues Acceptance letter to incoming student [#177](https://github.com/isom472-fall2026/team2/issues/177) | Claude Code (Opus 5.5) | 2 story prompts, including 1 follow-up. Weekly limit remaining went from 79% to 76%. 50k tokens. | Story and acceptance criteria, `AGENTS.md`, the KU Exchange Letter of Acceptance Word template, `db/schema.sql` (inboundapplication, coordinator, updates, storage buckets and RLS, testing and maintenance rules), `docs/schema.md`, our answers on programme level, home institution, signatory, footer, and the rule that only the stamped letter is sent to the student | None |
| Incoming student downloads an official exchange acceptance letter [#132](https://github.com/isom472-fall2026/team2/issues/132) | Claude Code (Opus 5.5) | 3 story prompts, including 1 follow-up. Weekly limit remaining went from 76% to 72%. 74.3K Tokens. | Story and acceptance criteria, `AGENTS.md`, `db/schema.sql` and `docs/schema.md` (acceptance_letters table, acceptance-letters bucket and its RLS), the #177 acceptance letter code, our requests to split incoming and outgoing applications in the coordinator sidebar and to tab the incoming application page, the Supabase SQL error output, permission to test as testing-mode students | None |
| Incoming student views a pre-arrival guide [#133](https://github.com/isom472-fall2026/team2/issues/133) | GPT-6.1 Sol | 3 project prompts, including the initial project read and 1 placement follow-up. Weekly limit remaining: 43% to 40% before the follow-up; no later reading provided. 65.4K tokens. | Story and acceptance criteria, AGENTS.md, project code and documents, incoming student portal and exchange-cycle data, requests for readable content with icons and placement on Home | Specify Home-tab placement in the initial request. |
| Public Student Exchange team and CBA information page [#102](https://github.com/isom472-fall2026/team2/issues/102) | GPT-6 Astra | 11 project prompts before this ledger request. Weekly limit remaining was 100% at the start and 97% at the first check. 65K Tokens. | AGENTS.md, project code and documents, issue #102 acceptance criteria, coordinator editing requirements, and feedback on team visibility, cards, and contact buttons. | None |
| KU coordinator compares two exchange cycles [#115](https://github.com/isom472-fall2026/team2/issues/115) | GPT-6 Astra | 3 story prompts across 2 sessions. Weekly limit remaining was 93% after the initial comparison. 76.2K tokens. | Issue #115 acceptance criteria, KU coordinator portal, existing cycle report code, and a follow-up request for inbound/outbound and weekly submission comparisons. | Define the breakdowns and how to display empty weeks in the initial story, then verify them with two cycles of different lengths. |
| Incoming student can view their actual schedule in the semester [#180](https://github.com/isom472-fall2026/team2/issues/180) | Claude Code (Opus 5.5) | 3 story prompts, including 1 follow-up. Weekly limit remaining went from 90% to 88%. 40.2K tokens | Story and acceptance criteria, `AGENTS.md`, `db/schema.sql` and `docs/schema.md` to reconcile (inboundapplication, subjects, exchange_cycle, testing and maintenance rules), the Supabase SQL error output, permission to test as KU coordinator and as the testing-mode students Jane Smith and Emma Wilson, a follow-up request for a schedule PDF with the KU, exchange and AACSB logos and for the Manage button to stay reachable on narrow screens | Put the PDF download in the story's acceptance criteria from the start, and give the Manage-button fix its own issue. In the SQL editor, run only `db/migrations/180_incoming_schedule.sql`, not the `db/tests` file. |
| Incoming student can understand grades at KU and view their grades [#181](https://github.com/isom472-fall2026/team2/issues/181) | Opus 5.5 | 1 story prompt, no follow-up fixes. Weekly limit remaining went from 41% to 31%. 112.26K Tokens. | Story and acceptance criteria, `AGENTS.md`, the #180 schedule tables and code, `db/schema.sql` and `docs/schema.md` (inbound_schedule_items, acceptance_letters and their RLS), the request to let KU coordinators set grades from the #180 schedule, permission to test as KU coordinator and as the testing-mode students Jane Smith and Emma Wilson | Confirm KU's grading scale and lowest passing grade with the client before building, and plan the coordinator and student testing steps up front to cut down on repeated sign-ins. |
| Outgoing student lists planned KU courses [#99](https://github.com/isom472-fall2026/team2/issues/99) | GPT-6.1 Sol | Weekly limit remaining: 65% to 50% before follow-up; 98K tokens. | Story, AGENTS.md, schema.sql, schema.md, student/coordinator portals, testing-mode code, approval-lock clarification, and graph-data feedback | Clarify approval rules and desired demo-data distribution before implementation. |
|  |  |  |  |  |

### Phase 2 plan review

Our Phase 2 plan assigned story drafting to KU Gemini Enterprise and implementation to Antigravity and VS Code agents. The ledger shows continued implementation through Antigravity and VS Code/Copilot agents, with later Phase 5 entries also recording GPT-6.2 Sol. We broadly followed the implementation approach, while expanding the tools and models used. The ledger does not establish which tool drafted every later story, so that part of the plan cannot be fully verified.

Using assistants that edit repository files remained appropriate for development. However, usage recording became inconsistent: earlier entries report tokens or estimates, while later entries also record prompts and weekly-limit percentages. These measurements do not establish whether we stayed within the original allowance of six million tokens per month plus the additional weekly allowance.

Going forward, we should consistently record the tool and model, observed usage, supplied context, follow-up corrections and validation performed. Estimates should be labelled, and unavailable measurements should remain unreported.

Reviewed by: Yousef Almohammed the finops lead
Review date: 23/11/2026 

## Phase 6

| Story | Assistant used | What it used (tokens, requests, or your own estimate) | What we gave it (files, story, schema) | What we would do differently |
|---|---|---|---|---|
| Returning incoming student leaves feedback about their exchange at KU [#76](https://github.com/isom472-fall2026/team2/issues/76) | GPT-6.2 Sol | 1 implementation prompt, 0 fix prompts, and 1 hosted verification follow-up. Implementation took 12 minutes. Weekly limit remaining went from 74% to 71% during implementation. 90K tokens | Full project folder and #76 acceptance criteria. Wide-context experiment with no prior plan. | Prepare an approved demo application for a completed semester before testing the hosted migration. |
| [#193 — Exchange students can mark inbox updates as read](https://github.com/isom472-fall2026/team2/issues/193) | GPT-6.2 Sol | 1 implementation prompt, 1 request for the SQL migration snippet, 1 hosted verification follow-up, and 0 fix prompts. Implementation took 10 minutes. Weekly limit remaining went from 100% to 99%. 55K tokens | Issue #193 and its acceptance criteria, the student inbox component, and the relevant Supabase schema and access policies. Narrow-context and large-model experiment with no prior plan. | Prepare two demo student accounts with unread updates before starting so we can verify the full sign-out and sign-in flow against hosted Supabase after applying the migration. |
| [#72 — Returning student leaves feedback on a host university](https://github.com/isom472-fall2026/team2/issues/72) | Claude Code (Opus 5.5) | 4 prompts, 0 fix prompts, 50 minutes. Weekly limit remaining went from 95% to 90%. 93K tokens | Issue #72, the full project, and clarifications on which application statuses qualify, who can view ratings, and where the Ratings tab belongs. Normal session with no prior plan. | Put the eligibility rules and role permissions in the initial prompt so the assistant has them before it starts implementing. |
| Outgoing KU students propose host course equivalencies [#198](https://github.com/isom472-fall2026/team2/issues/198) | Codex (GPT-6.2 Sol) | 1 implementation prompt, 0 fix prompts, 9 minutes. Weekly limit remaining went from 50% to 40%. 45K Tokens | Issue #198 and its acceptance criteria. Small-context experiment with no prior plan. | Test a direct reload of the signed-in student tab early so session restoration issues surface before the final browser check. |
| [#195 — Exchange students view submission deadlines for saved drafts](https://github.com/isom472-fall2026/team2/issues/195) | Codex (GPT-6.2 Sol) | 1 implementation prompt, 0 fix prompts, 7 minutes. Weekly limit remaining went from 100% to 99%. 22.21K Tokens | Issue #195, its acceptance criteria, and the repository instructions. Normal story with no prior plan. | Test with drafts from two different semesters. Use a closing time that crosses midnight in Kuwait, then change one deadline as a KU coordinator and reload both student lists. |
| [#103 — Outgoing student reads requirements and a walkthrough before applying](https://github.com/isom472-fall2026/team2/issues/103) | Codex (GPT-6.2 Sol) | 1 implementation prompt, 0 fix prompts for this story. Weekly limit remaining went from 96% to 93%. Normal story with no prior plan. | Issue #103 and its acceptance criteria, repository instructions, the student portal and application forms, and the request for a simple tab. | Include the exact GPA rule enforced by the form and a sample Kuwait-time deadline in the initial prompt. |
|  |  |  |  |  |
