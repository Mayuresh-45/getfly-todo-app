import { STATUS_LABELS } from '../services/constants.js';

// All three states resolve to semantic tokens — no hardcoded hex.
const STYLES = {
  TODO: 'bg-surface-muted text-ink-soft border-line',
  IN_PROGRESS: 'bg-accent-soft text-accent-strong border-transparent',
  DONE: 'bg-success-soft text-success border-transparent',
};

export default function StatusBadge({ status }) {
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2 py-[3px] text-[11.5px] font-medium leading-none ${
        STYLES[status] ?? STYLES.TODO
      }`}
    >
      {STATUS_LABELS[status] ?? status}
    </span>
  );
}
