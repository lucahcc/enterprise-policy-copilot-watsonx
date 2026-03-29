import type { DocumentRecord } from '../lib/types';

interface DocumentsTableProps {
  documents: DocumentRecord[];
}

export function DocumentsTable({ documents }: DocumentsTableProps) {
  return (
    <section className="panel-surface overflow-hidden" aria-label="Documents table">
      <div className="border-b border-[var(--border)]/60 px-5 py-4">
        <div className="section-kicker">Documents</div>
        <h2 className="mt-1.5 text-lg font-semibold">Indexed files</h2>
      </div>
      <div className="overflow-x-auto">
        <table className="doc-table">
          <thead>
            <tr>
              <th>Filename</th>
              <th>Type</th>
              <th>Uploaded</th>
              <th>Chunks</th>
              <th className="col-size">Size</th>
              <th className="col-status">Status</th>
            </tr>
          </thead>
          <tbody>
            {documents.map((document) => (
              <tr key={document.id}>
                <td>
                  <div className="font-medium text-[var(--ink)]">{document.filename}</div>
                </td>
                <td>
                  <span className="soft-badge">{formatType(document.content_type)}</span>
                </td>
                <td className="text-[var(--muted)] whitespace-nowrap">{formatDate(document.uploaded_at)}</td>
                <td>
                  <span className="soft-badge soft-badge-sand">{document.chunk_count}</span>
                </td>
                <td className="col-size text-[var(--muted)]">{formatFileSize(document.file_size)}</td>
                <td className="col-status">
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