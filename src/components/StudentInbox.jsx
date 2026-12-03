import { useEffect, useState } from 'react'
import { supabase } from '../supabase'
import { formatDateTime } from '../dates'
import { supportReference } from '../supportRequests'
import { getDatabaseErrorMessage } from '../databaseErrors'
import './ApplicationUpdates.css'

// Row Level Security returns only the updates on the signed-in student's own applications,
// so no student filter is needed here. The constraint name picks this link over the older
// application.update_id one, which points the other way between the same two tables.
const applicationSelect = {
  ku: 'outboundapplication!updates_outbound_application_id_fkey(application_id, application_status, exchange_cycle(semester, academic_year), partneruniversity(name))',
  incoming: 'inboundapplication!updates_inbound_application_id_fkey(application_id, application_status, exchange_cycle(semester, academic_year), partneruniversity(name))',
}

// Only incoming students can send support requests, so only their inbox asks for them.
const supportRequestSelect = {
  ku: '',
  incoming: ', support_request!updates_support_request_id_fkey(id, subject)',
}

function describeUpdate(update) {
  if (update.support_request) {
    return `Support request ${supportReference(update.support_request.id)} · ${update.support_request.subject}`
  }
  return describeApplication(update.application)
}

function describeApplication(application) {
  if (!application) return 'Application'
  const cycle = application.exchange_cycle
    ? `${application.exchange_cycle.semester} ${application.exchange_cycle.academic_year}`
    : null
  return [application.partneruniversity?.name, cycle].filter(Boolean).join(' · ') || `Application #${application.application_id}`
}

export default function StudentInbox({ role }) {
  const [state, setState] = useState({ loading: true, updates: [], error: '' })
  const [markingRead, setMarkingRead] = useState([])
  const [readError, setReadError] = useState('')

  useEffect(() => {
    let isCurrent = true
    supabase
      .from('updates')
      .select(`id, details, created_at, read_at, application:${applicationSelect[role]}${supportRequestSelect[role]}`)
      .order('created_at', { ascending: false })
      .then(({ data, error }) => {
        if (!isCurrent) return
        setState(error
          ? { loading: false, updates: [], error: error.message || 'Your inbox could not be loaded.' }
          : { loading: false, updates: data || [], error: '' })
      })
    return () => {
      isCurrent = false
    }
  }, [role])

  async function markAsRead(updateId) {
    setMarkingRead((current) => [...current, updateId])
    setReadError('')
    const { data: readAt, error } = await supabase.rpc('mark_inbox_update_read', {
      requested_update_id: updateId,
    })
    if (error || !readAt) {
      setReadError(error ? getDatabaseErrorMessage(error) : 'This update could not be marked as read.')
    } else {
      setState((current) => ({
        ...current,
        updates: current.updates.map((update) => update.id === updateId ? { ...update, read_at: readAt } : update),
      }))
    }
    setMarkingRead((current) => current.filter((id) => id !== updateId))
  }

  if (state.loading) return <p role="status">Loading your inbox...</p>
  if (state.error) return <p className="auth-form__error" role="alert">{state.error}</p>
  if (state.updates.length === 0) {
    return <div className="portal-empty-state">No updates yet. Updates from the KU coordinator about your applications and support requests appear here.</div>
  }

  return (
    <>
      {readError && <p className="auth-form__error" role="alert">{readError}</p>}
      <ol className="update-history">
        {state.updates.map((update) => {
          const unread = !update.read_at
          return (
            <li key={update.id}>
              <strong className="update-history__application">{describeUpdate(update)}</strong>
              <time dateTime={update.created_at}>{formatDateTime(update.created_at)}</time>
              {unread && <span className="update-history__unread">Unread</span>}
              <p>{update.details}</p>
              {unread && (
                <button className="btn btn--secondary update-history__read-button" type="button"
                  disabled={markingRead.includes(update.id)} onClick={() => markAsRead(update.id)}>
                  Mark as read
                </button>
              )}
            </li>
          )
        })}
      </ol>
    </>
  )
}
