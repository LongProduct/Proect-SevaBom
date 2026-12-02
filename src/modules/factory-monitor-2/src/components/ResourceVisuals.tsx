import { machineAssetMarkup, machineViewBox } from './object-library/machineV2Assets';
import { variantForMachine } from '../utils/machineTypes';
import React from 'react';
import { Machine, Worker } from '../types/mes';

const AVATAR_PALETTES = [
  { bg: '#DBEAFE', text: '#1E40AF', ring: '#93C5FD' },
  { bg: '#DCFCE7', text: '#166534', ring: '#86EFAC' },
  { bg: '#FEF3C7', text: '#92400E', ring: '#FCD34D' },
  { bg: '#E0E7FF', text: '#3730A3', ring: '#A5B4FC' },
  { bg: '#CCFBF1', text: '#115E59', ring: '#5EEAD4' },
  { bg: '#FCE7F3', text: '#9D174D', ring: '#F9A8D4' },
];

export function getWorkerInitials(fullName: string): string {
  const clean = fullName.replace(/\([^)]*\)/g, '').trim();
  const parts = clean.split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'NV';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function hashId(str: string): number {
  let h = 0;
  for (let i = 0; i < str.length; i++) {
    h = (h * 31 + str.charCodeAt(i)) | 0;
  }
  return Math.abs(h);
}

export const WorkerAvatar: React.FC<{
  worker: Worker;
  size?: 'xs' | 'sm' | 'md' | 'lg';
  className?: string;
}> = React.memo(({ worker, size = 'sm', className = '' }) => {
  const palette = AVATAR_PALETTES[hashId(worker.id) % AVATAR_PALETTES.length];
  const initials = getWorkerInitials(worker.fullName);

  const dims =
    size === 'xs'
      ? 'w-4 h-4 text-[7px]'
      : size === 'sm'
      ? 'w-5 h-5 text-[8px]'
      : size === 'md'
      ? 'w-6 h-6 text-[9px]'
      : 'w-8 h-8 text-[11px]';

  return (
    <span
      style={{
        backgroundColor: palette.bg,
        color: palette.text,
        borderColor: palette.ring,
      }}
      className={`inline-flex items-center justify-center rounded-full border font-bold tracking-tight shrink-0 select-none ${dims} ${className}`}
    >
      {initials}
    </span>
  );
});

export type MachineVisualKind =
  | 'LASER'
  | 'PUK'
  | 'POLISH'
  | 'CNC_MM'
  | 'CASTING'
  | 'WAX_3D'
  | 'PLATING'
  | 'GENERIC';

export function resolveMachineVisualKind(
  machine?: Machine,
  hintText?: string
): MachineVisualKind {
  const raw = `${machine?.assetCode ?? ''} ${machine?.machineGroup ?? ''} ${hintText ?? ''}`.toLowerCase();
  if (raw.includes('lsr') || raw.includes('laser')) return 'LASER';
  if (raw.includes('puk')) return 'PUK';
  if (raw.includes('pol') || raw.includes('đánh bóng') || raw.includes('polish')) return 'POLISH';
  if (raw.includes('m-mm') || raw.includes('phay') || raw.includes('cnc')) return 'CNC_MM';
  if (raw.includes('cast') || raw.includes('đúc')) return 'CASTING';
  if (raw.includes('3dw') || raw.includes('sáp') || raw.includes('3d')) return 'WAX_3D';
  if (raw.includes('plat') || raw.includes('xi mạ')) return 'PLATING';
  return 'GENERIC';
}

/**
 * Compact machine glyph for Seat cards and panels — the same Machine Library V2
 * SVG (no separate icon set). Motion runs only while the machine is ON.
 */
export const MachineIllustration2D: React.FC<{
  machine?: Machine;
  hintText?: string;
  isRunning?: boolean;
  isSetup?: boolean;
  className?: string;
}> = React.memo(({ machine, isRunning = false, className = 'w-5 h-5' }) => {
  const variant = variantForMachine(machine);
  return (
    <svg viewBox={machineViewBox(variant)} preserveAspectRatio="xMidYMid meet" className={`${className} ${isRunning ? 'mv2-running' : 'mv2-stopped'}`}
      aria-hidden="true" data-machine-variant={variant}
      dangerouslySetInnerHTML={{ __html: machineAssetMarkup(variant) }} />
  );
});
