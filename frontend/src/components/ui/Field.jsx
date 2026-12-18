import { Children, cloneElement, isValidElement, useId } from 'react';

/**
 * Field — label + control + hint/error wrapper.
 *
 * Owns all the accessibility wiring for a single form control:
 *   - generates an id (or reuses one you pass) and points <label htmlFor> at it
 *   - links hint and error text through aria-describedby
 *   - flags the control with aria-invalid when `error` is set
 *   - marks the control with aria-required (not the native `required`
 *     attribute, so existing custom validation keeps working unchanged)
 *
 * The control is the single child element; its own props win when it already
 * declares an id or aria-describedby.
 *
 * @param {string} [label]
 * @param {string} [hint]   Helper text shown under the control.
 * @param {string} [error]  Error message; replaces the hint's emphasis.
 * @param {boolean} [required]
 * @param {string} [id]     Explicit control id (defaults to a generated one).
 */
export default function Field({
  label,
  hint,
  error,
  required = false,
  id,
  className = '',
  children,
}) {
  const generatedId = useId();
  const fieldId = id ?? `field-${generatedId.replace(/:/g, '')}`;
  const hintId = hint ? `${fieldId}-hint` : undefined;
  const errorId = error ? `${fieldId}-error` : undefined;

  const child = Children.only(children);

  let describedBy = [errorId, hintId].filter(Boolean).join(' ');
  let controlId = fieldId;

  if (isValidElement(child)) {
    const childDescribedBy = child.props['aria-describedby'];
    describedBy = [childDescribedBy, describedBy].filter(Boolean).join(' ');
    controlId = child.props.id ?? fieldId;
  }

  const control = isValidElement(child)
    ? cloneElement(child, {
        id: controlId,
        'aria-describedby': describedBy || undefined,
        'aria-invalid': error ? true : child.props['aria-invalid'],
        'aria-required': required ? true : child.props['aria-required'],
      })
    : child;

  return (
    <div className={['flex flex-col', className].join(' ')}>
      {label ? (
        <label
          htmlFor={controlId}
          className="mb-1 block text-[12.5px] font-medium text-ink-soft"
        >
          {label}
          {required ? (
            <>
              <span aria-hidden="true" className="ml-0.5 text-priority-high">
                *
              </span>
              <span className="sr-only"> (required)</span>
            </>
          ) : null}
        </label>
      ) : null}

      {control}

      {hint ? (
        <p id={hintId} className="mt-1 text-[12px] leading-4 text-muted">
          {hint}
        </p>
      ) : null}

      {error ? (
        <p id={errorId} role="alert" className="mt-1 text-[12px] leading-4 text-priority-high">
          {error}
        </p>
      ) : null}
    </div>
  );
}
