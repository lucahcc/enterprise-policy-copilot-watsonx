import type { DocumentRecord } from '../lib/types';

interface DocumentsTableProps {
  documents: DocumentRecord[];
}

export function DocumentsTable({ documents }: DocumentsTableProps) {
  return (
    <section className="panel-surface overflow-hidden">
      <div className="border-b border-line/70 px-6 py-5">
        <div className="section-kicker">Indexed Content</div>
        <h2 className="mt-2 text-xl font-semibold">Documents currently available to retrieval</h2>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-slate">
          Every row below represents a file the backend can retrieve from when forming a cited answer.
        </p>
      </div>
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-line/70 text-left text-sm">
          <thead className="bg-mist/70 text-slate">
            <tr>
              <th className="px-6 py-3 font-medium">Filename</th>
              <th className="px-6 py-3 font-medium">Uploaded</th>
              <th className="px-6 py-3 font-medium">Chunks</th>
              <th className="px-6 py-3 font-medium">Type</th>
              <th className="px-6 py-3 font-medium">Size</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line/60 bg-white">
            {documents.map((document) => (
              <tr key={document.id} className="align-top transition hover:bg-mist/35">
                <td className="px-6 py-4">
                  <div className="font-medium text-ink">{document.filename}</div>
                  <div className="table-meta mt-1">Stored at {document.stored_path}</div>
                </td>
                <td className="px-6 py-4 text-slate">{formatDate(document.uploaded_at)}</td>
                <td className="px-6 py-4">
                  <span className="rounded-full bg-sand px-3 py-1 text-xs font-semibold text-ink">
                    {document.chunk_count} chunks
                  </span>
                </td>
                <td className="px-6 py-4 text-slate">
                  <span className="soft-badge">{document.content_type}</span>
                </td>
                <td className="px-6 py-4 text-slate">{formatFileSize(document.file_size)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

function formatDate(value: string): string {
  return new Date(value).toLocaleString();
}

function formatFileSize(fileSize: number): string {
  if (fileSize < 1024) {
    return `${fileSize} B`;
  }
  return `${(fileSize / 1024).toFixed(1)} KB`;
}