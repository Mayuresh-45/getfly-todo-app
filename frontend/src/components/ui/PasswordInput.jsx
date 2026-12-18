import { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { controlClass } from './fieldStyles.js';

/**
 * PasswordInput — a password field with a visibility toggle.
 *
 * Reuses the shared control styling so it matches Input exactly (same border,
 * focus ring and invalid state). The toggle is a real, keyboard-reachable
 * button whose label flips between "Show password" and "Hide password"; it
 * only changes how the value is rendered and never touches form behaviour.
 */
export default function PasswordInput({ invalid, className = '', ...rest }) {
  const [visible, setVisible] = useState(false);
  const isInvalid = invalid === true || rest['aria-invalid'] === true;

  return (
    <div className="relative">
      <input
        {...rest}
        type={visible ? 'text' : 'password'}
        aria-invalid={isInvalid || undefined}
        className={controlClass({ invalid: isInvalid, className: `pr-9 ${className}` })}
      />
      <button
        type="button"
        onClick={() => setVisible((value) => !value)}
        aria-label={visible ? 'Hide password' : 'Show password'}
        aria-pressed={visible}
        title={visible ? 'Hide password' : 'Show password'}
        className="absolute right-0.5 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-md text-muted transition-colors hover:bg-surface-muted hover:text-ink focus-visible:outline-none focus-visible:shadow-focus"
      >
        {visible ? (
          <EyeOff size={15} aria-hidden="true" />
        ) : (
          <Eye size={15} aria-hidden="true" />
        )}
      </button>
    </div>
  );
}
