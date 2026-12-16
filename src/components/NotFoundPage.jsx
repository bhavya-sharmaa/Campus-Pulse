import { Link } from 'react-router-dom';

export default function NotFoundPage({ message = "This page doesn't exist on the campus map." }) {
  return (
    <div className="glass-card empty-detail-state not-found">
      <span className="not-found-code">404</span>
      <h3>Lost on campus?</h3>
      <p>{message}</p>
      <Link to="/dashboard" className="btn-submit retry-btn">Back to Dashboard</Link>
    </div>
  );
}
