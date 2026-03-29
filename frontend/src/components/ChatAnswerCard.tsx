import { useState } from 'react';

import { submitFeedback } from '../lib/api';
import type { ChatResponse } from '../lib/types';

interface ChatAnswerCardProps {
  response: ChatResponse;
}

export function ChatAnswerCard({ response }: ChatAnswerCardProps) {
  const [feedbackState, setFeedbackState] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle');
  const provider = response.model_id.includes('mock') ? 'Mock provider' : 'watsonx';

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
    <section className="panel-surface p-6">
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-line/70 pb-4">
        <div>
          <div className="section-kicker">Generated Response</div>
          <h2 className="mt-2 text-xl font-semibold">Answer</h2>
        </div>
        <Badge label={provider} />
      </div>
      <div className="answer-body mt-5 whitespace-pre-wrap">{response.answer}</div>

      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <div className="subsection-card">
          <div className="subsection-label">Quality</div>
          <div className="mt-3 flex flex-wrap gap-2">
            <RiskBadge active={response.risk_flags.low_evidence} label="Low evidence" />
            <RiskBadge active={response.risk_flags.refusal} label="Refusal" />
          </div>
        </div>

        <div className="subsection-card">
          <div className="subsection-label">Model</div>
          <details className="mt-3">
            <summary className="cursor-pointer select-none text-sm font-medium text-slate">Show metadata</summary>
            <dl className="meta-list mt-3">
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
                <dd>{response.latency_ms} ms</dd>
              </div>
              <div className="meta-row">
                <dt>Prompt</dt>
                <dd>{response.prompt_version}</dd>
              </div>
            </dl>
          </details>
        </div>
      </div>

      <div className="mt-6 border-t border-line/70 pt-4">
        <div className="subsection-label">Feedback</div>
        <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap gap-3">
            <button className="button-secondary" type="button" onClick={() => void handleFeedback(true)}>
              Helpful
            </button>
            <button className="button-secondary" type="button" onClick={() => void handleFeedback(false)}>
              Needs work
            </button>
          </div>
          <span className="text-sm text-slate">
            {feedbackState === 'saving' ? 'Saving feedback...' : null}
            {feedbackState === 'saved' ? 'Feedback saved.' : null}
            {feedbackState === 'error' ? 'Could not save feedback.' : null}
          </span>
        </div>
      </div>
    </section>
  );
}

function Badge({ label }: { label: string }) {
  return <span className="rounded-full border border-line bg-white px-3 py-1 font-medium text-slate shadow-sm">{label}</span>;
}

function RiskBadge({ active, label }: { active: boolean; label: string }) {
  return (
    <span
      className={[
        'rounded-full px-3 py-1 text-xs font-semibold',
        active ? 'bg-red-100 text-danger' : 'bg-emerald-100 text-accent',
      ].join(' ')}
    >
      {label}: {active ? 'true' : 'false'}
    </span>
  );
}