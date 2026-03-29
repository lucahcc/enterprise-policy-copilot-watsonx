import { useState } from 'react';

import { ChatAnswerCard } from '../components/ChatAnswerCard';
import { ChatComposer } from '../components/ChatComposer';
import { CitationsPanel } from '../components/CitationsPanel';
import { EmptyState } from '../components/EmptyState';
import { StatusMessage } from '../components/StatusMessage';
import { sendChat } from '../lib/api';
import type { ChatResponse } from '../lib/types';

export function ChatPage() {
  const [response, setResponse] = useState<ChatResponse | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showDebug, setShowDebug] = useState(false);

  async function handleSubmit(question: string) {
    try {
      setIsSubmitting(true);
      setError(null);
      const nextResponse = await sendChat(question);
      setResponse(nextResponse);
    } catch (caughtError) {
      setError(caughtError instanceof Error ? caughtError.message : 'Chat request failed.');
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="space-y-6">
      <section className="panel-surface px-6 py-6 sm:px-7">
        <div className="grid gap-4 lg:grid-cols-[minmax(0,1.35fr)_minmax(280px,0.65fr)]">
          <div>
            <div className="section-kicker">Chat Demo</div>
            <h2 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">Ask a question, inspect the answer, and verify the evidence</h2>
            <p className="mt-3 max-w-3xl text-sm leading-7 text-slate">
            Ask a natural-language question about travel, onboarding, vendor access, remote work, or any policy you upload. The app retrieves the most relevant document chunks first, then asks watsonx to answer from that evidence.
            </p>
          </div>
          <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-1">
            <InfoCard title="Question" detail="Write the request the way an employee would ask it." />
            <InfoCard title="Evidence" detail="Inspect the retrieved chunks and citations beside the answer." />
            <InfoCard title="Answer" detail="Show a grounded response, model info, and quality flags." />
          </div>
          </div>
      </section>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1.35fr)_minmax(320px,0.8fr)]">
        <div className="space-y-6">
          <ChatComposer onSubmit={handleSubmit} isSubmitting={isSubmitting} />
          {error ? <StatusMessage title="Chat request error" detail={error} tone="error" /> : null}
          {response ? (
            <ChatAnswerCard response={response} />
          ) : (
            <EmptyState
              eyebrow="Ready For A Demo"
              title="Ask your first policy question"
              detail="Use the chat composer to ask about reimbursement limits, approval rules, deadlines, or eligibility conditions. When the response comes back, this section will show the generated answer and quality flags while the right column shows the supporting evidence."
            />
          )}
        </div>
        <CitationsPanel
          citations={response?.citations ?? []}
          retrievedChunks={response?.retrieved_chunks ?? []}
          showDebug={showDebug}
          onToggleDebug={setShowDebug}
        />
      </div>
    </div>
  );
}

function InfoCard({ detail, title }: { detail: string; title: string }) {
  return (
    <div className="dashboard-card">
      <div className="dashboard-label">{title}</div>
      <div className="dashboard-copy mt-3">{detail}</div>
    </div>
  );
}