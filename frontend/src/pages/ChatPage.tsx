import { useState } from 'react';

import { ChatAnswerCard } from '../components/ChatAnswerCard';
import { ChatComposer } from '../components/ChatComposer';
import { CitationsPanel } from '../components/CitationsPanel';
import { EmptyState } from '../components/EmptyState';
import { PageHeader } from '../components/PageHeader';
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
    <div className="space-y-5">
      <PageHeader
        title="Ask the Assistant"
        subtitle="Query the indexed policy corpus."
      />

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1.3fr)_minmax(320px,0.8fr)]">
        <div className="space-y-5">
          <ChatComposer onSubmit={handleSubmit} isSubmitting={isSubmitting} />
          {error ? <StatusMessage title="Request failed" detail={error} tone="error" /> : null}
          {response ? (
            <ChatAnswerCard response={response} />
          ) : (
            <EmptyState
              eyebrow="Ready"
              title="Ask a policy question"
              detail="Type a question about reimbursement limits, approval rules, or eligibility. The answer and supporting evidence will appear here."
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