import { Check } from 'lucide-react';
import PageHeader from '../components/PageHeader.jsx';
import { useAuth } from '../context/AuthContext.jsx';

// Section — heading + optional supporting line over a single surface card.
function Section({ title, description, children }) {
  return (
    <section className="space-y-2">
      <div>
        <h2 className="text-[13px] font-semibold text-ink">{title}</h2>
        {description ? (
          <p className="mt-0.5 text-[12.5px] leading-5 text-muted">{description}</p>
        ) : null}
      </div>
      <div className="divide-y divide-line overflow-hidden rounded-lg border border-line bg-surface">
        {children}
      </div>
    </section>
  );
}

// Read-only setting row: label (+ hint) on the left, value on the right.
function Row({ label, hint, value, children }) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-1 px-4 py-3">
      <div className="min-w-0">
        <p className="text-[13px] text-ink">{label}</p>
        {hint ? <p className="mt-0.5 text-[12px] leading-4 text-muted">{hint}</p> : null}
      </div>
      <div className="shrink-0 text-[13px] text-ink-soft">
        {children ?? value}
      </div>
    </div>
  );
}

export default function Settings() {
  const { user } = useAuth();
  const name = user?.name?.trim() || '—';
  const email = user?.email?.trim() || '—';

  return (
    <div className="max-w-2xl space-y-6">
      <PageHeader
        title="Settings"
        description="Appearance, account and application information."
      />

      <Section
        title="Appearance"
        description="How TaskFlow looks on this device."
      >
        <Row
          label="Theme"
          hint="TaskFlow is designed around one warm, light theme. Dark mode isn’t available yet."
        >
          <span className="inline-flex items-center rounded-md border border-line bg-surface-muted px-2 py-0.5 text-[12px] font-medium text-ink-soft">
            Warm neutral
          </span>
        </Row>
      </Section>

      <Section
        title="Account preferences"
        description="Details tied to your TaskFlow account."
      >
        <Row label="Name" value={name} />
        <Row label="Email" value={email} />
        <div className="bg-surface-muted px-4 py-3">
          <p className="text-[12px] leading-5 text-muted">
            Your name and email are stored with your TaskFlow account. Interface
            preferences — theme, reminders and week start — aren’t saved to your
            account yet, so there are no controls for them here. The only thing
            TaskFlow keeps in this browser is your sign-in session, which is
            cleared when you close the tab.
          </p>
        </div>
      </Section>

      <Section title="Application information">
        <div className="px-4 py-4">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-md bg-accent text-white">
              <Check size={18} strokeWidth={3} aria-hidden="true" />
            </span>
            <div className="leading-tight">
              <p className="font-display text-[15px] font-medium tracking-[-0.01em] text-ink">
                TaskFlow
              </p>
              <p className="mt-0.5 text-[11.5px] text-muted">by GetFly</p>
            </div>
          </div>
          <p className="mt-3 text-[12.5px] leading-5 text-muted">
            TaskFlow is a focused task manager for planning your day, tracking work
            in progress and staying ahead of deadlines. It brings a dashboard, a
            task list with filters and sorting, and a monthly calendar together in
            one calm workspace.
          </p>
        </div>
      </Section>
    </div>
  );
}
