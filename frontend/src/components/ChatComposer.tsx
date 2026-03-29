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
    <section className="panel-surface p-6">
      <div className="section-kicker">Question Input</div>
      <h2 className="mt-2 text-xl font-semibold tracking-tight">Compose a policy question</h2>
      <p className="mt-2 text-sm leading-6 text-slate">
        Ask about rules, limits, approvals, deadlines, or eligibility. Answers are generated from the indexed corpus.
      </p>
      <div className="mt-5">
        <div className="text-xs font-semibold uppercase tracking-[0.16em] text-slate">Suggested prompts</div>
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        {sampleQuestions.map((sampleQuestion) => (
          <button
            key={sampleQuestion}
            className="soft-badge transition hover:bg-mist hover:text-ink"
            type="button"
            onClick={() => setQuestion(sampleQuestion)}
          >
            {sampleQuestion}
          </button>
        ))}
      </div>
      <form className="mt-5 space-y-4" onSubmit={handleSubmit}>
        <textarea
          className="field-base min-h-36 resize-y"
          value={question}
          onChange={(event) => setQuestion(event.target.value)}
          placeholder="Ask a policy question, for example: What approval is needed before international travel?"
        />
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="max-w-md text-xs leading-5 text-slate">Keep the question focused on one policy rule at a time for the clearest answer.</div>
          <button className="button-primary" type="submit" disabled={isSubmitting}>
            {isSubmitting ? 'Asking...' : 'Ask question'}
          </button>
        </div>
      </form>
    </section>
  );
}