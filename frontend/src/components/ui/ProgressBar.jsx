const SIZE_STYLES = {
  sm: 'h-1',
  md: 'h-1.5',
  lg: 'h-2',
};

/**
 * ProgressBar — thin sage progress indicator.
 *
 * The fill transitions on width so value changes read as movement rather than
 * a jump; the transition is skipped under prefers-reduced-motion (Tailwind's
 * motion-reduce variant, reinforced by the global rule in index.css).
 *
 * @param {number} value  Current value (clamped into 0..max).
 * @param {number} [max]
 * @param {string} [label]  Visible label, also used as the accessible name.
 * @param {boolean} [showValue]  Shows the rounded percentage next to the label.
 * @param {'sm'|'md'|'lg'} [size]
 */
export default function ProgressBar({
  value = 0,
  max = 100,
  label,
  showValue = false,
  size = 'md',
  className = '',
  ...rest
}) {
  const safeMax = max > 0 ? max : 100;
  const clamped = Math.min(Math.max(Number(value) || 0, 0), safeMax);
  const percent = (clamped / safeMax) * 100;

  return (
    <div className={className}>
      {label || showValue ? (
        <div className="mb-1.5 flex items-center justify-between gap-2">
          {label ? <span className="text-[12px] text-ink-soft">{label}</span> : <span />}
          {showValue ? (
            <span className="text-[12px] font-medium tabular-nums text-ink-soft">
              {Math.round(percent)}%
            </span>
          ) : null}
        </div>
      ) : null}

      <div
        role="progressbar"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={safeMax}
        aria-valuenow={Math.round(clamped)}
        {...rest}
        className={[
          'w-full overflow-hidden rounded-full bg-surface-sunken',
          SIZE_STYLES[size] ?? SIZE_STYLES.md,
        ].join(' ')}
      >
        <div
          className="h-full rounded-full bg-accent transition-[width] duration-300 ease-out motion-reduce:transition-none"
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  );
}
