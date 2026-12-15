import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Clock, Copy, Download, FilePlus, History, Layers, Pencil,
  Plus, Trash2, Upload, X,
} from '../../shared-icons';
import { LayoutDocument, LayoutStatus, newLayoutId } from './builderTypes';
import { layoutStorage } from './layoutStorage';
import { ensureExistingLayouts } from './existingLayouts';
import { Building, Floor, Site } from '../../types/mes';

interface Props {
  sites: Site[];
  buildings: Building[];
  floors: Floor[];
  onEdit: (layout: LayoutDocument) => void;
  onClose: () => void;
}

function emptyLayout(name: string, floorId: string, buildingId: string, siteId: string, w: number, h: number): LayoutDocument {
  const now = new Date().toISOString();
  return {
    id: newLayoutId(),
    name,
    version: 1,
    status: 'DRAFT',
    floorId,
    buildingId,
    siteId,
    canvasWidth: w,
    canvasHeight: h,
    objects: [],
    wcMappings: [],
    history: [],
    createdAt: now,
    updatedAt: now,
  };
}

function StatusBadge({ status }: { status: LayoutStatus }) {
  return (
    <span className={`text-[9px] font-semibold uppercase px-1.5 py-0.5 rounded-full ${
      status === 'PUBLISHED' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
    }`}>
      {status}
    </span>
  );
}

