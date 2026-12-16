// Shared "something went wrong" box with a Retry button.
export default function LoadError({ message, onRetry }) {
  return (
    <div className="glass-card empty-detail-state">
      <span className="empty-icon">⚠️</span>
      <h3>Could not load data</h3>
      <p>{message}</p>
      <button className="btn-submit retry-btn" onClick={onRetry}>↻ Try again</button>
    </div>
  );
}
