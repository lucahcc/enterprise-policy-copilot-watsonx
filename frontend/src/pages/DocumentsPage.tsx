import { useEffect, useState } from 'react';

import { DocumentsTable } from '../components/DocumentsTable';
import { DocumentsUploadCard } from '../components/DocumentsUploadCard';
import { EmptyState } from '../components/EmptyState';
import { PageHeader } from '../components/PageHeader';
import { StatusMessage } from '../components/StatusMessage';
import { listDocuments, uploadDocument } from '../lib/api';
import type { DocumentRecord } from '../lib/types';

export function DocumentsPage() {
  const [documents, setDocuments] = useState<DocumentRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  useEffect(() => {
    void loadDocuments();
  }, []);

  async function loadDocuments() {
    try {
      setIsLoading(true);
      setError(null);
      const data = await listDocuments();
      setDocuments(data);
    } catch (caughtError) {
      setError(caughtError instanceof Error ? caughtError.message : 'Could not load documents.');
    } finally {
      setIsLoading(false);
    }
  }

  async function handleUpload(file: File) {
    try {
      setIsUploading(true);
      setError(null);
      setSuccessMessage(null);
      const response = await uploadDocument(file);
      setSuccessMessage(`Uploaded ${response.document.filename}.`);
      await loadDocuments();
    } catch (caughtError) {
      setError(caughtError instanceof Error ? caughtError.message : 'Upload failed.');
    } finally {
      setIsUploading(false);
    }
  }

  const totalChunks = documents.reduce((sum, document) => sum + document.chunk_count, 0);
  const latestUpdated = documents[0]?.uploaded_at ?? null;

  return (
    <div className="space-y-5">
      <PageHeader
        title="Documents"
        subtitle="Manage the indexed policy corpus."
      />

      <section className="stats-grid">
        <MetricCard label="Documents" value={String(documents.length)} detail="Indexed files" />
        <MetricCard label="Chunks" value={String(totalChunks)} detail="Retrieval units" />
        <MetricCard
          label="Status"
          value={documents.length === 0 ? 'Empty' : 'Ready'}
          detail={latestUpdated ? `Updated ${formatDate(latestUpdated)}` : 'Upload a file to begin'}
        />
      </section>

      <section className="grid gap-5 xl:grid-cols-[minmax(0,1.25fr)_minmax(300px,0.75fr)]">
        <DocumentsUploadCard onUpload={handleUpload} isUploading={isUploading} />
        <IngestionInfoCard />
      </section>

      {error ? <StatusMessage title="Error" detail={error} tone="error" /> : null}
      {successMessage ? <StatusMessage title={successMessage} tone="success" /> : null}

      {isLoading ? (
        <StatusMessage title="Loading documents\u2026" />
      ) : documents.length === 0 ? (
        <EmptyState
          eyebrow="Documents"
          title="No documents yet"
          detail="Upload a TXT or Markdown file to build the retrieval corpus. Indexed documents will appear here."
        />
      ) : (
        <DocumentsTable documents={documents} />
      )}
    </div>
  );
}

function IngestionInfoCard() {
  return (
    <section className="panel-surface p-5">
      <div className="section-kicker">How It Works</div>
      <h2 className="mt-1.5 text-lg font-semibold tracking-tight">Ingestion</h2>
      <p className="mt-1.5 text-sm leading-6 text-[var(--muted)]">Files are chunked and indexed for retrieval.</p>
      <div className="mt-4 space-y-3">
        <InfoStep index="1" title="Upload" detail="Add a policy document." />
        <InfoStep index="2" title="Chunk" detail="Split into retrieval-friendly passages." />
        <InfoStep index="3" title="Index" detail="Available for evidence-backed answers." />
      </div>
    </section>
  );
}

function MetricCard({ detail, label, value }: { detail: string; label: string; value: string }) {
  return (
    <div className="stat-card">
      <div className="stat-label">{label}</div>
      <div className="stat-value">{value}</div>
      <div className="stat-copy">{detail}</div>
    </div>
  );
}

function InfoStep({ detail, index, title }: { detail: string; index: string; title: string }) {
  return (
    <div className="info-step">
      <div className="info-step-index">{index}</div>
      <div>
        <div className="info-step-title">{title}</div>
        <div className="info-step-copy">{detail}</div>
      </div>
    </div>
  );
}

function formatDate(value: string): string {
  return new Date(value).toLocaleString();
}