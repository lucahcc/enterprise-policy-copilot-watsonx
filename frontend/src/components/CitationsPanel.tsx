import type { Citation, RetrievedChunk } from '../lib/types';

interface CitationsPanelProps {
  citations: Citation[];
  retrievedChunks: RetrievedChunk[];
  showDebug: boolean;
  onToggleDebug: (nextValue: boolean) => void;
}

export function CitationsPanel({ citations, retrievedChunks, showDebug, onToggleDebug }: CitationsPanelProps) {
  return (
    <aside className="panel-surface aside-sticky h-fit p-6">
      <div className="flex items-center justify-between gap-3 border-b border-line/70 pb-4">
        <div>
          <div className="section-kicker">Evidence</div>
          <h2 className="mt-2 text-lg font-semibold">Citation browser</h2>
        </div>
        <label className="debug-toggle text-sm text-slate">
          <input type="checkbox" checked={showDebug} onChange={(event) => onToggleDebug(event.target.checked)} />
          Retrieval debug
        </label>
      </div>

      <p className="mt-4 text-sm leading-6 text-slate">
        Review the supporting source text used to ground the current answer.
      </p>

      <div className="mt-5 space-y-4">
        {citations.length === 0 ? (
          <div className="citation-empty-state">No citations yet. Ask a question to populate the evidence browser.</div>
        ) : (
          citations.map((citation) => (
            <div key={`${citation.chunk_id}-${citation.chunk_index}`} className="citation-card">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="text-sm font-semibold text-ink">{citation.filename}</div>
                  <div className="mt-1 text-xs text-slate">Source excerpt</div>
                </div>
                <span className="soft-badge">Chunk {citation.chunk_index}</span>
              </div>
              <div className="mt-3 text-sm leading-7 text-ink">{citation.quote}</div>
            </div>
          ))
        )}
      </div>

      {showDebug ? (
        <div className="debug-panel mt-6 border-t border-line/70 pt-5">
          <div className="section-kicker">Retrieved Chunks</div>
          <details className="mt-4">
            <summary className="cursor-pointer select-none text-sm font-medium text-slate">Show retrieved chunks</summary>
            <div className="mt-4 space-y-4">
              {retrievedChunks.map((chunk) => (
                <div key={chunk.chroma_id} className="rounded-2xl border border-dashed border-line p-4">
                  <div className="flex items-center justify-between gap-3">
                    <div className="text-sm font-semibold text-ink">{chunk.filename}</div>
                    <span className="rounded-full bg-sand px-3 py-1 text-xs font-semibold text-ink">
                      score {chunk.score.toFixed(4)}
                    </span>
                  </div>
                  <div className="mt-1 text-xs text-slate">Chunk {chunk.chunk_index}</div>
                  <div className="mt-3 whitespace-pre-wrap text-sm leading-6 text-ink">{chunk.content}</div>
                </div>
              ))}
            </div>
          </details>
        </div>
      ) : null}
    </aside>
  );
}