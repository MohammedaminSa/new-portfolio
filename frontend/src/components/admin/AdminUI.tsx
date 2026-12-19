import { useState, type ReactNode } from 'react';
import { AlertCircle, CheckCircle2, Plus, X } from 'lucide-react';

export const inputClass =
  'w-full rounded-md border border-white/[0.12] bg-[#0B0C0E] px-3.5 py-2.5 text-sm text-[#F2F4F7] placeholder:text-[#6E7787] transition-colors focus:border-[#5EEAD4]/60 focus:outline-none focus:ring-1 focus:ring-[#5EEAD4]/40';

export const textareaClass = `${inputClass} resize-y leading-relaxed`;

export function Field({
  label,
  hint,
  children
}: {
  label: string;
  hint?: string;
  children: ReactNode;
}) {
  return (
    <label className="block space-y-1.5">
      <div className="flex items-baseline justify-between gap-2">
        <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#9BA3B0]">
          {label}
        </span>
        {hint && <span className="text-xs text-[#6E7787]">{hint}</span>}
      </div>
      {children}
    </label>
  );
}

export function StatusNotice({
  notice
}: {
  notice: { type: 'success' | 'error'; message: string } | null;
}) {
  if (!notice) return null;
  const isError = notice.type === 'error';
  return (
    <div
      role="status"
      className={`flex items-start gap-2.5 rounded-md border px-4 py-3 text-sm ${
        isError
          ? 'border-red-500/30 bg-red-500/[0.08] text-red-200'
          : 'border-[#5EEAD4]/30 bg-[#5EEAD4]/[0.07] text-[#5EEAD4]'
      }`}
    >
      {isError ? (
        <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
      ) : (
        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
      )}
      <span>{notice.message}</span>
    </div>
  );
}

export function TagEditor({
  label,
  placeholder,
  values,
  onChange
}: {
  label: string;
  placeholder: string;
  values: string[];
  onChange: (next: string[]) => void;
}) {
  const [draft, setDraft] = useState('');

  const commit = () => {
    const cleaned = draft
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    if (cleaned.length === 0) return;
    const unique = [...values];
    for (const item of cleaned) {
      if (!unique.includes(item)) unique.push(item);
    }
    onChange(unique);
    setDraft('');
  };

  return (
    <div className="space-y-2">
      <div className="flex items-baseline justify-between gap-2">
        <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#9BA3B0]">
          {label}
        </span>
        <span className="text-xs text-[#6E7787]">Enter or comma to add</span>
      </div>

      <div className="flex gap-2">
        <input
          type="text"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ',') {
              e.preventDefault();
              commit();
            }
          }}
          placeholder={placeholder}
          className={inputClass}
        />
        <button
          type="button"
          onClick={commit}
          className="inline-flex shrink-0 items-center gap-1 rounded-md border border-white/[0.14] bg-[#16191F] px-3.5 py-2 text-xs font-medium text-[#F2F4F7] transition-colors hover:border-white/[0.28]"
        >
          <Plus className="h-3.5 w-3.5" />
          Add
        </button>
      </div>

      {values.length > 0 && (
        <div className="flex flex-wrap gap-2 pt-1">
          {values.map((item) => (
            <span
              key={item}
              className="inline-flex items-center gap-1.5 rounded border border-white/[0.12] bg-[#16191F] px-2.5 py-1 font-mono text-xs text-[#D0D5DD]"
            >
              {item}
              <button
                type="button"
                onClick={() => onChange(values.filter((v) => v !== item))}
                aria-label={`Remove ${item}`}
                className="text-[#6E7787] transition-colors hover:text-[#F2F4F7]"
              >
                <X className="h-3 w-3" />
              </button>
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
