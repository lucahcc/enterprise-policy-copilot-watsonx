import { useEffect, useState } from 'react';

import { listDocuments, uploadDocument } from '../lib/api';
import { EmptyState } from '../components/EmptyState';
import type { DocumentRecord } from '../lib/types';
import { DocumentsTable } from '../components/DocumentsTable';
import { DocumentsUploadCard } from '../components/DocumentsUploadCard';
import { StatusMessage } from '../components/StatusMessage';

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
      setSuccessMessage(`Uploaded ${response.document.filename} successfully.`);
      await loadDocuments();
    } catch (caughtError) {
      setError(caughtError instanceof Error ? caughtError.message : 'Upload failed.');
    } finally {
      setIsUploading(false);
    }
  }

  const totalChunks = documents.reduce((sum, document) => sum + document.chunk_count, 0);
  const averageChunks = documents.length === 0 ? 0 : Math.round(totalChunks / documents.length);

  return (
    <div className="space-y-6">
      <section className="panel-surface px-6 py-6 sm:px-7">
        <div className="flex flex-col gap-6 xl:flex-row xl:items-end xl:justify-between">
          <div>
            <div className="section-kicker">Knowledge Base</div>
            <h2 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">Manage the documents that define the assistant's source of truth</h2>
            <p className="mt-3 max-w-3xl text-sm leading-7 text-slate">
            Documents uploaded here are chunked, stored, and indexed for retrieval. The chat experience only knows what exists in this document set, so this page defines the assistant's factual boundaries.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <span className="soft-badge">Markdown and TXT</span>
            <span className="soft-badge">Retrieval-ready corpus</span>
            <span className="soft-badge">Live demo workspace</span>
          </div>
        </div>

        <div className="mt-6 grid gap-4 lg:grid-cols-3">
          <MetricCard label="Documents" value={String(documents.length)} detail="indexed files in this workspace" />
          <MetricCard label="Chunks" value={String(totalChunks)} detail="retrieval units available to search" />
          <MetricCard label="Avg per Doc" value={String(averageChunks)} detail="average chunks created per file" />
        </div>
      </section>

      <DocumentsUploadCard onUpload={handleUpload} isUploading={isUploading} />
      {error ? <StatusMessage title="Document workflow error" detail={error} tone="error" /> : null}
      {successMessage ? <StatusMessage title={successMessage} tone="success" /> : null}
      {isLoading ? (
        <StatusMessage title="Loading documents" detail="Fetching indexed policy documents from the backend." />
      ) : documents.length === 0 ? (
        <EmptyState
          eyebrow="Workspace Empty"
          title="No documents have been indexed yet"
          detail="Upload a TXT or Markdown policy file to create the retrieval corpus. Once documents are indexed, this table becomes the knowledge base that powers the chat demo."
        />
      ) : (
        <DocumentsTable documents={documents} />
      )}
    </div>
  );
}

function MetricCard({ detail, label, value }: { detail: string; label: string; value: string }) {
  return (
    <div className="dashboard-card">
      <div className="dashboard-label">{label}</div>
      <div className="dashboard-value">{value}</div>
      <div className="dashboard-copy">{detail}</div>
    </div>
  );
}