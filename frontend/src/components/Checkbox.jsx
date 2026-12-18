import { Check } from 'lucide-react';

// Square completion toggle. Kept small and quiet so the title stays dominant.
// Hover only tints the border; the checked fill is the single strong moment.
export default function Checkbox({ checked, onChange, label }) {
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={checked}
      aria-label={label}
      onClick={onChange}
      className={[
        'mt-[3px] flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-[5px] border transition-colors',
        'focus-visible:outline-none focus-visible:shadow-focus',
        checked
          ? 'border-accent bg-accent text-white'
          : 'border-line-strong bg-surface text-transparent hover:border-accent hover:bg-accent-soft/60 active:bg-accent-soft',
      ].join(' ')}
    >
      <Check size={12} strokeWidth={3} aria-hidden="true" />
    </button>
  );
}
