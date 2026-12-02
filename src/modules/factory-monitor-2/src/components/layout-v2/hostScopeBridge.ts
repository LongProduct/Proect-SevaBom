import { useEffect, useRef, useState } from 'react';
import type { Building, Floor, PhysicalViewMode, Site } from '../../types/mes';

/**
 * Production Scope bridge for the SEVAGO host page (Global Header → Production Scope).
 * When the host announces `sevago-fm2:host-scope`, the in-page Site / Building / Floor
 * selectors are hidden (no duplicate scope controls) and the host owns the selection:
 *  - app → host `sevago-fm2:scope` with the options and the applied scope on every change
 *    (Layout Explorer, Floor Navigation, search focus … included);
 *  - host → app `sevago-fm2:set-scope` when the user presses Áp dụng.
 * Applied scope: site '' = all Sites (site overview); building '' = site overview;
 * floor '' = building overview; otherwise the floor layout.
 * Standalone (not embedded) the page keeps its own selectors.
 */
export interface HostScope { site: string; building: string; floor: string }
const ORIGIN = () => window.location.origin;
const floorLabel = (f: Floor) => `${f.shortLabel} · ${f.name.replace(/^Tầng \d+\s*·\s*/, '')}`;

export function useHostScopeBridge(p: {
  sites: Site[]; buildings: Building[]; floors: Floor[];
  selectedSiteId: string; buildingId?: string; floorId?: string; physicalViewMode: PhysicalViewMode;
  apply: (scope: HostScope) => void;
}): boolean {
  const embedded = typeof window !== 'undefined' && window.parent !== window;
  const [hostScope, setHostScope] = useState(false);
  const applyRef = useRef(p.apply);
  applyRef.current = p.apply;

  useEffect(() => {
    if (!embedded) return;
    const onMessage = (e: MessageEvent) => {
      if (e.source !== window.parent || e.origin !== ORIGIN()) return;
      const d = e.data as { type?: string; enabled?: boolean; applied?: HostScope };
      if (d?.type === 'sevago-fm2:host-scope') setHostScope(Boolean(d.enabled));
      if (d?.type === 'sevago-fm2:set-scope' && d.applied) applyRef.current({ site: d.applied.site ?? '', building: d.applied.building ?? '', floor: d.applied.floor ?? '' });
    };
    window.addEventListener('message', onMessage);
    window.parent.postMessage({ type: 'sevago-fm2:ready' }, ORIGIN());
    return () => window.removeEventListener('message', onMessage);
  }, [embedded]);

  const site = p.selectedSiteId === 'ALL_SITES' ? '' : p.selectedSiteId;
  const building = !site || p.physicalViewMode === 'SITE_OVERVIEW' ? '' : p.buildingId ?? '';
  const floor = building && p.physicalViewMode === 'FLOOR_LAYOUT' ? p.floorId ?? '' : '';
  useEffect(() => {
    if (!embedded) return;
    window.parent.postMessage({
      type: 'sevago-fm2:scope',
      applied: { site, building, floor },
      options: {
        sites: p.sites.map((s) => ({ id: s.id, name: `${s.code} · ${s.name}` })),
        buildings: p.buildings.map((b) => ({ id: b.id, parent: b.siteId, name: `${b.code} · ${b.name}` })),
        floors: p.floors.map((f) => ({ id: f.id, parent: f.buildingId, name: floorLabel(f) })),
      },
    }, ORIGIN());
  }, [embedded, hostScope, site, building, floor, p.sites, p.buildings, p.floors]);

  return embedded && hostScope;
}
