import { useEffect, useState } from 'react'
import { formatDateTime, toDate } from '../dates'
import './ApplicationGuide.css'

const dayMs = 24 * 60 * 60 * 1000
const deadlineFields = [
  ['nominations_o', 'Nominations open'],
  ['nominations_c', 'Nominations close'],
  ['application_o', 'Applications open'],
  ['application_c', 'Applications close'],
]

const steps = [
  ['Nominate the student', 'Use the email address the student will sign in with. Share the Nomination ID after submitting the nomination.'],
  ['Student starts a draft', 'The student links their active nomination, fills in their personal and academic details, and uploads their documents.'],
  ['Student submits the application', 'The student accepts the terms and submits by the application deadline. A draft still unsubmitted when applications close is automatically rejected.'],
  ['KU reviews the application', 'The KU exchange office checks the application and documents. You can follow the outcome under Nominee progress.'],
  ['KU records its decision', 'The student can receive conditional approval while the embassy-stamped criminal-record certificate is pending. KU can grant unconditional approval after verifying the certificate.'],
]

function windowIsOpen(opensAt, closesAt, now) {
  return toDate(opensAt).getTime() <= now && now <= toDate(closesAt).getTime()
}

function nominationCountdown(cycle, now) {
  const closesAt = toDate(cycle.nominations_c).getTime()
  if (!Number.isFinite(closesAt)) return 'Nomination deadline unavailable.'
  if (now > closesAt) return 'Nominations closed · 0 days remaining.'
  const days = Math.ceil((closesAt - now) / dayMs)
  return `${days} ${days === 1 ? 'day' : 'days'} until nominations close.`
}

export default function PartnerCycleGuide({ cycles, loadState, onNominate, onRetry }) {
  const [now, setNow] = useState(Date.now)
  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 60_000)
    return () => window.clearInterval(timer)
  }, [])

  const nominationCycle = cycles.find((cycle) => windowIsOpen(cycle.nominations_o, cycle.nominations_c, now))
  const openCycle = nominationCycle ?? cycles.find((cycle) => windowIsOpen(cycle.application_o, cycle.application_c, now))
  const lastCycle = cycles.find((cycle) => (
    toDate(cycle.nominations_o).getTime() <= now || toDate(cycle.application_o).getTime() <= now
    || toDate(cycle.cycle_start).getTime() <= now
  ))
  const displayedCycle = openCycle ?? lastCycle

  return (
    <div className="application-guide">
      <header>
        <h2>Exchange cycle guide</h2>
        <p>Check KU deadlines and see what happens after you nominate a student.</p>
      </header>

      <section className="application-guide__window" aria-labelledby="partner-cycle-dates">
        <h3 id="partner-cycle-dates">Cycle deadlines</h3>
        {loadState === 'loading' && <p role="status">Loading cycle dates…</p>}
        {loadState === 'error' && (
          <>
            <p role="alert">Cycle dates could not be loaded.</p>
            <button className="btn btn--secondary" type="button" onClick={onRetry}>Retry dates</button>
          </>
        )}
        {loadState === 'ready' && (
          <>
            {!openCycle && <p role="status"><strong>No open cycle</strong></p>}
            {displayedCycle ? (
              <div className="application-guide__cycles">
                <strong>{openCycle ? 'Open cycle' : 'Most recent cycle'} · {displayedCycle.semester} {displayedCycle.academic_year}</strong>
                <dl>
                  {deadlineFields.map(([field, label]) => (
                    <div key={field}>
                      <dt>{label}</dt>
                      <dd>{formatDateTime(displayedCycle[field], 'Unavailable')}</dd>
                    </div>
                  ))}
                </dl>
                <p>All deadlines are shown in Kuwait time.</p>
                {openCycle && <p><strong>{nominationCountdown(openCycle, now)}</strong></p>}
              </div>
            ) : <p>No previous cycle dates are available.</p>}
          </>
        )}
        <button className="btn btn--primary" type="button" onClick={() => onNominate(nominationCycle?.id)}>
          Nominate a student
        </button>
      </section>

      <section className="application-guide__walkthrough">
        <h3>From nomination to approval</h3>
        <ol>
          {steps.map(([label, description]) => (
            <li key={label}><strong>{label}</strong><p>{description}</p></li>
          ))}
        </ol>
        <p>Nominations expire at the end of their validity period and cannot be reused after that deadline. KU sets the deadline at the end of the second semester to end after the nomination was created. Submitting uses the nomination, but it can become active again if KU rejects the application before that deadline.</p>
      </section>

      <div className="application-guide__checklists">
        <section>
          <h3>Minimum application requirements</h3>
          <ul>
            <li>An active nomination for a KU semester accepting applications and a verified account with the nominated email address.</li>
            <li>Personal details, including name, gender, and date of birth, and a passport valid for more than one year.</li>
            <li>Major, year of study, GPA and grading scale, credits passed and maximum credits, and an expected graduation date in the future.</li>
            <li>Acceptance of the application terms and acknowledgement that the student will ask the Kuwaiti embassy about health insurance.</li>
          </ul>
        </section>
        <section>
          <h3>Documents</h3>
          <ul>
            <li><strong>Required to submit:</strong> CV and English proficiency evidence (IELTS, TOEFL, or a letter confirming English competence from the dean, vice dean, or head of department).</li>
            <li><strong>Optional uploads:</strong> Academic transcript, passport copy, and personal photo.</li>
            <li><strong>Required for unconditional approval:</strong> Criminal-record certificate stamped by the Kuwaiti embassy.</li>
          </ul>
        </section>
      </div>
    </div>
  )
}
