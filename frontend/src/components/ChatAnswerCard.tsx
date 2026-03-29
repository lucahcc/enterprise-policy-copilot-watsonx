import { useState } from 'react';

import { submitFeedback } from '../lib/api';
import type { ChatResponse } from '../lib/types';

interface ChatAnswerCardProps {
  response: ChatResponse;
}

export function ChatAnswerCard({ response }: ChatAnswerCardProps) {
  const [feedbackState, setFeedbackState] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle');
  const provider = response.model_id.includes('mock') ? 'Mock' : 'watsonx';

  async function handleFeedback(thumbsUp: boolean) {
    try {
      setFeedbackState('saving');
      await submitFeedback(response.chat_turn_id, thumbsUp);
      setFeedbackState('saved');
    } catch {
      setFeedbackState('error');
    }
  }

  return (
    <section className="panel-surface p-5" aria-label="AI response">
      {/* Answer — visual hero */}
      <div className="answer-body whitespace-pre-wrap">{response.answer}</div>

      {/* Quality + Model — visually demoted */}
      <div className="mt-5 grid gap-3 lg:grid-cols-2">
        <div className="subsection-card">
          <div className="subsection-label">Quality</div>
          <div className="mt-2 flex flex-wrap gap-2">
            <RiskBadge active={response.risk_flags.low_evidence} label="Low evidence" />
            <RiskBadge active={response.risk_flags.refusal} label="Refusal" />
          </div>
        </div>

        <div className="subsection-card">
          <div className="subsection-label">Model</div>
          <details className="mt-2">
            <summary className="cursor-pointer select-none text-sm font-medium text-[var(--muted)] hover:text-[var(--ink)] transition-colors">Details</summary>
            <dl className="meta-list mt-2">
              <div className="meta-row">
                <dt>Provider</dt>
                <dd>{provider}</dd>
              </div>
              <div className="meta-row">
                <dt>Model</dt>
                <dd>{response.model_id}</dd>
              </div>
              <div className="meta-row">
                <dt>Latency</dt>
                <dd>{response.latency_ms}&thinsp;ms</dd>
              </div>
              <div className="meta-row">
                <dt>Prompt</dt>
                <dd>{response.prompt_version}</dd>
              </div>
            </dl>
          </details>
        </div>
      </div>

      {/* Feedback */}
      <div className="mt-5 border-t border-[var(--border)]/60 pt-3.5">
        <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-medium text-[var(--muted)]">Was this helpful?</span>
            <button
              className="button-secondary"
              type="button"
              disabled={feedbackState === 'saving' || feedbackState === 'saved'}
              onClick={() => void handleFeedback(true)}
              aria-label="Mark as helpful"
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M14 9V5a3 3 0 0 0-3-3l-4 9v11h11.28a2 2 0 0 0 2-1.7l1.38-9a2 2 0 0 0-2-2.3zM7 22H4a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2h3"/></svg>
              Yes
            </button>
            <button
              className="button-ghost"
              type="button"
              disabled={feedbackState === 'saving' || feedbackState === 'saved'}
              onClick={() => void handleFeedback(false)}
              aria-label="Mark as not helpful"
            >
              No
            </button>
          </div>
          <span className="text-xs text-[var(--muted)]" role="status">
            {feedbackState === 'saving' ? 'Saving\u2026' : null}
            {feedbackState === 'saved' ? 'Thanks for your feedback.' : null}
            {feedbackState === 'error' ? 'Could not save feedback.' : null}
          </span>
        </div>
      </div>
    </section>
  );
}

function RiskBadge({ active, label }: { active: boolean; label: string }) {
  return (
    <span
      className={[
        'inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold',
        active ? 'bg-red-50 text-[var(--danger)]' : 'bg-emerald-50 text-[var(--accent)]',
      ].join(' ')}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current opacity-60" />
      {label}
    </span>
  );
}