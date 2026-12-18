const SIZE_STYLES = {
  xs: 'h-6 w-6 text-[10px]',
  sm: 'h-7 w-7 text-[11px]',
  md: 'h-9 w-9 text-[12.5px]',
  lg: 'h-12 w-12 text-[15px]',
};

function initialsFromName(name = '') {
  const parts = String(name).trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return '?';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

/**
 * Avatar — initials-based identity chip.
 *
 * Exposed with role="img" and the person's name as its accessible label. When
 * the avatar sits next to the name already, pass aria-hidden="true" to avoid
 * announcing it twice.
 *
 * @param {string} name
 * @param {'xs'|'sm'|'md'|'lg'} [size]
 * @param {boolean} [ring]  Adds a subtle outline ring.
 */
export default function Avatar({ name, size = 'sm', ring = false, className = '', ...rest }) {
  return (
    <span
      role="img"
      aria-label={name || 'User avatar'}
      title={name || undefined}
      {...rest}
      className={[
        'inline-flex shrink-0 select-none items-center justify-center rounded-full bg-accent-soft font-semibold tracking-wide text-accent-strong',
        SIZE_STYLES[size] ?? SIZE_STYLES.sm,
        ring ? 'ring-2 ring-line' : '',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
    >
      <span aria-hidden="true">{initialsFromName(name)}</span>
    </span>
  );
}
