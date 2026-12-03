import { useEffect, useState } from 'react'
import { getDatabaseErrorMessage } from '../databaseErrors'
import { formatDate } from '../dates'
import { ratingError, semesterHasEnded } from '../hostUniversityFeedback'
import { supabase } from '../supabase'
import './HostUniversityFeedback.css'
import './InboundExchangeFeedback.css'

const duplicateMessage = 'You have already submitted feedback for this exchange application.'
const feedbackFields = 'application_id, rating, comment, created_at'

function cycleLabel(cycle) {
  return cycle ? `${cycle.semester} ${cycle.academic_year}` : 'KU semester unavailable'
}

function SavedFeedback({ feedback }) {
  return (
    <div className="host-feedback__submitted">
      {feedback.rating != null && <strong>{feedback.rating} out of 5</strong>}
      {feedback.comment && <p className="inbound-feedback__comment" dir="auto">{feedback.comment}</p>}
      <p className="host-feedback__date">Submitted {formatDate(feedback.created_at)}</p>
    </div>
  )
}

function FeedbackForm({ applicationId, onSaved }) {
  const [rating, setRating] = useState('')
  const [comment, setComment] = useState('')
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)
  const ratingId = `inbound-feedback-rating-${applicationId}`
  const commentId = `inbound-feedback-comment-${applicationId}`

  async function submit(event) {
    event.preventDefault()
    if (saving) return
    const problem = ratingError(rating)
    if (problem) {
      setError(problem)
      return
    }

    setError('')
    setSaving(true)
    const { data, error: insertError } = await supabase.from('inbound_feedback')
      .insert({ application_id: applicationId, rating: Number(rating), comment: comment === '' ? null : comment })
      .select(feedbackFields)
      .single()

    if (insertError?.code === '23505') {
      // A submission from another tab can win between loading the form and saving it.
      const { data: saved } = await supabase.from('inbound_feedback').select(feedbackFields)
        .eq('application_id', applicationId).maybeSingle()
      if (saved) onSaved(saved, duplicateMessage)
      else setError(duplicateMessage)
    } else if (insertError) {
      setError(getDatabaseErrorMessage(insertError))
    } else {
      onSaved(data)
    }
    setSaving(false)
  }

  return (
    <form className="auth-form host-feedback__form" onSubmit={submit} noValidate>
      <label htmlFor={ratingId}>Rating (1 to 5)</label>
      <input id={ratingId} type="number" inputMode="numeric" min="1" max="5" step="1" required
        value={rating} disabled={saving} aria-invalid={Boolean(error)} onChange={(event) => { setRating(event.target.value); setError('') }} />
      <label htmlFor={commentId}>Comment (optional)</label>
      <textarea id={commentId} dir="auto" rows="4" value={comment} disabled={saving} onChange={(event) => setComment(event.target.value)} />
      {error && <p className="auth-form__error" role="alert">{error}</p>}
      <button type="submit" className="btn btn--primary" disabled={saving}>{saving ? 'Submitting…' : 'Submit feedback'}</button>
    </form>
  )
}

function SemesterFeedback({ application, feedback }) {
  const [submitted, setSubmitted] = useState(null)
  const records = submitted ? [submitted.feedback] : feedback

  return (
    <article className="host-feedback__card">
      <h3>{cycleLabel(application.exchange_cycle)}</h3>
      {submitted && (
        <p className={submitted.error ? 'auth-form__error' : 'host-feedback__confirmation'} role={submitted.error ? 'alert' : 'status'}>
          {submitted.error || 'Thank you. Your feedback was submitted.'}
        </p>
      )}
      {records.length > 0
        ? records.map((item) => <SavedFeedback key={item.legacy_id ?? 'rating'} feedback={item} />)
        : <FeedbackForm applicationId={application.application_id} onSaved={(saved, error) => setSubmitted({ feedback: saved, error })} />}
    </article>
  )
}

export default function InboundExchangeFeedback({ studentId }) {
  const [state, setState] = useState({ loading: true, error: '', applications: [], feedback: [] })

  useEffect(() => {
    let current = true
    Promise.all([
      supabase.from('inboundapplication').select('application_id, exchange_cycle(semester, academic_year, cycle_end)')
        .eq('student_id', studentId).eq('application_status', 'Approved'),
      supabase.from('inbound_feedback_history').select(`${feedbackFields}, legacy_id`),
    ]).then(([applications, feedback]) => {
      if (!current) return
      const error = applications.error || feedback.error
      setState(error
        ? { loading: false, error: getDatabaseErrorMessage(error), applications: [], feedback: [] }
        : { loading: false, error: '', applications: applications.data ?? [], feedback: feedback.data ?? [] })
    })
    return () => { current = false }
  }, [studentId])

  const eligible = state.applications.filter((application) => semesterHasEnded(application.exchange_cycle))
    .sort((left, right) => right.exchange_cycle.cycle_end.localeCompare(left.exchange_cycle.cycle_end))

  return (
    <section className="host-feedback" aria-labelledby="ku-exchange-feedback-heading">
      <h2 id="ku-exchange-feedback-heading">Rate your KU exchange</h2>
      <p>Tell the KU Student Exchange Office about your experience.</p>
      {state.loading && <p role="status">Loading your exchange applications…</p>}
      {state.error && <p className="auth-form__error" role="alert">{state.error}</p>}
      {!state.loading && !state.error && eligible.length === 0 && <p className="host-feedback__locked">You can submit feedback once your inbound application is approved and your KU semester has ended.</p>}
      {eligible.map((application) => (
        <SemesterFeedback key={application.application_id} application={application}
          feedback={state.feedback.filter((item) => item.application_id === application.application_id)} />
      ))}
    </section>
  )
}

const pageSize = 500

async function readAllFeedback(signal) {
  const rows = []
  for (let offset = 0; ; offset += pageSize) {
    const { data, error } = await supabase.from('inbound_feedback_history')
      .select(`${feedbackFields}, legacy_id, home_university, semester, academic_year`)
      .order('created_at', { ascending: false }).order('application_id').order('legacy_id')
      .range(offset, offset + pageSize - 1).abortSignal(signal)
    if (error) return { loading: false, error: getDatabaseErrorMessage(error), rows: [] }
    rows.push(...data)
    if (data.length < pageSize) return { loading: false, error: '', rows }
  }
}

export function InboundFeedbackList() {
  const [state, setState] = useState({ loading: true, error: '', rows: [] })

  useEffect(() => {
    const controller = new AbortController()
    readAllFeedback(controller.signal).then((result) => {
      if (!controller.signal.aborted) setState(result)
    })
    return () => controller.abort()
  }, [])

  return (
    <section className="host-feedback" aria-labelledby="incoming-feedback-heading">
      <h2 id="incoming-feedback-heading">Incoming exchange feedback</h2>
      {state.loading && <p role="status">Loading feedback…</p>}
      {state.error && <p className="auth-form__error" role="alert">{state.error}</p>}
      {!state.loading && !state.error && state.rows.length === 0 && <p className="host-feedback__locked">No incoming exchange feedback yet.</p>}
      {state.rows.map((item) => (
        <article className="host-feedback__card" key={`${item.application_id}-${item.legacy_id ?? 'rating'}`}>
          <h3>{item.home_university || 'Home university unavailable'}</h3>
          <p className="host-feedback__semester">{cycleLabel(item.semester ? item : null)}</p>
          <SavedFeedback feedback={item} />
        </article>
      ))}
    </section>
  )
}
