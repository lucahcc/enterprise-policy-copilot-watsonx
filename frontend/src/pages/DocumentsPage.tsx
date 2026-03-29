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
    <div className="space-y-6">
      <PageHeader
        title="Knowledge Base"
        subtitle="Manage the indexed policy documents used for retrieval."
        actions={
          <>
            <span className="soft-badge">Recommended flow: upload a file, then ask a question.</span>
          </>
        }
      />

      <section className="stats-grid">
        <MetricCard label="Documents" value={String(documents.length)} detail="Indexed files in this workspace" />
        <MetricCard label="Chunks" value={String(totalChunks)} detail="Retrieval units available to search" />
        <MetricCard
          label="Corpus"
          value={documents.length === 0 ? 'Empty' : 'Ready'}
          detail={latestUpdated ? `Last updated ${formatDate(latestUpdated)}` : 'Upload a file to initialize the corpus'}
        />
      </section>

      <section className="grid gap-6 xl:grid-cols-[minmax(0,1.25fr)_minmax(320px,0.75fr)]">
        <DocumentsUploadCard onUpload={handleUpload} isUploading={isUploading} />
        <IngestionInfoCard />
      </section>

      {error ? <StatusMessage title="Document workflow error" detail={error} tone="error" /> : null}
      {successMessage ? <StatusMessage title={successMessage} tone="success" /> : null}

      {isLoading ? (
        <StatusMessage title="Loading documents" detail="Fetching the indexed policy corpus." />
      ) : documents.length === 0 ? (
        <EmptyState
          eyebrow="Knowledge Base"
          title="No indexed documents yet"
          detail="Upload a TXT or Markdown file to create the retrieval corpus used by the assistant. Once a document is indexed, it will appear here with file metadata and chunk counts."
        />
      ) : (
        <DocumentsTable documents={documents} />
      )}
    </div>
  );
}

function IngestionInfoCard() {
  return (
    <section className="panel-surface p-6">
      <div className="section-kicker">How It Works</div>
      <h2 className="mt-2 text-xl font-semibold tracking-tight">Ingestion</h2>
      <p className="mt-2 text-sm leading-6 text-slate">Files are stored, chunked, and indexed for retrieval.</p>
      <div className="mt-5 space-y-4">
        <InfoStep index="01" title="Upload" detail="Add a policy document to the workspace." />
        <InfoStep index="02" title="Chunk" detail="The backend splits long text into retrieval-friendly passages." />
        <InfoStep index="03" title="Index" detail="Indexed chunks become available to the assistant for evidence-backed answers." />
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