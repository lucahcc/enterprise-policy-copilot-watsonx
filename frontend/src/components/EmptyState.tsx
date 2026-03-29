interface EmptyStateProps {
  eyebrow: string;
  title: string;
  detail: string;
}

export function EmptyState({ detail, eyebrow, title }: EmptyStateProps) {
  return (
    <section className="empty-state-card">
      <div className="empty-state-icon">AI</div>
      <div className="section-kicker">{eyebrow}</div>
      <h3 className="empty-state-title">{title}</h3>
      <p className="empty-state-copy">{detail}</p>
    </section>
  );
}