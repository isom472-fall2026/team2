import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { formatDateTime, isApplicationCycleOpen } from '../dates'
import { getCycles } from '../referenceData'
import './ApplicationGuide.css'

const outboundGuide = {
  intro: 'For KU students applying to study at a partner university.',
  requirements: ['GPA above 3.0 on a 4.0 scale', '60 to 102 completed credits'],
  documents: ['Civil ID copy', 'Passport copy', 'Academic transcript', 'CV'],
  documentNote: 'A personal photo is optional.',
  draft: 'Choose a semester and a partner university. Enter your details and upload your documents.',
  review: 'The exchange office checks your eligibility and documents. Watch your inbox for updates and any interview request.',
  approval: 'Look for Accepted in your application list. Follow the instructions from the exchange office.',
}

const incomingGuide = {
  intro: 'For students applying to study at Kuwait University.',
  requirements: [
    'Get a nomination from your home university coordinator.',
    'Sign in with the email used for your nomination. Keep your Nomination ID handy.',
  ],
  documents: ['CV', 'English proficiency evidence (IELTS, TOEFL, or a university letter)'],
  documentNote: 'You can upload a passport copy and personal photo. An embassy-stamped criminal-record certificate is required for unconditional approval.',
  draft: 'Open your nomination, add your academic and personal details, and upload your documents.',
  review: 'The exchange office reviews your nomination and documents. Check your inbox for updates.',
  approval: 'Check whether your approval is conditional or unconditional. Follow any remaining instructions in your application.',
}

export default function ApplicationGuide({ role, applicationPath }) {
  const guide = role === 'incoming' ? incomingGuide : outboundGuide
  const [cycleResult, setCycleResult] = useState(null)

  useEffect(() => {
    let current = true
    getCycles({ refresh: true }).then((result) => {
      if (current) setCycleResult(result)
    })
    return () => { current = false }
  }, [])

  const openCycles = cycleResult?.data.filter(isApplicationCycleOpen) ?? []
  const windowMessage = cycleResult?.error
    ? 'Application dates could not be loaded. Reopen this tab to try again.'
    : cycleResult ? 'No KU semester is currently accepting applications.' : 'Loading application dates…'

  const steps = [
    ['Draft', guide.draft],
    ['Submitted', 'Review the terms and submit before the closing time. Your application will then show Submitted.'],
    ['In review', guide.review],
    ['Approved', guide.approval],
  ]

  return (
    <div className="application-guide">
      <header>
        <h2>Before you apply</h2>
        <p>{guide.intro}</p>
      </header>
      <section className="application-guide__window" aria-labelledby="application-guide-dates">
        <h3 id="application-guide-dates">Application dates</h3>
        {openCycles.length ? (
          <>
            <ul className="application-guide__cycles">
              {openCycles.map((cycle) => (
                <li key={cycle.id}>
                  <strong>{cycle.semester} {cycle.academic_year}</strong>
                  <dl>
                    <div><dt>Opens</dt><dd>{formatDateTime(cycle.application_o)}</dd></div>
                    <div><dt>Closes</dt><dd>{formatDateTime(cycle.application_c)}</dd></div>
                  </dl>
                </li>
              ))}
            </ul>
            <p>All dates and times are shown in Kuwait time.</p>
            <Link className="btn btn--primary" to={applicationPath}>Start a new application</Link>
          </>
        ) : (
          <>
            <p id="application-guide-window-message" role={cycleResult?.error ? 'alert' : 'status'}>{windowMessage}</p>
            <button className="btn btn--primary" type="button" disabled aria-describedby="application-guide-window-message">
              Start a new application
            </button>
          </>
        )}
      </section>

      <div className="application-guide__checklists">
        <section>
          <h3>Requirements</h3>
          <ul>{guide.requirements.map((requirement) => <li key={requirement}>{requirement}</li>)}</ul>
        </section>
        <section>
          <h3>Required documents</h3>
          <ul>{guide.documents.map((document) => <li key={document}>{document}</li>)}</ul>
          <p>{guide.documentNote}</p>
        </section>
      </div>

      <section className="application-guide__walkthrough">
        <h3>From draft to approval</h3>
        <ol>
          {steps.map(([label, description]) => (
            <li key={label}><strong>{label}</strong><p>{description}</p></li>
          ))}
        </ol>
      </section>
    </div>
  )
}
