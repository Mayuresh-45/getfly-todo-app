import { Inbox } from 'lucide-react';

// Centered placeholder for an empty list area. `icon` swaps the glyph,
// `action` slots in a primary or secondary button (e.g. Create Task /
// Clear filters) depending on the empty state being shown.
export default function EmptyState({ icon: Icon = Inbox, title, hint, action }) {
  return (
    <div className="flex flex-col items-center justify-center gap-2 px-6 py-12 text-center">
      <span className="flex h-10 w-10 items-center justify-center rounded-lg border border-line bg-surface-muted text-muted">
        <Icon size={18} aria-hidden="true" />
      </span>
      <p className="mt-0.5 text-[13.5px] font-medium text-ink">{title}</p>
      {hint ? <p className="max-w-xs text-[12.5px] leading-5 text-muted">{hint}</p> : null}
      {action ? <div className="mt-2 flex flex-wrap items-center justify-center gap-2">{action}</div> : null}
    </div>
  );
}
