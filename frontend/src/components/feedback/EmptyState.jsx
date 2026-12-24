export default function EmptyState({ title, message, action }) {
  return (
    <div className="empty-state">
      <span className="empty-state-mark" aria-hidden="true">A</span>
      <h2>{title}</h2>
      <p>{message}</p>
      {action}
    </div>
  );
}
