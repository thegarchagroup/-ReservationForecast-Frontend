import Icon from "./Icon.jsx";

export function Loading({ height = 420 }) {
  return (
    <div className="grid" style={{ gap: 16 }}>
      <div className="skeleton" style={{ height: 96 }} />
      <div className="skeleton" style={{ height }} />
    </div>
  );
}

export function ErrorState({ error, onRetry }) {
  return (
    <div className="card state">
      <Icon name="alert" size={28} />
      <div style={{ fontWeight: 650, color: "var(--ink)" }}>Couldn't load the data</div>
      <div className="small" style={{ maxWidth: 560 }}>{String(error?.message || error)}</div>
      {onRetry && <button className="btn" onClick={onRetry}><Icon name="refresh" size={14} /> Try again</button>}
    </div>
  );
}

export function SourceWarning({ source }) {
  if (!source?.warning) return null;
  return (
    <div className="notice">
      <Icon name="alert" size={16} />
      <div>
        Couldn't reach the latest file, so you're seeing the last good copy. <span className="small">({source.warning})</span>
      </div>
    </div>
  );
}
