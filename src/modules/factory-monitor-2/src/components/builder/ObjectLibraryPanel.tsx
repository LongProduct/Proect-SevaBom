import React, { useMemo, useState } from 'react';
import { ChevronDown, ChevronRight, Search } from '../../shared-icons';
import { CAPABILITY_LABEL, OBJECT_CATALOG, ObjectCatalogGroup, ObjectCatalogItem } from '../object-library';
import { renderObjectSVG } from './objectRenderer';
import { capabilitySummary } from '../object-library/ComponentGuidelines';
import { componentClassOfType } from '../../utils/componentCapabilities';

const LAYER_LABELS: Record<ObjectCatalogGroup, string> = {
  ARCHITECTURE: 'Architecture',
  NAVIGATION: 'Navigation',
  EQUIPMENT: 'Equipment',
  FURNITURE: 'Furniture',
  RUNTIME: 'Runtime Overlays',
};

const LAYER_COLORS: Record<ObjectCatalogGroup, string> = {
  ARCHITECTURE: 'text-slate-700 bg-slate-100',
  NAVIGATION: 'text-[#4f7f6a] bg-[#E5F0EA]',
  EQUIPMENT: 'text-amber-800 bg-amber-50',
  FURNITURE: 'text-emerald-800 bg-emerald-50',
  RUNTIME: 'text-blue-800 bg-blue-50',
};

interface Props {
  onDragStart: (typeId: string, defaultW: number, defaultH: number, e: React.DragEvent) => void;
}

export const ObjectLibraryPanel: React.FC<Props> = ({ onDragStart }) => {
  const [search, setSearch] = useState('');
  const [collapsed, setCollapsed] = useState<Record<ObjectCatalogGroup, boolean>>({
    ARCHITECTURE: false,
    NAVIGATION: true,
    EQUIPMENT: true,
    FURNITURE: true,
    RUNTIME: true,
  });

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    return q ? OBJECT_CATALOG.filter(o => o.name.toLowerCase().includes(q) || o.summary.toLowerCase().includes(q)) : OBJECT_CATALOG;
  }, [search]);

  const byLayer = useMemo(() => {
    const layers: ObjectCatalogGroup[] = ['ARCHITECTURE', 'NAVIGATION', 'EQUIPMENT', 'FURNITURE', 'RUNTIME'];
    return layers.map(layer => ({
      layer,
      items: filtered.filter(o => o.group === layer),
    }));
  }, [filtered]);

  return (
    <div className="flex flex-col h-full bg-white border-r border-slate-200 w-56 shrink-0 overflow-hidden">
      <div className="px-3 py-2 border-b border-slate-200 shrink-0">
        <div className="text-[11px] font-semibold text-slate-600 uppercase tracking-wide mb-1.5">Object Library</div>
        <div className="relative">
          <Search className="w-3 h-3 absolute left-2 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Tìm object..."
            className="w-full h-7 pl-6 pr-2 rounded border border-slate-200 bg-slate-50 text-xs"
          />
        </div>
      </div>

      <div className="flex-1 overflow-y-auto mes-scroll">
        {byLayer.map(({ layer, items }) => {
          if (items.length === 0) return null;
          const isCollapsed = collapsed[layer] && !search.trim();
          return (
            <div key={layer} className="border-b border-slate-100">
              <button
                type="button"
                onClick={() => setCollapsed(c => ({ ...c, [layer]: !c[layer] }))}
                className="w-full flex items-center gap-1.5 px-3 py-1.5 hover:bg-slate-50 text-left"
              >
                {isCollapsed ? <ChevronRight className="w-3 h-3 text-slate-400 shrink-0" /> : <ChevronDown className="w-3 h-3 text-slate-400 shrink-0" />}
                <span className={`text-[10px] font-semibold uppercase tracking-wide px-1.5 py-0.5 rounded ${LAYER_COLORS[layer]}`}>
                  {LAYER_LABELS[layer]}
                </span>
                <span className="ml-auto text-[10px] text-slate-400">{items.length}</span>
              </button>
              {!isCollapsed && (() => {
                // Equipment: Machine Library V2 categories (HTJ, Gia công, Đúc & tạo hình, …) as sub-headings.
                const cats = [...new Set(items.map(i => i.machineCategory ?? ''))];
                return cats.map(cat => (
                  <div key={cat || 'other'}>
                    {cat && <div className="px-3 pt-1.5 pb-0.5 text-[9px] font-semibold text-slate-500" data-machine-category={cat}>{cat}</div>}
                    <div className="pb-1 px-2 grid grid-cols-2 gap-1">
                      {items.filter(i => (i.machineCategory ?? '') === cat).map(item => (
                        <ObjectTile key={item.id} item={item} onDragStart={onDragStart} />
                      ))}
                    </div>
                  </div>
                ));
              })()}
            </div>
          );
        })}
      </div>

      <div className="px-3 py-2 border-t border-slate-100 text-[10px] text-slate-400 shrink-0">
        Kéo object vào canvas để đặt
      </div>
    </div>
  );
};

const ObjectTile: React.FC<{
  item: ObjectCatalogItem;
  onDragStart: (typeId: string, defaultW: number, defaultH: number, e: React.DragEvent) => void;
}> = ({ item, onDragStart }) => {
  const [hovered, setHovered] = useState(false);
  const isMachine = Boolean(item.machineCategory);
  const previewW = isMachine ? 46 : Math.min(item.defaultWidth, 60);
  const previewH = isMachine ? 48 : Math.min(item.defaultHeight, 40);

  return (
    <div
      draggable
      data-library-item={item.id}
      onDragStart={e => onDragStart(item.id, item.defaultWidth, item.defaultHeight, e)}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      title={`${item.summary}${item.capability ? `\nCapability: ${CAPABILITY_LABEL[item.capability]}` : ''}\n${capabilitySummary(item.id)}`}
      data-component-class={componentClassOfType(item.id)}
      data-capability={item.capability}
      className={`flex flex-col items-center gap-1 p-1.5 rounded border cursor-grab active:cursor-grabbing select-none transition-colors ${
        hovered ? 'border-blue-300 bg-blue-50/60' : 'border-slate-200 bg-slate-50/40 hover:border-slate-300'
      }`}
    >
      <div className="flex items-center justify-center" style={{ width: previewW + 8, height: previewH + 8 }}>
        {renderObjectSVG(item.id, previewW, previewH)}
      </div>
      <span className="text-[9px] text-slate-600 text-center leading-tight line-clamp-2 w-full">{item.name}</span>
    </div>
  );
};
