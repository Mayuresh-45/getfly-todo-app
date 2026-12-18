import { controlClass } from './fieldStyles.js';

/**
 * Input — single-line text control.
 *
 * Reads `invalid` directly, or infers it from an `aria-invalid` attribute set
 * by Field, so the error border always matches what assistive tech is told.
 */
export default function Input({ invalid, className = '', ...rest }) {
  const isInvalid = invalid === true || rest['aria-invalid'] === true;

  return (
    <input
      {...rest}
      aria-invalid={isInvalid || undefined}
      className={controlClass({ invalid: isInvalid, className })}
    />
  );
}
