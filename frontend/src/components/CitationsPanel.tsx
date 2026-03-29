import type { Citation, RetrievedChunk } from '../lib/types';

interface CitationsPanelProps {
  citations: Citation[];
  retrievedChunks: RetrievedChunk[];
  showDebug: boolean;
  onToggleDebug: (nextValue: boolean) => void;
}

export function CitationsPanel({ citations, retrievedChunks, showDebug, onToggleDebug }: CitationsPanelProps) {
  return (
    <aside className="panel-surface aside-sticky h-fit p-5" aria-label="Citations and evidence">
      <div className="flex items-center justify-between gap-3 border-b border-[var(--border)]/60 pb-3.5">
        <div>
          <div className="section-kicker">Evidence</div>
          <h2 className="mt-1.5 text-base font-semibold">Citations</h2>
        </div>
        <label className="toggle-switch">
          <input
            type="checkbox"
            checked={showDebug}
            onChange={(event) => onToggleDebug(event.target.checked)}
            aria-label="Toggle debug chunks"
          />
          <span className="toggle-track" aria-hidden="true" />
          Debug
        </label>
      </div>

      <div className="mt-4 space-y-2.5">
        {citations.length === 0 ? (
          <div className="citation-empty-state">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="mx-auto mb-2 opacity-40" aria-hidden="true"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
            No citations yet. Ask a question to see evidence.
          </div>
        ) : (
          citations.map((citation, i) => (
            <div key={`${citation.chunk_id}-${citation.chunk_index}`} className="citation-card">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  <span className="text-xs font-bold text-[var(--accent)]">{i + 1}</span>
                  <span className="text-sm font-semibold text-[var(--ink)]">{citation.filename}</span>
                </div>
                <span className="soft-badge shrink-0">#{citation.chunk_index}</span>
              </div>
              <blockquote className="mt-2 border-l-2 border-[var(--accent)]/15 pl-3 text-[0.82rem] leading-relaxed text-[var(--ink)] italic">
                {citation.quote}
              </blockquote>
            </div>
          ))
        )}
      </div>

      {showDebug ? (
        <div className="debug-panel mt-5 border-t border-[var(--border)]/60 pt-4">
          <div className="section-kicker">Retrieved Chunks</div>
          <div className="mt-3 space-y-2.5">
            {retrievedChunks.map((chunk) => (
              <div key={chunk.chroma_id} className="rounded-lg border border-dashed border-[var(--border)] p-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="text-sm font-semibold text-[var(--ink)]">{chunk.filename}</div>
                  <span className="soft-badge soft-badge-sand">{chunk.score.toFixed(4)}</span>
                </div>
                <div className="mt-0.5 text-xs text-[var(--muted)]">Chunk {chunk.chunk_index}</div>
                <div className="mt-2 whitespace-pre-wrap text-[0.8rem] leading-relaxed text-[var(--muted)]">{chunk.content}</div>
              </div>
            ))}
          </div>
        </div>
      ) : null}
    </aside>
  );
}