import type { ComponentProps, ReactNode } from 'react';
import '../../../shared-form-fields.css';

/* SEVAGO Shared Form Fields inside the Factory Monitor 2 frame.
   The frame uses the engine of the host page (same origin): one source, no copied component.
   <select>, number and date inputs stay in JSX as value holders; the engine draws the shared control. */
interface SharedFormFields { watch(root: Element): { scan(): void; destroy(): void } }

export function startSharedFields(root: Element): void {
  try {
    copyHostFont();
    (window.parent as unknown as { SEVAGO_FORM_FIELDS?: SharedFormFields }).SEVAGO_FORM_FIELDS?.watch(root);
  } catch {
    // Frame opened without the SEVAGO host: native controls stay usable.
  }
}

/** Shared fields use the Inter font already embedded in the host page. */
function copyHostFont(): void {
  for (const sheet of window.parent.document.styleSheets) {
    for (const rule of sheet.cssRules) {
      if (rule.cssText.startsWith('@font-face') && /font-family:\s*"?Inter"?;/.test(rule.cssText)) {
        const style = document.createElement('style');
        style.textContent = rule.cssText;
        document.head.append(style);
        return;
      }
    }
  }
}

/** Shared text / search box. Layout classes only in className. */
export function TextBox({ kind = '', className = '', clearLabel = kind === 'search' ? 'Xóa nội dung' : '', ...input }: ComponentProps<'input'> & { kind?: 'search' | ''; clearLabel?: string }) {
  return (
    <span className={`ff-control ${className}`.trim()} data-ff-text={kind} data-ff-clear={clearLabel || 'false'}>
      <input type={kind === 'search' ? 'search' : 'text'} {...input} className="ff-input" />
    </span>
  );
}

/** Shared checkbox with its label. */
export function CheckField({ children, ...input }: Omit<ComponentProps<'input'>, 'type' | 'className'> & { children: ReactNode }) {
  return <div><label className="ff-choice"><input type="checkbox" {...input} /><span>{children}</span></label></div>;
}
