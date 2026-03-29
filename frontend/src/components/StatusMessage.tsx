interface StatusMessageProps {
  title: string;
  tone?: 'info' | 'error' | 'success';
  detail?: string;
}

const toneStyles: Record<NonNullable<StatusMessageProps['tone']>, string> = {
  info: 'border-[var(--border)] bg-white/80 text-[var(--ink)]',
  error: 'border-[var(--danger)]/12 bg-[var(--danger-bg)] text-[var(--danger)]',
  success: 'border-[var(--accent)]/12 bg-[var(--success-bg)] text-[var(--accent)]',
};

export function StatusMessage({ title, tone = 'info', detail }: StatusMessageProps) {
  return (
    <div className={`rounded-lg border px-4 py-2.5 ${toneStyles[tone]}`} role="status">
      <div className="flex items-center gap-2">
        <span className="h-1.5 w-1.5 rounded-full bg-current opacity-50" aria-hidden="true" />
        <div className="text-sm font-medium">{title}</div>
      </div>
      {detail ? <div className="mt-1 pl-3.5 text-sm leading-relaxed opacity-70">{detail}</div> : null}
    </div>
  );
}