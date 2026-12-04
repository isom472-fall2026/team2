export default function SiteLoader({ error = false, inline = false, message = 'Accessing Exchange', detail, actions }) {
  return (
    <div className={`ascend-loader${error ? ' ascend-loader--error' : ''}${inline ? ' ascend-loader--inline' : ''}`} role={error ? 'alert' : 'status'} aria-live="polite">
      <span className="ascend-loader-mark">Kuwait University</span>
      <div className="ascend-cube" aria-hidden="true">
        <div className="ascend-cube-top" />
        <div className="ascend-cube-sides">
          {[0, 1, 2, 3].map((side) => <span key={side} style={{ '--i': side }} />)}
        </div>
      </div>
      <p>{message}</p>
      {detail && <p className="ascend-loader-detail">{detail}</p>}
      {actions && <div className="ascend-loader-actions">{actions}</div>}
    </div>
  )
}
