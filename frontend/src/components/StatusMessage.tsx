interface StatusMessageProps {
  title: string;
  tone?: 'info' | 'error' | 'success';
  detail?: string;
}

const toneStyles: Record<NonNullable<StatusMessageProps['tone']>, string> = {
  info: 'border-line bg-white text-ink shadow-sm',
  error: 'border-danger/20 bg-red-50 text-danger shadow-sm',
  success: 'border-accent/20 bg-emerald-50 text-accent shadow-sm',
};

export function StatusMessage({ title, tone = 'info', detail }: StatusMessageProps) {
  return (
    <div className={`rounded-3xl border px-5 py-4 ${toneStyles[tone]}`}>
      <div className="flex items-center gap-2">
        <span className="h-2.5 w-2.5 rounded-full bg-current opacity-70" />
        <div className="text-sm font-semibold">{title}</div>
      </div>
      {detail ? <div className="mt-2 text-sm leading-6 opacity-80">{detail}</div> : null}
    </div>
  );
}