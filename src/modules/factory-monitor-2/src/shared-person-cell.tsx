/* Thin React adapter. Person value contract and markup belong to src/shared-person.js. */
import React from 'react';
import '../../../shared-person.js';
import '../../../shared-person.css';
import { system } from './shared-icons';
import type { Worker } from './types/mes';

type Props = { worker?: Pick<Worker, 'code' | 'fullName'>; value?: unknown; type?: 'person' | 'createdby' | 'modifiedby' };
const escape = (v: unknown) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

export function PersonCell({ worker, value, type = 'person' }: Props) {
  const person = (window as any).SEVAGO_PERSON;
  const source = worker ? { employeeId: worker.code, fullName: worker.fullName } : value;
  const icon = (name: string) => system().create({ name, size: 16, className: 'ico' }, { document }).outerHTML;
  return <span className="shared-person-host" title={person.format(source)} dangerouslySetInnerHTML={{ __html: person.render(source, { esc: escape, marked: escape, icon, type }) }} />;
}
