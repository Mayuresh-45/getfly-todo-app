import { useEffect } from 'react';
import { X } from 'lucide-react';
import IconButton from './ui/IconButton.jsx';

// Minimal dialog: warm scrim, thin border, restrained radius and shadow,
// with a short rise-in entrance that respects prefers-reduced-motion.
export default function Modal({ open, onClose, title, description, children, footer }) {
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex animate-fade items-start justify-center overflow-y-auto bg-ink/40 p-4 sm:items-center"
      onMouseDown={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        onMouseDown={(e) => e.stopPropagation()}
        className="my-auto w-full max-w-md animate-rise rounded-xl border border-line bg-surface shadow-md"
      >
        <div className="flex items-start justify-between gap-4 px-5 pb-3 pt-4">
          <div className="min-w-0">
            <h2 className="font-display text-[18px] font-medium tracking-[-0.01em] text-ink">
              {title}
            </h2>
            {description ? (
              <p className="mt-0.5 text-[12.5px] text-muted">{description}</p>
            ) : null}
          </div>
          <IconButton
            label="Close dialog"
            size="sm"
            onClick={onClose}
            className="-mr-1.5 -mt-0.5"
          >
            <X size={16} />
          </IconButton>
        </div>
        {children ? <div className="border-t border-line px-5 py-4">{children}</div> : null}
        {footer ? (
          <div className="flex items-center justify-end gap-2 border-t border-line px-5 py-3">
            {footer}
          </div>
        ) : null}
      </div>
    </div>
  );
}
