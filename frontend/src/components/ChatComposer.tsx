import { useState } from 'react';

interface ChatComposerProps {
  onSubmit: (question: string) => Promise<void>;
  isSubmitting: boolean;
}

export function ChatComposer({ onSubmit, isSubmitting }: ChatComposerProps) {
  const [question, setQuestion] = useState('What is the domestic travel reimbursement limit?');
  const sampleQuestions = [
    'What is the domestic travel reimbursement limit?',
    'How many remote days per week are allowed?',
    'What steps are required before giving a vendor access?',
  ];

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmedQuestion = question.trim();
    if (!trimmedQuestion) {
      return;
    }
    await onSubmit(trimmedQuestion);
  }

  return (
    <section className="panel-surface p-5" aria-label="Chat composer">
      <div className="section-kicker">Chat</div>
      <h2 className="mt-1.5 text-lg font-semibold tracking-tight">Ask a question</h2>
      <p className="mt-1 text-sm text-[var(--muted)]">Pick a suggestion or type your own.</p>
      <div className="mt-3 flex flex-wrap gap-1.5" role="list" aria-label="Suggested questions">
        {sampleQuestions.map((sampleQuestion) => (
          <button
            key={sampleQuestion}
            className="prompt-chip"
            role="listitem"
            type="button"
            onClick={() => setQuestion(sampleQuestion)}
          >
            {sampleQuestion}
          </button>
        ))}
      </div>
      <form className="mt-4 space-y-3" onSubmit={handleSubmit}>
        <label className="sr-only" htmlFor="chat-input">Your question</label>
        <textarea
          id="chat-input"
          className="field-base"
          value={question}
          onChange={(event) => setQuestion(event.target.value)}
          placeholder="e.g. What approval is needed for international travel?"
        />
        <div className="flex items-center justify-end">
          <button className="button-primary" type="submit" disabled={isSubmitting || !question.trim()}>
            {isSubmitting ? (
              <><span className="inline-block h-3.5 w-3.5 animate-spin rounded-full border-2 border-white/30 border-t-white" />Asking\u2026</>
            ) : 'Ask'}
          </button>
        </div>
      </form>
    </section>
  );
}