interface EmptyStateProps {
  eyebrow: string;
  title: string;
  detail: string;
}

export function EmptyState({ detail, eyebrow, title }: EmptyStateProps) {
  return (
    <section className="empty-state-card" aria-label={title}>
      <div className="empty-state-icon" aria-hidden="true">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
      </div>
      <div className="section-kicker mt-2.5">{eyebrow}</div>
      <h3 className="empty-state-title">{title}</h3>
      <p className="empty-state-copy">{detail}</p>
    </section>
  );
}