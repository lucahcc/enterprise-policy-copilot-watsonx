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
    <div className="space-y-6">
      <PageHeader
        title="Ask the Assistant"
        subtitle="Ask questions against the indexed policy corpus."
        actions={
          <>
            <span className="soft-badge">watsonx live</span>
            <span className="soft-badge">Citations visible</span>
          </>
        }
      />

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1.3fr)_minmax(340px,0.8fr)]">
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