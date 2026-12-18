import { forwardRef } from 'react';
import Button from './Button.jsx';

/**
 * IconButton — icon-only button with a guaranteed accessible name.
 *
 * `label` becomes the button's aria-label (required). The same text is reused
 * as the native tooltip so sighted users get the hint too; pass `tooltip` when
 * the spoken label needs to be more descriptive than the visible hint.
 *
 * @param {string} label    Accessible name. Required.
 * @param {string} [tooltip] Native title text; defaults to `label`.
 */
const IconButton = forwardRef(function IconButton(
  { label, tooltip, size = 'md', variant = 'icon', ...rest },
  ref
) {
  return (
    <Button
      ref={ref}
      variant={variant}
      size={size}
      aria-label={label}
      title={tooltip ?? label}
      {...rest}
    />
  );
});

export default IconButton;
