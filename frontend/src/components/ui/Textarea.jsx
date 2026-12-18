import { controlClass } from './fieldStyles.js';

/**
 * Textarea — multi-line text control. Height is driven by `rows` so it stays
 * predictable inside compact layouts.
 */
export default function Textarea({ invalid, rows = 3, className = '', ...rest }) {
  const isInvalid = invalid === true || rest['aria-invalid'] === true;

  return (
    <textarea
      rows={rows}
      {...rest}
      aria-invalid={isInvalid || undefined}
      className={controlClass({
        invalid: isInvalid,
        height: 'min-h-[64px] resize-none py-2',
        className,
      })}
    />
  );
}
