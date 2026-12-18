import { Check } from 'lucide-react';

// Shared frame for the login and registration screens. It borrows the same
// warm palette, type scale and spacing as the signed-in app so the auth pages
// read as part of the same product rather than a separate micro-site.
export default function AuthShell({ title, subtitle, children, footer }) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-canvas px-4 py-10">
      <main className="w-full max-w-[400px]">
        <div className="mb-6 flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-md bg-accent text-white">
            <Check size={18} strokeWidth={3} aria-hidden="true" />
          </span>
          <div className="leading-tight">
            <p className="font-display text-[17px] font-medium tracking-[-0.01em] text-ink">
              TaskFlow
            </p>
            <p className="mt-0.5 text-[11.5px] text-muted">by GetFly</p>
          </div>
        </div>

        <div className="rounded-lg border border-line bg-surface px-5 py-6 shadow-xs sm:px-6 sm:py-7">
          <h1 className="font-display text-[22px] font-medium leading-snug tracking-[-0.01em] text-ink">
            {title}
          </h1>
          {subtitle ? (
            <p className="mt-1.5 text-[13px] leading-5 text-muted">{subtitle}</p>
          ) : null}
          <div className="mt-6">{children}</div>
        </div>

        {footer ? (
          <p className="mt-4 text-center text-[12.5px] text-muted">{footer}</p>
        ) : null}
      </main>
    </div>
  );
}
