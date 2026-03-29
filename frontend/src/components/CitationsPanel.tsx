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
          <div className="section-kicker">Evidence Trail</div>
          <h2 className="mt-2 text-lg font-semibold">Why the model answered this way</h2>
        </div>
        <label className="flex items-center gap-2 text-sm text-slate">
          <input type="checkbox" checked={showDebug} onChange={(event) => onToggleDebug(event.target.checked)} />
          Show retrieval debug
        </label>
      </div>

      <p className="mt-4 text-sm leading-6 text-slate">
        Each citation is a source snippet retrieved before generation. Use it to verify whether the answer is actually grounded in the uploaded material.
      </p>

      <div className="mt-5 space-y-4">
        {citations.length === 0 ? (
          <div className="rounded-2xl bg-mist px-4 py-3 text-sm text-slate">No citations returned yet. Ask a question to inspect the supporting evidence.</div>
        ) : (
          citations.map((citation) => (
            <div key={`${citation.chunk_id}-${citation.chunk_index}`} className="rounded-2xl border border-line bg-mist/70 p-4">
              <div className="flex items-start justify-between gap-3">
                <div className="text-sm font-semibold text-ink">{citation.filename}</div>
                <span className="soft-badge">Chunk {citation.chunk_index}</span>
              </div>
              <div className="mt-3 text-sm leading-6 text-ink">{citation.quote}</div>
            </div>
          ))
        )}
      </div>

      {showDebug ? (
        <div className="mt-6 border-t border-line/70 pt-5">
          <div className="section-kicker">Retrieved Chunks</div>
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
        </div>
      ) : null}
    </aside>
  );
}