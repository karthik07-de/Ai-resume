import { useCallback, useRef, useState } from 'react'
import { CheckCircle2, Eye, FileText, Trash2, Upload } from 'lucide-react'
import { ACCEPTED_RESUME_EXTENSIONS, validateResumeFile } from '../../utils/validators'
import { formatFileSize } from '../../utils/formatters'
import { Button } from '../common/Button'
import { ProgressBar } from '../common/ProgressBar'

export interface SelectedFile {
  file: File
  previewUrl?: string
}

export function ResumeUploader({
  file,
  onFileSelected,
  onFileRemoved,
  uploadProgress,
}: {
  file: SelectedFile | null
  onFileSelected: (file: File) => void
  onFileRemoved: () => void
  uploadProgress?: number
}) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [isDragging, setIsDragging] = useState(false)
  const [validationError, setValidationError] = useState<string | null>(null)
  const [showPreview, setShowPreview] = useState(false)

  const acceptFiles = useCallback(
    (files: FileList | null) => {
      setValidationError(null)
      const selected = files?.[0]
      if (!selected) return
      const result = validateResumeFile(selected)
      if (!result.ok) {
        setValidationError(result.error ?? 'Invalid file')
        return
      }
      onFileSelected(selected)
    },
    [onFileSelected],
  )

  const hasFile = file !== null

  return (
    <div>
      <input
        ref={inputRef}
        type="file"
        className="hidden"
        accept={ACCEPTED_RESUME_EXTENSIONS.join(',')}
        onChange={(e) => {
          acceptFiles(e.target.files)
          e.target.value = ''
        }}
      />

      {!hasFile ? (
        <div
          role="button"
          tabIndex={0}
          aria-label="Upload resume file: drag and drop or press Enter to browse"
          onClick={() => inputRef.current?.click()}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault()
              inputRef.current?.click()
            }
          }}
          onDragOver={(e) => {
            e.preventDefault()
            setIsDragging(true)
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={(e) => {
            e.preventDefault()
            setIsDragging(false)
            acceptFiles(e.dataTransfer.files)
          }}
          className={`flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed px-6 py-12 text-center transition-colors ${
            isDragging
              ? 'border-primary-500 bg-primary-50'
              : 'border-slate-300 bg-slate-50/50 hover:border-primary-400 hover:bg-primary-50/40'
          }`}
        >
          <span className="flex h-14 w-14 items-center justify-center rounded-full bg-white text-primary-500 shadow-card">
            <Upload className="h-6 w-6" aria-hidden />
          </span>
          <p className="mt-4 text-base font-medium text-ink">
            Drag and drop your resume file here, or click to browse
          </p>
          <p className="mt-1 text-sm text-ink-muted">Upload a PDF or DOCX, or an image of your resume for AI text extraction</p>
          <div className="mt-4 flex flex-wrap items-center justify-center gap-2 text-xs text-ink-muted">
            <span className="rounded-full bg-white px-2.5 py-1 shadow-card">PDF, DOCX, JPG, PNG</span>
            <span className="rounded-full bg-white px-2.5 py-1 shadow-card">Up to 10 MB limit</span>
          </div>
          <Button type="button" variant="outline" size="sm" className="mt-5 pointer-events-none" tabIndex={-1}>
            <Upload className="h-4 w-4" aria-hidden /> Browse Files
          </Button>
        </div>
      ) : (
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <p className="mb-3 text-[11px] font-semibold uppercase tracking-wide text-slate-400">Active document selected</p>
          <div className="flex items-center gap-3 rounded-lg border border-slate-100 bg-surface p-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary-50 text-primary-600">
              <FileText className="h-5 w-5" aria-hidden />
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium text-ink">{file.file.name}</p>
              <p className="mt-0.5 flex flex-wrap items-center gap-x-2 text-xs text-ink-muted">
                <CheckCircle2 className="h-3.5 w-3.5 text-green-500" aria-hidden />
                Ready for scan · {formatFileSize(file.file.size)} · {file.file.type || 'document'}
              </p>
            </div>
            <div className="flex shrink-0 items-center gap-1">
              <button
                type="button"
                onClick={() => setShowPreview((v) => !v)}
                aria-label={showPreview ? 'Hide file details' : 'Show file details'}
                className="rounded-lg p-2 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-600"
              >
                <Eye className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={onFileRemoved}
                aria-label="Remove selected file"
                className="rounded-lg p-2 text-slate-400 transition-colors hover:bg-red-50 hover:text-red-600"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </div>

          {showPreview && (
            <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 rounded-lg border border-slate-100 bg-slate-50/60 p-3 text-xs sm:grid-cols-4">
              <div>
                <dt className="text-slate-400">Name</dt>
                <dd className="truncate font-medium text-ink-soft">{file.file.name}</dd>
              </div>
              <div>
                <dt className="text-slate-400">Size</dt>
                <dd className="font-medium text-ink-soft">{formatFileSize(file.file.size)}</dd>
              </div>
              <div>
                <dt className="text-slate-400">Type</dt>
                <dd className="font-medium text-ink-soft">{file.file.type || 'application/pdf'}</dd>
              </div>
              <div>
                <dt className="text-slate-400">Last modified</dt>
                <dd className="font-medium text-ink-soft">{new Date(file.file.lastModified).toLocaleDateString()}</dd>
              </div>
            </dl>
          )}

          {typeof uploadProgress === 'number' && uploadProgress > 0 && (
            <div className="mt-3">
              <div className="mb-1 flex justify-between text-xs text-ink-muted">
                <span>Uploading…</span>
                <span>{Math.round(uploadProgress * 100)}%</span>
              </div>
              <ProgressBar value={uploadProgress * 100} ariaLabel="Upload progress" />
            </div>
          )}

          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className="mt-3 text-xs font-medium text-primary-600 hover:text-primary-700"
          >
            Replace file
          </button>
        </div>
      )}

      {validationError && (
        <p className="mt-3 rounded-lg bg-red-50 px-3.5 py-2.5 text-sm text-red-700" role="alert">
          {validationError}
        </p>
      )}
    </div>
  )
}
