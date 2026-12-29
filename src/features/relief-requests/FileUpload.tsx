import { useId, useRef, useState } from 'react';
import { FileText, Upload, X } from 'lucide-react';
import { checkFiles, UPLOAD_RULES, type UploadKind } from '@/domain/relief-request';
import { formatBytes } from '@/shared/lib/format';
import { Button } from '@/shared/ui/Button';
import { FieldError } from '@/shared/ui/Field';

interface FileUploadProps {
  kind: UploadKind;
  label: string;
  hint: string;
  optional?: boolean;
  files: File[];
  error?: string;
  onChange: (files: File[]) => void;
}

export function FileUpload({ kind, label, hint, optional, files, error, onChange }: FileUploadProps) {
  const id = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [rejected, setRejected] = useState<string>();
  const { accept, multiple } = UPLOAD_RULES[kind];
  const message = rejected ?? error;

  const add = (list: FileList | null) => {
    const { accepted, error: problem } = checkFiles(kind, Array.from(list ?? []));
    setRejected(problem);
    if (accepted.length > 0) onChange(multiple ? [...files, ...accepted] : accepted.slice(0, 1));
    // Lets the same file be chosen again after it is removed.
    if (inputRef.current) inputRef.current.value = '';
  };

  return (
    <div role="group" aria-labelledby={id} className="rounded-card border border-line-strong p-4">
      <p id={id} className="font-semibold">{label}{optional && <span className="font-normal text-muted"> (optional)</span>}</p>
      <p id={`${id}-hint`} className="text-sm text-muted">{hint}</p>
      {files.length > 0 && (
        <ul className="mt-3 divide-y divide-line rounded-control bg-canvas">
          {files.map((file, index) => (
            <li key={`${file.name}-${index}`} className="flex items-center gap-3 py-1 pl-3 pr-1">
              <FileText aria-hidden className="h-5 w-5 shrink-0 text-ok" />
              <span className="min-w-0 flex-1 truncate">{file.name}</span>
              <span className="text-sm text-muted">{formatBytes(file.size)}</span>
              <button type="button" aria-label={`Remove ${file.name}`} onClick={() => onChange(files.filter((_, i) => i !== index))} className="grid h-11 w-11 place-items-center rounded-control text-muted hover:bg-danger-soft hover:text-danger">
                <X aria-hidden className="h-5 w-5" />
              </button>
            </li>
          ))}
        </ul>
      )}
      <input ref={inputRef} type="file" className="hidden" data-testid={kind} accept={accept} multiple={multiple} onChange={(event) => add(event.target.files)} />
      <Button
        variant="secondary"
        size="sm"
        className="mt-3 min-h-11"
        aria-invalid={message ? true : undefined}
        aria-describedby={`${id}-hint ${id}-error`}
        onClick={() => inputRef.current?.click()}
      >
        <Upload aria-hidden className="h-4 w-4" />
        {files.length === 0 ? 'Choose' : multiple ? 'Add more' : 'Replace'}
        <span className="sr-only"> {label.toLowerCase()}</span>
      </Button>
      <div role="alert"><FieldError id={`${id}-error`}>{message}</FieldError></div>
    </div>
  );
}
