import { useState } from 'react';

import { submitFeedback } from '../lib/api';
import type { ChatResponse } from '../lib/types';

interface ChatAnswerCardProps {
  response: ChatResponse;
}

export function ChatAnswerCard({ response }: ChatAnswerCardProps) {
  const [feedbackState, setFeedbackState] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle');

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
          <h2 className="mt-2 text-xl font-semibold">Answer with retrieval context</h2>
        </div>
        <div className="flex flex-wrap gap-2 text-xs">
          <Badge label={`Model ${response.model_id}`} />
          <Badge label={`Latency ${response.latency_ms} ms`} />
          <Badge label={`Prompt ${response.prompt_version}`} />
        </div>
      </div>
      <div className="mt-4 rounded-2xl bg-mist/70 px-4 py-3 text-sm leading-6 text-slate">
        This response is generated from the evidence shown on the right. Review the citations before using the answer in a business workflow.
      </div>
      <div className="answer-body mt-5 whitespace-pre-wrap">{response.answer}</div>
      <div className="mt-5 flex flex-wrap gap-2">
        <RiskBadge active={response.risk_flags.low_evidence} label="Low evidence" />
        <RiskBadge active={response.risk_flags.refusal} label="Refusal" />
      </div>
      <div className="mt-6 flex items-center gap-3 border-t border-line/70 pt-4">
        <span className="text-sm text-slate">Was this answer useful?</span>
        <button className="button-secondary" type="button" onClick={() => void handleFeedback(true)}>
          Helpful
        </button>
        <button className="button-secondary" type="button" onClick={() => void handleFeedback(false)}>
          Needs work
        </button>
        <span className="text-sm text-slate">
          {feedbackState === 'saving' ? 'Saving feedback...' : null}
          {feedbackState === 'saved' ? 'Feedback saved.' : null}
          {feedbackState === 'error' ? 'Could not save feedback.' : null}
        </span>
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