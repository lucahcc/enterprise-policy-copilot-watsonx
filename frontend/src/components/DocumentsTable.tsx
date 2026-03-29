import type { DocumentRecord } from '../lib/types';

interface DocumentsTableProps {
  documents: DocumentRecord[];
}

export function DocumentsTable({ documents }: DocumentsTableProps) {
  return (
    <section className="panel-surface overflow-hidden">
      <div className="border-b border-line/70 px-6 py-5">
        <div className="section-kicker">Documents</div>
        <h2 className="mt-2 text-xl font-semibold">Indexed files</h2>
      </div>
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-line/70 text-left text-sm">
          <thead className="bg-mist/70 text-slate">
            <tr>
              <th className="px-6 py-3 font-medium">Filename</th>
              <th className="px-6 py-3 font-medium">Type</th>
              <th className="px-6 py-3 font-medium">Uploaded at</th>
              <th className="px-6 py-3 font-medium">Chunks</th>
              <th className="px-6 py-3 font-medium">Size</th>
              <th className="px-6 py-3 font-medium">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line/60 bg-white">
            {documents.map((document) => (
              <tr key={document.id} className="align-top transition hover:bg-mist/35">
                <td className="px-6 py-4">
                  <div className="font-medium text-ink">{document.filename}</div>
                  <details className="mt-2 text-xs text-slate">
                    <summary className="cursor-pointer select-none">Path</summary>
                    <div className="table-meta mt-2">{document.stored_path}</div>
                  </details>
                </td>
                <td className="px-6 py-4 text-slate">
                  <span className="soft-badge">{formatType(document.content_type)}</span>
                </td>
                <td className="px-6 py-4 text-slate">{formatDate(document.uploaded_at)}</td>
                <td className="px-6 py-4">
                  <span className="soft-badge soft-badge-sand">
                    {document.chunk_count} chunks
                  </span>
                </td>
                <td className="px-6 py-4 text-slate">{formatFileSize(document.file_size)}</td>
                <td className="px-6 py-4 text-slate">
                  <span className="soft-badge soft-badge-success">Indexed</span>
                </td>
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

function formatType(contentType: string): string {
  if (contentType.includes('markdown')) {
    return 'Markdown';
  }
  if (contentType.includes('text')) {
    return 'Text';
  }
  return contentType;
}