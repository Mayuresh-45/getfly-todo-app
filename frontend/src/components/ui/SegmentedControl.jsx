import { useRef } from 'react';

const SIZE_STYLES = {
  sm: 'px-2 py-0.5 text-[12px]',
  md: 'px-2.5 py-1 text-[12.5px]',
};

/**
 * SegmentedControl — a radio group rendered as a row of segments.
 *
 * Uses role="radiogroup"/"radio" with a roving tabindex, so the whole group is
 * a single tab stop and Arrow keys / Home / End move (and select) between
 * options, exactly as expected of a native radio group.
 *
 * @param {{value: string, label: string, dot?: string}[]} options
 *   `dot` is an optional background utility class rendered as a leading dot.
 * @param {string}   value      Currently selected option value.
 * @param {(value: string) => void} onChange
 * @param {string}   [label]    Accessible name for the group.
 * @param {'sm'|'md'} [size]
 */
export default function SegmentedControl({
  options = [],
  value,
  onChange,
  label,
  size = 'md',
  className = '',
}) {
  const itemRefs = useRef([]);
  const count = options.length;
  const selectedIndex = options.findIndex((option) => option.value === value);
  // With no match, fall back to the first segment so the group stays reachable.
  const tabbableIndex = selectedIndex === -1 ? 0 : selectedIndex;

  const selectAt = (index) => {
    const option = options[index];
    if (!option) return;
    onChange?.(option.value);
    itemRefs.current[index]?.focus();
  };

  const onKeyDown = (event) => {
    if (!count) return;
    const from = selectedIndex === -1 ? 0 : selectedIndex;
    let next = null;

    if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
      next = (from + 1) % count;
    } else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
      next = (from - 1 + count) % count;
    } else if (event.key === 'Home') {
      next = 0;
    } else if (event.key === 'End') {
      next = count - 1;
    }

    if (next === null) return;
    event.preventDefault();
    selectAt(next);
  };

  return (
    <div
      role="radiogroup"
      aria-label={label}
      onKeyDown={onKeyDown}
      className={[
        'inline-flex rounded-md border border-line bg-surface p-0.5',
        className,
      ].join(' ')}
    >
      {options.map((option, index) => {
        const isSelected = option.value === value;
        return (
          <button
            key={option.value}
            ref={(node) => {
              itemRefs.current[index] = node;
            }}
            type="button"
            role="radio"
            aria-checked={isSelected}
            tabIndex={index === tabbableIndex ? 0 : -1}
            onClick={() => onChange?.(option.value)}
            className={[
              'inline-flex items-center justify-center gap-1.5 rounded-[5px] transition-colors focus-visible:outline-none focus-visible:shadow-focus',
              SIZE_STYLES[size] ?? SIZE_STYLES.md,
              isSelected
                ? 'bg-accent-soft font-medium text-accent-strong'
                : 'text-ink-soft hover:text-ink',
            ].join(' ')}
          >
            {option.dot ? (
              <span
                aria-hidden="true"
                className={`h-1.5 w-1.5 shrink-0 rounded-full ${option.dot}`}
              />
            ) : null}
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
