import { controlClass } from './fieldStyles.js';

/**
 * Select — native dropdown, styled to match Input.
 *
 * Deliberately keeps the platform control (and its keyboard/OS behaviour)
 * rather than rebuilding it; the designed replacement for in-row editing is
 * the Menu popover.
 */
export default function Select({ invalid, className = '', children, ...rest }) {
  const isInvalid = invalid === true || rest['aria-invalid'] === true;

  return (
    <select
      {...rest}
      aria-invalid={isInvalid || undefined}
      className={controlClass({ invalid: isInvalid, className })}
    >
      {children}
    </select>
  );
}
