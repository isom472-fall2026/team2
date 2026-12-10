import { useEffect, useId, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { getDatabaseErrorMessage } from '../databaseErrors'
import { getCycles, getPartnerUniversities } from '../referenceData'
import { supabase } from '../supabase'
import './OutboundCourseChoices.css'

const emptyForm = { id: null, host_course_code: '', host_course_title: '', host_credits: '', subject_code: '' }
const pairingFields = 'id, host_course_code, host_course_title, host_credits, subject_code, ku_course:subjects(course_display_code, course_name)'
const originalApplicationId = (application) => application.original_application_id ?? application.application_id
const pairingPageSize = 500

async function readPairings(applicationId) {
  const pairings = []
  for (let offset = 0; ; offset += pairingPageSize) {
    const { data, error } = await supabase.from('outbound_course_equivalencies').select(pairingFields)
      .eq('application_id', applicationId).order('id').range(offset, offset + pairingPageSize - 1)
    if (error) throw error
    pairings.push(...data)
    if (data.length < pairingPageSize) return pairings
  }
}

export default function OutboundCourseEquivalencies({ application, cycle, university, readOnly = false }) {
  const applicationId = originalApplicationId(application)
  const [pairings, setPairings] = useState([])
  const [subjects, setSubjects] = useState([])
  const [form, setForm] = useState(null)
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [busy, setBusy] = useState(false)
  const [feedback, setFeedback] = useState({ error: '', message: '' })
  const [downloading, setDownloading] = useState(false)
  const [downloadError, setDownloadError] = useState('')
  const emptyPairingsId = useId()
  const canExport = application.tos && application.submitted_at && application.application_status !== 'Draft'

  useEffect(() => {
    let current = true
    async function load() {
      try {
        const [pairs, catalog] = await Promise.all([
          readPairings(applicationId),
          readOnly ? { data: [] } : supabase.from('subjects').select('course_code, course_display_code, course_name').order('course_display_code'),
        ])
        if (!current) return
        if (catalog.error) throw catalog.error
        setPairings(pairs)
        setSubjects(catalog.data || [])
      } catch (error) {
        if (current) setLoadError(getDatabaseErrorMessage(error))
      } finally {
        if (current) setLoading(false)
      }
    }
    load()
    return () => { current = false }
  }, [applicationId, readOnly])

  const exportForm = async () => {
    if (!canExport || !pairings.length || busy || downloading) return
    setDownloading(true)
    setDownloadError('')
    try {
      // The saved rows can change in another tab while a student or coordinator has this open.
      const saved = await readPairings(applicationId)
      if (!saved.length) {
        setPairings([])
        return
      }
      let hostName = university?.name
      if (!hostName && application.university_id != null) {
        const { data, error } = await supabase.rpc('get_course_equivalency_host', {
          requested_application_id: application.application_id,
        })
        if (error) throw error
        hostName = data
      }
      const { downloadCourseEquivalencyPdf } = await import('../courseEquivalencyPdf')
      await downloadCourseEquivalencyPdf({ application, cycle, hostName, pairings: saved })
    } catch (error) {
      setDownloadError(`Could not download the equivalency form. ${getDatabaseErrorMessage(error)}`)
    } finally {
      setDownloading(false)
    }
  }

  const setField = (event) => {
    const { name, value } = event.target
    setForm((current) => ({ ...current, [name]: value }))
  }

  const openForm = (pairing) => {
    setFeedback({ error: '', message: '' })
    if (!pairing) setForm(emptyForm)
    else setForm({ ...pairing, host_credits: String(pairing.host_credits) })
  }

  const save = async (event) => {
    event.preventDefault()
    const code = form.host_course_code.trim()
    const title = form.host_course_title.trim()
    const creditsText = form.host_credits.trim()
    const credits = Number(creditsText)
    let error = ''
    if (!code || !title) error = 'Enter the host course code and title.'
    else if (!/^(?:\d+(?:\.\d*)?|\.\d+)$/.test(creditsText) || !Number.isFinite(credits) || credits <= 0) {
      error = 'Enter host credits as a positive number.'
    } else if (!subjects.some((subject) => subject.course_code === form.subject_code)) {
      error = 'Choose a KU equivalent from the catalog.'
    }
    if (error) {
      setFeedback({ error, message: '' })
      return
    }

    const payload = { host_course_code: code, host_course_title: title, host_credits: credits, subject_code: form.subject_code }
    setBusy(true)
    setFeedback({ error: '', message: '' })
    try {
      const table = supabase.from('outbound_course_equivalencies')
      const write = form.id === null ? table.insert({ ...payload, application_id: applicationId })
        : table.update(payload).eq('id', form.id).eq('application_id', applicationId)
      const result = await write.select(pairingFields).single()
      if (result.error) throw result.error
      const pairing = result.data
      setPairings((current) => form.id === null ? [...current, pairing] : current.map((row) => row.id === pairing.id ? pairing : row))
      setForm(null)
      setFeedback({ error: '', message: 'Pairing saved.' })
    } catch (saveError) {
      setFeedback({ error: getDatabaseErrorMessage(saveError), message: '' })
    } finally {
      setBusy(false)
    }
  }

  const remove = async (pairing) => {
    setBusy(true)
    setFeedback({ error: '', message: '' })
    try {
      const { error } = await supabase.from('outbound_course_equivalencies').delete()
        .eq('id', pairing.id).eq('application_id', applicationId).select('id').single()
      if (error) throw error
      setPairings((current) => current.filter(({ id }) => id !== pairing.id))
      if (form?.id === pairing.id) setForm(null)
      setFeedback({ error: '', message: 'Pairing removed.' })
    } catch (removeError) {
      setFeedback({ error: getDatabaseErrorMessage(removeError), message: '' })
    } finally {
      setBusy(false)
    }
  }

  return (
    <section className="course-choices">
      <h2>Proposed course equivalencies</h2>
      {loading && <p role="status">Loading pairings…</p>}
      {loadError && <p className="auth-form__error" role="alert">{loadError}</p>}
      {!loading && !loadError && <>
        {canExport && (
          <button className="btn btn--secondary course-choices__download" type="button" onClick={exportForm}
            disabled={pairings.length === 0 || busy || downloading}
            aria-describedby={pairings.length === 0 ? emptyPairingsId : undefined} aria-busy={downloading}>
            {downloading && <span className="course-choices__download-spinner" aria-hidden="true" />}
            {downloading ? 'Preparing the PDF…' : 'Download equivalency form (PDF)'}
          </button>
        )}
        {downloadError && <p className="auth-form__error" role="alert">{downloadError}</p>}
        {pairings.length === 0 ? <p id={emptyPairingsId} className="course-choices__empty">No pairings have been saved for this application.</p> : (
          <ul className="course-choices__list">
            {pairings.map((pairing) => (
              <li key={pairing.id}>
                <div className="course-choices__course">
                  <small>Host course</small>
                  <strong dir="auto">{pairing.host_course_code} · {pairing.host_course_title}</strong>
                  <span>{pairing.host_credits} credits</span>
                </div>
                <div className="course-choices__course">
                  <small>Proposed KU equivalent</small>
                  <strong dir="auto">{pairing.ku_course ? `${pairing.ku_course.course_display_code} · ${pairing.ku_course.course_name}` : pairing.subject_code}</strong>
                </div>
                {!readOnly && <div className="course-choices__actions">
                  <button className="btn btn--secondary" type="button" disabled={busy} onClick={() => openForm(pairing)} aria-label={`Edit ${pairing.host_course_code}`}>Edit</button>
                  <button className="course-choices__remove" type="button" disabled={busy} onClick={() => remove(pairing)} aria-label={`Remove ${pairing.host_course_code}`}>Remove</button>
                </div>}
              </li>
            ))}
          </ul>
        )}
        {!readOnly && !form && <button className="btn btn--primary" type="button" disabled={busy} onClick={() => openForm()}>Add pairing</button>}
        {!readOnly && form && (
          <form className="course-choices__form" onSubmit={save} noValidate>
            <h3>{form.id === null ? 'Add a pairing' : 'Edit pairing'}</h3>
            <fieldset disabled={busy}>
              <div className="course-choices__custom">
                <label>Host course code<input name="host_course_code" value={form.host_course_code} onChange={setField} maxLength={30} required dir="auto" /></label>
                <label>Host course title<input name="host_course_title" value={form.host_course_title} onChange={setField} maxLength={255} required dir="auto" /></label>
              </div>
              <label>Host credits<input name="host_credits" inputMode="decimal" value={form.host_credits} onChange={setField} required /></label>
              <label>Proposed KU equivalent
                <select name="subject_code" value={form.subject_code} onChange={setField} required>
                  <option value="">Choose a KU course</option>
                  {subjects.map((subject) => <option key={subject.course_code} value={subject.course_code}>{subject.course_display_code} · {subject.course_name}</option>)}
                </select>
              </label>
            </fieldset>
            <div className="course-choices__actions">
              <button className="btn btn--primary" type="submit" disabled={busy}>{busy ? 'Saving…' : 'Save pairing'}</button>
              <button className="btn btn--secondary" type="button" disabled={busy} onClick={() => { setForm(null); setFeedback({ error: '', message: '' }) }}>Cancel</button>
            </div>
          </form>
        )}
        {feedback.error && <p className="auth-form__error" role="alert">{feedback.error}</p>}
        {feedback.message && <p className="course-choices__message" role="status">{feedback.message}</p>}
      </>}
    </section>
  )
}

export function StudentCourseEquivalencies({ studentId }) {
  const [search, setSearch] = useSearchParams()
  const [state, setState] = useState({ loading: true, error: '', applications: [], cycles: [], universities: [] })

  useEffect(() => {
    let current = true
    async function load() {
      try {
        const [applications, cycles, universities] = await Promise.all([
          supabase.from('outboundapplication')
            .select('application_id, original_application_id, university_id, semester_applied_for, first_name, middle_name, last_name, student_id, phone_number, gpa, major, credits_passed, tos, submitted_at, application_status')
            .eq('student_id', studentId).eq('tos', true).not('submitted_at', 'is', null)
            .not('application_status', 'in', '("Draft","Modified")').order('submitted_at', { ascending: false }).order('application_id', { ascending: false }),
          getCycles(),
          getPartnerUniversities(),
        ])
        if (!current) return
        if (applications.error || cycles.error || universities.error) throw applications.error || cycles.error || universities.error
        setState({ loading: false, error: '', applications: applications.data || [], cycles: cycles.data || [], universities: universities.data || [] })
      } catch (error) {
        if (current) setState({ loading: false, error: getDatabaseErrorMessage(error), applications: [], cycles: [], universities: [] })
      }
    }
    load()
    return () => { current = false }
  }, [studentId])

  const selected = state.applications.find((application) => String(originalApplicationId(application)) === search.get('equivalenciesFor'))
    || state.applications[0]

  return (
    <section aria-labelledby="portal-heading">
      <h2 id="portal-heading">Course equivalencies</h2>
      <p>Pair host courses with the KU courses you want them to count toward.</p>
      {state.loading && <p role="status">Loading submitted applications…</p>}
      {state.error && <p className="auth-form__error" role="alert">{state.error}</p>}
      {!state.loading && !state.error && !selected && <div className="portal-empty-state">
        <p>Submit an outbound application to propose course equivalencies.</p>
        <Link className="btn btn--secondary" to="/portal/outbound-application">Open outbound application</Link>
      </div>}
      {selected && <>
        {state.applications.length > 1 && (
          <div className="cycle-form">
            <label>Submitted application
              <select value={String(originalApplicationId(selected))} onChange={(event) => {
                const params = new URLSearchParams(search)
                params.set('equivalenciesFor', event.target.value)
                setSearch(params, { replace: true })
              }}>
                {state.applications.map((application) => {
                  const id = originalApplicationId(application)
                  const university = state.universities.find(({ university_id }) => university_id === application.university_id)
                  const cycle = state.cycles.find(({ id: cycleId }) => cycleId === application.semester_applied_for)
                  return <option key={id} value={id}>{[university?.name, cycle && `${cycle.semester} ${cycle.academic_year}`, `#${application.application_id}`].filter(Boolean).join(' · ')}</option>
                })}
              </select>
            </label>
          </div>
        )}
        <OutboundCourseEquivalencies key={selected.application_id} application={selected}
          cycle={state.cycles.find(({ id }) => id === selected.semester_applied_for)}
          university={state.universities.find(({ university_id }) => university_id === selected.university_id)} />
      </>}
    </section>
  )
}
