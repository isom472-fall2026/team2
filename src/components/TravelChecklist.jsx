import { useEffect, useId, useState } from 'react'
import { getDatabaseErrorMessage } from '../databaseErrors'
import { supabase } from '../supabase'

const checklistItems = {
  inbound: [
    ['accommodation', 'Accommodation'],
    ['visa', 'Visa'],
    ['arrival_date', 'Arrival date'],
    ['insurance', 'Insurance'],
  ],
  outbound: [
    ['course_equivalency_form', 'Course equivalency form'],
    ['host_application', 'Host application'],
    ['visa', 'Visa'],
    ['flight_booking', 'Flight booking'],
  ],
}

export default function TravelChecklist({ applicationId, direction }) {
  const headingId = useId()
  const [completed, setCompleted] = useState(null)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const items = checklistItems[direction]
  const applicationColumn = `${direction}_application_id`

  useEffect(() => {
    let current = true

    async function loadChecklist() {
      try {
        const { data, error: loadError } = await supabase.from('checklist_item')
          .select('item_key').eq(applicationColumn, applicationId)
        if (loadError) throw loadError
        if (current) setCompleted(new Set(data.map(({ item_key }) => item_key)))
      } catch (loadError) {
        if (current) setError(`Could not load the checklist. ${getDatabaseErrorMessage(loadError)}`)
      }
    }

    loadChecklist()
    return () => { current = false }
  }, [applicationColumn, applicationId])

  async function saveItem(itemKey, checked) {
    setSaving(true)
    setError('')
    try {
      const table = supabase.from('checklist_item')
      const { error: saveError } = checked
        ? await table.upsert({ [applicationColumn]: applicationId, item_key: itemKey }, {
            onConflict: `${applicationColumn},item_key`,
            ignoreDuplicates: true,
          })
        : await table.delete().eq(applicationColumn, applicationId).eq('item_key', itemKey).select('item_key').single()
      if (saveError) throw saveError

      setCompleted((current) => {
        const next = new Set(current)
        if (checked) next.add(itemKey)
        else next.delete(itemKey)
        return next
      })
    } catch (saveError) {
      setError(`Could not save the checklist change. ${getDatabaseErrorMessage(saveError)}`)
    } finally {
      setSaving(false)
    }
  }

  return (
    <section className="travel-checklist" aria-labelledby={headingId}>
      <h2 id={headingId}>Pre-travel checklist</h2>
      {completed ? (
        <>
          <p role="status">{completed.size} of {items.length} done</p>
          <ul className="travel-checklist__items" aria-busy={saving}>
            {items.map(([key, label]) => (
              <li key={key}>
                <label className="outbound-form__checkbox">
                  <input type="checkbox" checked={completed.has(key)} disabled={saving} onChange={(event) => saveItem(key, event.target.checked)} />
                  {label}
                </label>
              </li>
            ))}
          </ul>
        </>
      ) : !error && <p role="status">Loading checklist…</p>}
      {error && <p className="outbound-application__error" role="alert">{error}</p>}
    </section>
  )
}
