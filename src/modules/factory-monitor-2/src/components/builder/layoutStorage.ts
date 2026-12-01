/** localStorage persistence for Layout Builder documents. */
import { LayoutDocument, LayoutVersion } from './builderTypes';

const STORAGE_KEY = 'sevago_layout_builder_v1';
const MAX_HISTORY_PER_LAYOUT = 20;

function loadAll(): LayoutDocument[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    return JSON.parse(raw) as LayoutDocument[];
  } catch {
    return [];
  }
}

function saveAll(layouts: LayoutDocument[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(layouts));
  } catch {
    // quota exceeded – trim history
    const trimmed = layouts.map(l => ({ ...l, history: l.history.slice(-5) }));
    localStorage.setItem(STORAGE_KEY, JSON.stringify(trimmed));
  }
}

export const layoutStorage = {
  list(): LayoutDocument[] {
    return loadAll();
  },

  get(id: string): LayoutDocument | null {
    return loadAll().find(l => l.id === id) ?? null;
  },

  save(layout: LayoutDocument): LayoutDocument {
    const all = loadAll();
    const idx = all.findIndex(l => l.id === layout.id);
    const updated = { ...layout, updatedAt: new Date().toISOString() };
    if (idx >= 0) all[idx] = updated;
    else all.push(updated);
    saveAll(all);
    return updated;
  },

  saveVersion(id: string, label: string): LayoutDocument | null {
    const all = loadAll();
    const idx = all.findIndex(l => l.id === id);
    if (idx < 0) return null;
    const layout = all[idx];
    const version: LayoutVersion = {
      version: layout.version,
      savedAt: new Date().toISOString(),
      label,
      objects: JSON.parse(JSON.stringify(layout.objects)),
      wcMappings: JSON.parse(JSON.stringify(layout.wcMappings)),
    };
    const history = [...(layout.history ?? []), version].slice(-MAX_HISTORY_PER_LAYOUT);
    all[idx] = { ...layout, history, version: layout.version + 1, updatedAt: new Date().toISOString() };
    saveAll(all);
    return all[idx];
  },

  duplicate(id: string, newName: string): LayoutDocument | null {
    const original = loadAll().find(l => l.id === id);
    if (!original) return null;
    const now = new Date().toISOString();
    const copy: LayoutDocument = {
      ...JSON.parse(JSON.stringify(original)),
      id: `layout-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      name: newName,
      status: 'DRAFT',
      version: 1,
      history: [],
      createdAt: now,
      updatedAt: now,
      publishedAt: undefined,
    };
    const all = loadAll();
    all.push(copy);
    saveAll(all);
    return copy;
  },

  delete(id: string): void {
    const all = loadAll().filter(l => l.id !== id);
    saveAll(all);
  },

  restoreVersion(id: string, version: number): LayoutDocument | null {
    const all = loadAll();
    const idx = all.findIndex(l => l.id === id);
    if (idx < 0) return null;
    const layout = all[idx];
    const snap = layout.history.find(h => h.version === version);
    if (!snap) return null;
    all[idx] = {
      ...layout,
      objects: JSON.parse(JSON.stringify(snap.objects)),
      wcMappings: JSON.parse(JSON.stringify(snap.wcMappings)),
      updatedAt: new Date().toISOString(),
    };
    saveAll(all);
    return all[idx];
  },

  exportJson(id: string): string | null {
    const layout = loadAll().find(l => l.id === id);
    if (!layout) return null;
    return JSON.stringify(layout, null, 2);
  },

  importJson(json: string): LayoutDocument | null {
    try {
      const layout = JSON.parse(json) as LayoutDocument;
      if (!layout.id || !layout.name || !Array.isArray(layout.objects)) return null;
      const now = new Date().toISOString();
      const imported: LayoutDocument = {
        ...layout,
        id: `layout-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        name: `${layout.name} (imported)`,
        status: 'DRAFT',
        history: [],
        createdAt: now,
        updatedAt: now,
        publishedAt: undefined,
      };
      const all = loadAll();
      all.push(imported);
      saveAll(all);
      return imported;
    } catch {
      return null;
    }
  },
};
