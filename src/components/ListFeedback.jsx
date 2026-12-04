export function Skeleton({ variant = 'line' }) {
  return <span className={`list-skeleton list-skeleton--${variant}`} aria-hidden="true" />
}

export function LoadingLabel({ children }) {
  return <span className="list-loading-label" role="status">{children}</span>
}

const applicationColumns = ['Student', 'Student ID', 'Destination university', 'Nationality', 'Travel semester', 'GPA', 'Status', 'Actions']

export function ApplicationTableHeader() {
  return (
    <thead>
      <tr>
        {applicationColumns.map((column) => (
          <th key={column} scope="col" className={column === 'Actions' ? 'coordinator-applications__actions' : undefined}>{column}</th>
        ))}
      </tr>
    </thead>
  )
}

export function ApplicationTableSkeleton() {
  return <TableSkeleton label="Loading applications..." columns={applicationColumns} tableClassName="coordinator-applications__table" />
}

export function TableSkeleton({ label, columns, tableClassName = '' }) {
  return (
    <div>
      <LoadingLabel>{label}</LoadingLabel>
      <div className="nomination-table-wrap" aria-hidden="true">
        <table className={`nomination-table ${tableClassName}`}>
          <thead>
            <tr>{columns.map((column) => <th key={column} scope="col">{column}</th>)}</tr>
          </thead>
          <tbody>
            {[0, 1, 2, 3].map((row) => (
              <tr key={row}>
                {columns.map((column) => (
                  <td key={column}>
                    {column === 'Actions' ? (
                      <div className="nomination-table__actions">
                        <Skeleton variant="button" />
                        <Skeleton variant="button" />
                      </div>
                    ) : <Skeleton />}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

export function CardListSkeleton({ label }) {
  return (
    <div className="cycle-list">
      <LoadingLabel>{label}</LoadingLabel>
      {[0, 1].map((card) => (
        <div className="cycle-list__item list-skeleton-card" key={card} aria-hidden="true">
          <Skeleton variant="heading" />
          <Skeleton />
          <Skeleton />
        </div>
      ))}
    </div>
  )
}

export function EmptyList({ children, action, illustration = 'documents' }) {
  return (
    <div className="portal-empty-state portal-empty-state--illustrated">
      <svg className="portal-empty-state__illustration" viewBox="0 0 104 76" fill="none" aria-hidden="true">
        <ellipse cx="52" cy="65" rx="34" ry="5" fill="currentColor" opacity=".12" />
        <path d="M18 26v8m-4-4h8m63 8v8m-4-4h8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" opacity=".55" />
        {illustration === 'universities' ? (
          <g stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="m30 27 22-13 22 13H30Z" fill="currentColor" fillOpacity=".12" />
            <path d="M34 55V32m12 23V32m12 23V32m12 23V32M29 55h46v6H29z" />
            <circle cx="52" cy="22" r="2" fill="currentColor" stroke="none" />
          </g>
        ) : (
          <g stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <rect x="33" y="16" width="38" height="43" rx="5" fill="currentColor" fillOpacity=".12" transform="rotate(11 52 38)" />
            <rect x="32" y="18" width="35" height="44" rx="5" fill="var(--bg)" />
            <path d="M41 31h17m-17 8h17m-17 8h10" />
          </g>
        )}
      </svg>
      <p>{children}</p>
      {action}
    </div>
  )
}