export const LayoutManager: React.FC<Props> = ({ sites, buildings, floors, onEdit, onClose }) => {
  const [layouts, setLayouts] = useState<LayoutDocument[]>(() => layoutStorage.list());
  const [creating, setCreating] = useState(false);
  const [newName, setNewName] = useState('');
  const [newFloorId, setNewFloorId] = useState(floors[0]?.id ?? '');
  const [newW, setNewW] = useState(1800);
  const [newH, setNewH] = useState(900);
  const [historyFor, setHistoryFor] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const importRef = useRef<HTMLInputElement>(null);

  const refresh = useCallback(() => setLayouts(layoutStorage.list()), []);

  // Ensure built-in layouts are in storage whenever the manager opens
  useEffect(() => {
    ensureExistingLayouts();
    refresh();
  }, []);

  const notify = (msg: string) => { setNotice(msg); setTimeout(() => setNotice(null), 3000); };

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim() || !newFloorId) return;
    const floor = floors.find(f => f.id === newFloorId);
    if (!floor) return;
    const layout = emptyLayout(newName.trim(), floor.id, floor.buildingId, floor.siteId, newW, newH);
    layoutStorage.save(layout);
    refresh();
    setCreating(false);
    setNewName('');
    notify(`Đã tạo Layout "${layout.name}"`);
    onEdit(layout);
  };

  const handleDuplicate = (layout: LayoutDocument) => {
    const copy = layoutStorage.duplicate(layout.id, `${layout.name} (copy)`);
    if (copy) { refresh(); notify(`Đã nhân bản thành "${copy.name}"`); }
  };

  const handleDelete = (layout: LayoutDocument) => {
    if (!confirm(`Xóa Layout "${layout.name}"? Hành động không thể hoàn tác.`)) return;
    layoutStorage.delete(layout.id);
    refresh();
    notify('Đã xóa.');
  };

  const handleExport = (layout: LayoutDocument) => {
    const json = layoutStorage.exportJson(layout.id);
    if (!json) return;
    const blob = new Blob([json], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `${layout.name.replace(/\s+/g, '_')}.layout.json`;
    a.click();
    URL.revokeObjectURL(a.href);
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = ev => {
      const layout = layoutStorage.importJson(ev.target?.result as string);
      if (layout) { refresh(); notify(`Đã import "${layout.name}"`); }
      else notify('Import thất bại: file không hợp lệ.');
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleRestoreVersion = (layoutId: string, version: number) => {
    const restored = layoutStorage.restoreVersion(layoutId, version);
    if (restored) { refresh(); setHistoryFor(null); notify(`Đã khôi phục version ${version}`); }
  };

  const floorMap = new Map(floors.map(f => [f.id, f]));
  const buildingMap = new Map(buildings.map(b => [b.id, b]));
  const siteMap = new Map(sites.map(s => [s.id, s]));

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-3xl max-h-[85vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200 shrink-0">
          <div className="flex items-center gap-2">
            <Layers className="w-5 h-5 text-blue-600" />
            <h2 className="text-base font-semibold text-slate-900">Quản lý Layout</h2>
            <span className="text-xs text-slate-500 ml-1">{layouts.length} layout</span>
          </div>
          <button type="button" onClick={onClose} className="p-1.5 rounded hover:bg-slate-100 text-slate-500">
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Notice */}
        {notice && (
          <div className="bg-emerald-50 border-b border-emerald-200 px-5 py-2 text-xs text-emerald-800 shrink-0">{notice}</div>
        )}

        {/* Actions */}
        <div className="flex items-center gap-2 px-5 py-3 border-b border-slate-100 shrink-0">
          <button
            type="button"
            onClick={() => setCreating(v => !v)}
            className="flex items-center gap-1.5 h-8 px-3 rounded bg-blue-600 hover:bg-blue-700 text-white text-xs font-medium"
          >
            <Plus className="w-3.5 h-3.5" /> Tạo Layout mới
          </button>
          <button
            type="button"
            onClick={() => importRef.current?.click()}
            className="flex items-center gap-1.5 h-8 px-3 rounded border border-slate-200 hover:bg-slate-50 text-xs text-slate-700"
          >
            <Upload className="w-3.5 h-3.5" /> Import JSON
          </button>
          <input ref={importRef} type="file" accept=".json" className="hidden" onChange={handleImport} />
        </div>

        {/* Create form */}
        {creating && (
          <form onSubmit={handleCreate} className="px-5 py-4 border-b border-blue-100 bg-blue-50/50 shrink-0 space-y-3">
            <div className="text-xs font-semibold text-blue-900">Tạo Layout mới</div>
            <div className="grid grid-cols-3 gap-2">
              <input
                type="text"
                value={newName}
                onChange={e => setNewName(e.target.value)}
                placeholder="Tên Layout..."
                required
                className="col-span-2 h-8 px-2 rounded border border-slate-300 bg-white text-xs"
              />
              <select
                value={newFloorId}
                onChange={e => setNewFloorId(e.target.value)}
                className="h-8 px-2 rounded border border-slate-300 bg-white text-xs"
              >
                {floors.map(f => <option key={f.id} value={f.id}>{buildingMap.get(f.buildingId)?.code} · {f.shortLabel} · {f.name}</option>)}
              </select>
            </div>
            <div className="grid grid-cols-4 gap-2">
              <label className="col-span-2 text-[10px] text-slate-600">
                Canvas W (px)
                <input type="number" value={newW} onChange={e => setNewW(Number(e.target.value))} min={800} max={5000}
                  className="mt-0.5 w-full h-7 px-2 rounded border border-slate-300 bg-white text-xs font-mono-tabular" />
              </label>
              <label className="col-span-2 text-[10px] text-slate-600">
                Canvas H (px)
                <input type="number" value={newH} onChange={e => setNewH(Number(e.target.value))} min={500} max={3000}
                  className="mt-0.5 w-full h-7 px-2 rounded border border-slate-300 bg-white text-xs font-mono-tabular" />
              </label>
            </div>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setCreating(false)} className="h-7 px-3 rounded text-xs text-slate-600 hover:bg-slate-200/60">Hủy</button>
              <button type="submit" className="h-7 px-3 rounded bg-slate-900 text-white text-xs font-medium">Tạo & mở Editor</button>
            </div>
          </form>
        )}

        {/* Layout list */}
        <div className="flex-1 overflow-y-auto mes-scroll">
          {layouts.length === 0 ? (
            <div className="p-10 text-center text-sm text-slate-400">
              <FilePlus className="w-10 h-10 mx-auto mb-3 text-slate-300" />
              Chưa có Layout nào. Tạo mới để bắt đầu.
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {layouts.map(layout => {
                const floor = floorMap.get(layout.floorId);
                const building = floor ? buildingMap.get(floor.buildingId) : undefined;
                const site = layout.siteId ? siteMap.get(layout.siteId) : undefined;
                return (
                  <div key={layout.id} className="px-5 py-3 hover:bg-slate-50 transition-colors">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-semibold text-slate-900 text-sm truncate">{layout.name}</span>
                          <StatusBadge status={layout.status} />
                          <span className="text-[10px] text-slate-400 font-mono-tabular">v{layout.version}</span>
                        </div>
                        <div className="text-[11px] text-slate-500 mt-0.5 truncate">
                          {site?.code ?? '—'} · {building?.code ?? '—'} · {floor?.shortLabel ?? '—'} ({floor?.name ?? 'Unknown floor'})
                        </div>
                        <div className="text-[10px] text-slate-400 mt-0.5 font-mono-tabular">
                          {layout.canvasWidth}×{layout.canvasHeight} · {layout.objects.length} objects · {layout.wcMappings.length} WC mapped
                        </div>
                        <div className="text-[10px] text-slate-400 mt-0.5">
                          Updated {new Date(layout.updatedAt).toLocaleString('vi-VN')}
                        </div>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <button type="button" onClick={() => onEdit(layout)}
                          className="flex items-center gap-1 h-7 px-2 rounded border border-slate-200 hover:border-blue-400 hover:bg-blue-50 text-xs text-slate-700 transition-colors">
                          <Pencil className="w-3 h-3" /> Chỉnh sửa
                        </button>
                        <button type="button" onClick={() => handleDuplicate(layout)}
                          className="h-7 w-7 flex items-center justify-center rounded border border-slate-200 hover:bg-slate-100 text-slate-500 transition-colors" title="Nhân bản">
                          <Copy className="w-3.5 h-3.5" />
                        </button>
                        <button type="button" onClick={() => handleExport(layout)}
                          className="h-7 w-7 flex items-center justify-center rounded border border-slate-200 hover:bg-slate-100 text-slate-500 transition-colors" title="Export JSON">
                          <Download className="w-3.5 h-3.5" />
                        </button>
                        {layout.history.length > 0 && (
                          <button type="button" onClick={() => setHistoryFor(layout.id === historyFor ? null : layout.id)}
                            className="h-7 w-7 flex items-center justify-center rounded border border-slate-200 hover:bg-slate-100 text-slate-500 transition-colors" title="Lịch sử">
                            <History className="w-3.5 h-3.5" />
                          </button>
                        )}
                        <button type="button" onClick={() => handleDelete(layout)}
                          className="h-7 w-7 flex items-center justify-center rounded border border-red-200 hover:bg-red-50 text-red-500 transition-colors" title="Xóa">
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    {/* Version history */}
                    {historyFor === layout.id && layout.history.length > 0 && (
                      <div className="mt-2 ml-2 border-l-2 border-slate-200 pl-3 space-y-1">
                        <div className="text-[10px] font-semibold text-slate-600 uppercase tracking-wide flex items-center gap-1 mb-1">
                          <Clock className="w-3 h-3" /> Lịch sử ({layout.history.length})
                        </div>
                        {[...layout.history].reverse().map(v => (
                          <div key={v.version} className="flex items-center justify-between gap-2 text-[10px]">
                            <span className="text-slate-600 font-mono-tabular">v{v.version} · {v.label}</span>
                            <span className="text-slate-400">{new Date(v.savedAt).toLocaleString('vi-VN')}</span>
                            <button type="button" onClick={() => handleRestoreVersion(layout.id, v.version)}
                              className="text-blue-600 hover:underline">Khôi phục</button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
