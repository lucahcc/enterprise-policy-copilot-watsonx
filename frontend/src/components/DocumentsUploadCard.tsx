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
      <div className="flex flex-col gap-3">
        <div>
          <div className="section-kicker">Upload</div>
          <h2 className="mt-2 text-xl font-semibold tracking-tight">Add documents to the corpus</h2>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-slate">
            Drag files in or browse manually. Supported formats: TXT and Markdown.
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
              <div className="text-lg font-semibold text-ink">Drop a document here</div>
              <div className="mt-2 max-w-xl text-sm leading-6 text-slate">
                Use this panel to add policy handbooks, SOPs, and internal reference material to the retrieval layer.
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                <span className="soft-badge">TXT</span>
                <span className="soft-badge">Markdown</span>
                <span className="soft-badge">Indexed</span>
              </div>
            </div>
          </div>
          <div className="flex flex-col items-start gap-3 lg:items-end">
            <button className="button-primary" type="button" onClick={() => inputRef.current?.click()} disabled={isUploading}>
              {isUploading ? 'Uploading...' : 'Select file'}
            </button>
            <div className="text-sm text-slate">Click to browse or drag into this area.</div>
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
      {isUploading ? <div className="mt-4 text-sm font-medium text-accent">Uploading and indexing document...</div> : null}
    </section>
  );
}
