import { forwardRef } from 'react';
import { Loader2 } from 'lucide-react';

// Shared geometry + interaction states for every button in the app.
// `focus-visible:shadow-focus` is the single focus ring token from index.css,
// so keyboard focus looks identical across all variants.
const BASE =
  'inline-flex shrink-0 select-none items-center justify-center gap-1.5 whitespace-nowrap rounded-md font-medium transition-colors focus-visible:outline-none focus-visible:shadow-focus disabled:cursor-not-allowed disabled:opacity-60';

// Hover/active are gated behind `enabled:` so a disabled button never reacts
// to the pointer while still keeping its dimmed, non-interactive appearance.
const VARIANTS = {
  primary:
    'bg-accent text-white enabled:hover:bg-accent-strong enabled:active:bg-accent-strong',
  secondary:
    'border border-line bg-surface text-ink-soft enabled:hover:bg-surface-muted enabled:hover:text-ink enabled:active:bg-surface-sunken',
  ghost:
    'text-ink-soft enabled:hover:bg-surface-muted enabled:hover:text-ink enabled:active:bg-surface-sunken',
  danger:
    'border border-priority-high/30 bg-surface text-priority-high enabled:hover:bg-priority-high enabled:hover:text-white enabled:active:bg-priority-high',
  // Square, icon-only geometry. Pair with IconButton for accessible labelling.
  icon: 'text-muted enabled:hover:bg-surface-muted enabled:hover:text-ink enabled:active:bg-surface-sunken',
};

const SIZES = {
  sm: 'h-8 px-2.5 text-[12.5px]',
  md: 'h-9 px-3 text-[13px]',
};

const ICON_SIZES = {
  sm: 'h-7 w-7',
  md: 'h-9 w-9',
};

const SPINNER_SIZE = { sm: 13, md: 15 };

/**
 * Button — primary / secondary / ghost / danger / icon.
 *
 * @param {'primary'|'secondary'|'ghost'|'danger'|'icon'} [variant]
 * @param {'sm'|'md'} [size]
 * @param {boolean} [loading]  Swaps the label for a spinner and blocks clicks.
 * @param {boolean} [disabled]
 */
const Button = forwardRef(function Button(
  {
    variant = 'primary',
    size = 'md',
    loading = false,
    disabled = false,
    className = '',
    type = 'button',
    children,
    ...rest
  },
  ref
) {
  const isIcon = variant === 'icon';

  const classes = [
    BASE,
    (isIcon ? ICON_SIZES[size] : SIZES[size]) ?? (isIcon ? ICON_SIZES.md : SIZES.md),
    VARIANTS[variant] ?? VARIANTS.primary,
    className,
  ].join(' ');

  return (
    <button
      ref={ref}
      type={type}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={classes}
      {...rest}
    >
      {loading ? (
        <>
          <Loader2
            size={SPINNER_SIZE[size] ?? SPINNER_SIZE.md}
            className="animate-spin"
            aria-hidden="true"
          />
          {isIcon ? null : children}
        </>
      ) : (
        children
      )}
    </button>
  );
});

export default Button;
