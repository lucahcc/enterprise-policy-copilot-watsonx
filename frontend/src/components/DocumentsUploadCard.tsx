import { useRef, useState } from 'react';

interface DocumentsUploadCardProps {
  onUpload: (file: File) => Promise<void>;
  isUploading: boolean;
}

export function DocumentsUploadCard({ onUpload, isUploading }: DocumentsUploadCardProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [isDragActive, setIsDragActive] = useState(false);

  async function uploadSelectedFile(file: File) {
    await onUpload(file);
  }

  async function handleFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    const selectedFile = event.target.files?.[0];
    if (!selectedFile) {
      return;
    }
    await uploadSelectedFile(selectedFile);
    event.target.value = '';
  }

  function handleDragOver(event: React.DragEvent<HTMLDivElement>) {
    event.preventDefault();
    if (!isUploading) {
      setIsDragActive(true);
    }
  }

  function handleDragLeave(event: React.DragEvent<HTMLDivElement>) {
    event.preventDefault();
    setIsDragActive(false);
  }

  async function handleDrop(event: React.DragEvent<HTMLDivElement>) {
    event.preventDefault();
    setIsDragActive(false);
    if (isUploading) {
      return;
    }
    const droppedFile = event.dataTransfer.files?.[0];
    if (!droppedFile) {
      return;
    }
    await uploadSelectedFile(droppedFile);
  }

  return (
    <section className="panel-surface p-6">
      <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <div className="section-kicker">Knowledge Base Input</div>
          <h2 className="mt-2 text-2xl font-semibold tracking-tight">Add the documents your copilot should know</h2>
          <p className="mt-3 max-w-2xl text-sm leading-7 text-slate">
            Upload source policies here to populate the retrieval layer. The chat experience will only answer from what you place in this workspace.
          </p>
        </div>
      </div>
      <div
        className={['upload-dropzone mt-6', isDragActive ? 'upload-dropzone-active' : ''].join(' ')}
        onDragLeave={handleDragLeave}
        onDragOver={handleDragOver}
        onDrop={(event) => void handleDrop(event)}
      >
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-start gap-4">
            <div className="upload-icon">UP</div>
            <div>
              <div className="text-lg font-semibold text-ink">Drop a document here or browse manually</div>
              <div className="mt-2 max-w-xl text-sm leading-6 text-slate">
                Ideal for travel policies, onboarding guides, remote work guidelines, vendor SOPs, or any other internal reference material.
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                <span className="soft-badge">TXT</span>
                <span className="soft-badge">Markdown</span>
                <span className="soft-badge">Indexed for retrieval</span>
              </div>
            </div>
          </div>
          <div className="flex flex-col items-start gap-3 lg:items-end">
            <button className="button-primary" type="button" onClick={() => inputRef.current?.click()} disabled={isUploading}>
              {isUploading ? 'Uploading...' : 'Select file'}
            </button>
            <div className="text-sm text-slate">Click to upload, or drag and drop into this area.</div>
          </div>
        </div>
      </div>
      <input
        ref={inputRef}
        type="file"
        accept=".txt,.md,text/plain,text/markdown"
        className="hidden"
        onChange={handleFileChange}
        disabled={isUploading}
      />
      <div className="mt-5 grid gap-3 sm:grid-cols-3">
        <MiniStep title="Store" detail="Save the file and metadata in the workspace database." />
        <MiniStep title="Chunk" detail="Break long documents into passages that are easier to retrieve." />
        <MiniStep title="Index" detail="Prepare retrieval data so evidence is ready for the chat flow." />
      </div>
      {isUploading ? <div className="mt-4 text-sm font-medium text-accent">Uploading and indexing document...</div> : null}
    </section>
  );
}

function MiniStep({ detail, title }: { detail: string; title: string }) {
  return (
    <div className="rounded-2xl bg-mist/80 px-4 py-4">
      <div className="text-sm font-semibold text-ink">{title}</div>
      <div className="mt-2 text-sm leading-6 text-slate">{detail}</div>
    </div>
  );
}