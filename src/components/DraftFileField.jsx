import { useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { storedFileName } from '../applicationFiles'
import ConfirmDialog from './ConfirmDialog'

export default function DraftFileField({ label, name, value, onUpload, onRemove, busy, disabled, required = false, accept = 'application/pdf,image/jpeg,image/png' }) {
  const [pendingRemoval, setPendingRemoval] = useState(null)
  const removeButton = useRef(null)
  const fileName = storedFileName(value)
  const confirming = Boolean(value && pendingRemoval === value)

  function cancelRemoval() {
    setPendingRemoval(null)
    removeButton.current?.focus()
  }

  async function confirmRemoval() {
    if (disabled) return
    await onRemove(name, pendingRemoval)
    setPendingRemoval(null)
  }

  return (
    <div className="outbound-form__upload">
      <label className="outbound-form__field">
        <span>{label}{required && <span className="outbound-form__required" aria-hidden="true"> *</span>}</span>
        <input type="file" accept={accept} disabled={disabled} required={required && !value} onChange={(event) => {
          onUpload(name, event)
          event.currentTarget.value = ''
        }} />
      </label>
      {busy && !confirming ? <p role="status">Uploading…</p> : (
        <p className={fileName ? 'outbound-form__upload-success' : undefined} role="status">
          {fileName ? `${fileName} attached.` : 'No file attached.'}
        </p>
      )}
      {fileName && (
        <button ref={removeButton} className="btn btn--secondary outbound-form__remove-file" type="button"
          aria-label={`Remove file: ${label}`} disabled={disabled} onClick={() => setPendingRemoval(value)}>
          Remove file
        </button>
      )}
      {confirming && createPortal(
        <ConfirmDialog id={`remove-draft-${name}`} title="Remove this file?" confirmLabel="Remove file" busyLabel="Removing…"
          busy={busy} onConfirm={confirmRemoval} onCancel={cancelRemoval}>
          Remove <strong>{fileName}</strong> from your draft? {required && 'You will need to upload a replacement before submitting.'}
        </ConfirmDialog>,
        document.body,
      )}
    </div>
  )
}
