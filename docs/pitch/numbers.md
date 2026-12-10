# Student Exchange Portal — numbers sheet

**Kuwait University · College of Business Administration · ISOM 472 · Team 2**

This sheet sizes a pilot for the Student Exchange Office. **Reported** figures come from the proposal, **documented** figures come from the project, **published** prices come from providers, and **estimates** are planning assumptions to validate with the office.

## 1. What the manual process costs today

Students send outbound applications by email or submit paper forms. Staff copy details into a spreadsheet, check eligibility, and chase missing information before telling students what happens next. [Project proposal, sections 2–3](../proposal.md#2-what-happens-today-and-what-goes-wrong)

| What | Number or observation | Source |
| --- | --- | --- |
| Delayed or misplaced applications | **2–4** during busy registration periods | Proposal estimate. Case totals for those periods are unknown. |
| Ineligible applicants reaching interviews | The office reported that this happened | Reported in the proposal. Frequency and time spent on these interviews are unknown. |
| Annual outbound application volume | **80** for the base case, or **40 per cycle × 2 cycles** | Planning estimate. The portal supports fall and spring cycles. The office will confirm cycle and application counts. [Schema](../schema.md) |

The breakdown below estimates **active staff time** for one complete outbound case. Calendar days spent waiting for a decision are tracked separately. In the portal, students enter their own details, coordinators review a shared queue, and applicants see updates in their inbox. Staff still verify supporting documents and make decisions. [Project summary](project-summary-english.pdf)

| Staff task | Email and paper | Portal | Basis for the estimate |
| --- | ---: | ---: | --- |
| Receive, file, and enter the application | 12 min | 3 min | Staff open the submitted record and check that the documents are present. |
| Verify eligibility and supporting documents | 18 min | 12 min | Form checks give staff a starting point. Staff still confirm the source documents and handle exceptions. |
| Follow up and notify the student | 10 min | 4 min | One application record and a student inbox replace some email follow-up. |
| Update the tracker and reconcile the record | 5 min | 1 min | Status history is stored with the application. |
| **Total per case** | **45 min** | **20 min** | **25 min saved per case in the base estimate.** |

At 80 cases per year, that is **60 hours** with the current process and about **27 hours** with the portal. Time interviews or missing cases only if the office can identify them separately, so the same work is counted once.

## 2. What the office gets back each year

**Annual staff hours recovered = completed applications per year × staff minutes saved per application ÷ 60.** The scenarios vary both application volume and the time saved on each case.

| Planning input | Conservative | Base | High |
| --- | ---: | ---: | ---: |
| Applications per cycle | 25 | 40 | 55 |
| Applications per year at two cycles | 50 | 80 | 110 |
| Staff minutes saved per application | 15 | 25 | 35 |
| Annual savings in minutes | 750 | 2,000 | 3,850 |
| **Annual savings in staff hours** | **12.5** | **33.3** | **64.2** |

The base case gives the office about **33 staff hours back each year** and covers about **80 applicants** if the workflow is used in both cycles. One pilot cycle with 40 completed cases would save about **17 hours of case handling** at that rate. These figures describe recurring case handling before ongoing support time. The pilot will record support separately so the office can estimate its net savings.

Students benefit if eligibility decisions reach them sooner, and the office benefits if fewer cases go missing or reach interviews in error. The pilot measures those outcomes separately from handling time.

## 3. What the next stage costs

Run **one CBA outbound application cycle during Spring 2027**. The office sets the application dates and names a coordinator. KU IT sets up a separate pilot environment and signs off on access, storage, and retention before the first live application. Staff rehearse with synthetic cases first.

| Resource | Pilot commitment | Basis |
| --- | --- | --- |
| Office time | **24 staff hours** for setup and rules (5), training (4), support and exceptions (10), and measurement and review (5) | Estimate for one cycle. The named coordinator leads it and makes day-to-day decisions. |
| Technical preparation | **2 person-weeks** for environment and access setup, workflow and restore tests, and measurement and handover | Estimate for a KU IT contact working with a developer or technical maintainer. |
| Database, sign-in, and document storage | **About KWD 40** for five months. If approved for continued use, about **KWD 93 per year** at the base price | Published Supabase Pro price starts at USD 25 per month for one project. At KWD 0.3094 per USD, five months cost KWD 38.68 and twelve cost KWD 92.82 before fees or overages. [Supabase pricing](https://supabase.com/pricing) · [Central Bank of Kuwait, 10 December 2026](https://www.cbk.gov.kw/en/monetary-policy/market-operations/exchange-rates?showAll=yes) |
| Website hosting | Use existing KU hosting if available. KU IT confirms any additional charge before launch. | The public demo is on GitHub Pages. Live pilot hosting is a KU IT decision. [Project setup](../setup.md) |
| Office data | Current rules and deadlines, prior-cycle aggregate totals, and access to pilot applications for authorized staff | The office supplies and controls the records. |

## 4. What the pilot will prove by 30 June 2027

1. **Does it save staff time?** Time comparable cases under both workflows, including follow-up and corrections. Compare average active minutes per case. The proposed continuation threshold is **at least 20 minutes saved per case**.
2. **Do students hear back sooner?** Compare median business days from complete submission to the first eligibility notification with the prior comparable cycle. The proposed target is **at least one business day sooner**. Report how many cases were still awaiting a decision at the cutoff.
3. **Can the office trust the queue?** Reconcile the submission register with applications and decisions, and review interview invitations against the office’s eligibility rules. Aim for **zero unaccounted-for submissions or ineligible interviews** among pilot cases. Record the share of all in-scope submissions handled through the portal to judge how representative the result is.

The office reviews the results and recurring support cost with KU IT. It can continue, adjust and repeat the pilot, or keep the current workflow if the gains are too small or the evidence is inconclusive.
