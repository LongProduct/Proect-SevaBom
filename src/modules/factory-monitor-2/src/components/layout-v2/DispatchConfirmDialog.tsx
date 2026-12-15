import React, { useEffect } from 'react';
import { AlertTriangle, CheckCircle2, X, XCircle } from '../../shared-icons';

export interface DispatchPreview {
  title: string;
  lines: { label: string; value: string }[];
  check: { eligible: boolean; reason: string; warning?: string };
  confirmLabel: string;
  tone?: 'default' | 'danger';
  run: () => void;
}

/** Preview → Confirm step shown before every dispatch / resource / reset action. */
export const DispatchConfirmDialog: React.FC<{ preview: DispatchPreview; onClose: () => void }> = ({ preview, onClose }) => {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);
  const ok = preview.check.eligible;
  return (
    <div role="dialog" aria-modal="true" aria-label={preview.title} data-testid="dispatch-confirm"
      className="fixed inset-0 z-[60] bg-slate-900/40 flex items-center justify-center p-4" onClick={onClose}>
      <div onClick={(e) => e.stopPropagation()} className="bg-white border border-slate-200 rounded-lg w-full max-w-md shadow-xl">
        <div className="px-5 pt-4 pb-3 flex items-start justify-between gap-3 border-b border-slate-100">
          <div>
            <div className="text-[11px] text-slate-500">Xem trước thao tác</div>
            <h3 className="text-sm font-display font-semibold text-slate-900">{preview.title}</h3>
          </div>
          <button type="button" onClick={onClose} aria-label="Đóng" className="p-1 rounded hover:bg-slate-100 text-slate-500">
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="px-5 py-4 space-y-3 text-xs">
          <p className="text-[11px] text-slate-500">Dữ liệu mock · Quy tắc điều phối demo chưa xác minh với BA.</p>
          <dl className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 gap-y-1.5">
            {preview.lines.map((l) => (
              <React.Fragment key={l.label}>
                <dt className="text-slate-500 whitespace-nowrap">{l.label}</dt>
                <dd className="text-slate-900 text-right font-mono-tabular break-words">{l.value}</dd>
              </React.Fragment>
            ))}
          </dl>
          <div className={`flex items-start gap-2 p-2.5 rounded-md border ${ok ? 'bg-emerald-50 border-emerald-200 text-emerald-900' : 'bg-red-50 border-red-200 text-red-900'}`}
            data-testid="dispatch-check">
            {ok ? <CheckCircle2 className="w-4 h-4 shrink-0 mt-px" /> : <XCircle className="w-4 h-4 shrink-0 mt-px" />}
            <span>{preview.check.reason}</span>
          </div>
          {preview.check.warning && (
            <div className="flex items-start gap-2 p-2.5 rounded-md border bg-amber-50 border-amber-200 text-amber-900">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-px" />
              <span>{preview.check.warning}</span>
            </div>
          )}
        </div>
        <div className="px-5 py-3 border-t border-slate-100 flex justify-end gap-2">
          <button type="button" onClick={onClose} className="h-8 px-3 rounded-md border border-slate-200 text-xs text-slate-700 hover:bg-slate-50">Hủy</button>
          <button type="button" disabled={!ok} data-testid="dispatch-confirm-button"
            onClick={() => { preview.run(); onClose(); }}
            className={`h-8 px-3 rounded-md text-xs font-medium text-white disabled:opacity-40 disabled:cursor-not-allowed ${preview.tone === 'danger' ? 'bg-red-600 hover:bg-red-700' : 'bg-slate-900 hover:bg-slate-800'}`}>
            {preview.confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
};
