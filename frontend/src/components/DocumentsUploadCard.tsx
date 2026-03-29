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
    <section className="panel-surface p-5" aria-label="Upload documents">
      <div className="section-kicker">Upload</div>
      <h2 className="mt-1.5 text-lg font-semibold tracking-tight">Add documents</h2>
      <div
        className={['upload-dropzone mt-4', isDragActive ? 'upload-dropzone-active' : ''].join(' ')}
        onDragLeave={handleDragLeave}
        onDragOver={handleDragOver}
        onDrop={(event) => void handleDrop(event)}
        role="region"
        aria-label="File drop zone"
      >
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-start gap-3">
            <div className="upload-icon" aria-hidden="true">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>
            </div>
            <div>
              <div className="text-sm font-semibold text-[var(--ink)]">
                {isDragActive ? 'Drop to upload' : 'Drop a file here'}
              </div>
              <div className="mt-1 flex flex-wrap gap-1.5">
                <span className="soft-badge">TXT</span>
                <span className="soft-badge">Markdown</span>
              </div>
            </div>
          </div>
          <div className="flex flex-col items-start gap-2 lg:items-end">
            <button className="button-primary" type="button" onClick={() => inputRef.current?.click()} disabled={isUploading}>
              {isUploading ? 'Uploading\u2026' : 'Browse files'}
            </button>
          </div>
        </div>
        {isUploading ? (
          <div className="upload-progress" role="status" aria-label="Uploading">
            <div className="upload-progress-bar"><div className="upload-progress-fill" /></div>
            <span className="text-xs font-medium text-[var(--accent)]">Indexing\u2026</span>
          </div>
        ) : null}
      </div>
      <input
        ref={inputRef}
        type="file"
        accept=".txt,.md,text/plain,text/markdown"
        className="hidden"
        onChange={handleFileChange}
        disabled={isUploading}
        aria-label="Select file to upload"
      />
    </section>
  );
}
