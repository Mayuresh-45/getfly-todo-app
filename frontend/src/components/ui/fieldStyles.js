// Shared styling for the text-like form controls (Input / Select / Textarea).
// Keeping these classes in one place is what makes the focus ring genuinely
// unified across every control, and gives disabled/invalid states one source
// of truth.

export const CONTROL_BASE =
  'w-full rounded-md border bg-surface px-2.5 text-[13.5px] text-ink placeholder:text-muted transition-colors focus-visible:outline-none focus-visible:shadow-focus disabled:cursor-not-allowed disabled:bg-surface-muted disabled:text-muted';

export const CONTROL_NORMAL = 'border-line focus-visible:border-accent';

export const CONTROL_INVALID =
  'border-priority-high focus-visible:border-priority-high';

/**
 * Compose the full className for a control.
 *
 * @param {boolean} [invalid]   Applies the error border.
 * @param {string}  [height]    Height/padding classes for the specific control.
 * @param {string}  [className] Extra classes from the caller (appended last).
 */
export function controlClass({ invalid = false, height = 'h-9', className = '' } = {}) {
  return [
    CONTROL_BASE,
    height,
    invalid ? CONTROL_INVALID : CONTROL_NORMAL,
    className,
  ]
    .filter(Boolean)
    .join(' ');
}
