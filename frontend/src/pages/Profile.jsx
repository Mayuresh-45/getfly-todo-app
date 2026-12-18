import { useEffect, useState } from 'react';

import PageHeader from '../components/PageHeader.jsx';
import Avatar from '../components/ui/Avatar.jsx';
import Button from '../components/ui/Button.jsx';
import Field from '../components/ui/Field.jsx';
import Input from '../components/ui/Input.jsx';
import PasswordInput from '../components/ui/PasswordInput.jsx';
import { useAuth } from '../context/AuthContext.jsx';

// Mirrors the backend limits so client and server agree on what is valid.
const NAME_MAX_LENGTH = 80;
const MIN_PASSWORD_LENGTH = 8;

// Card section with a heading + supporting copy, matching the other pages.
function Section({ title, description, children }) {
  return (
    <section className="space-y-2">
      <div>
        <h2 className="text-[13px] font-semibold text-ink">{title}</h2>
        {description ? (
          <p className="mt-0.5 text-[12.5px] leading-5 text-muted">{description}</p>
        ) : null}
      </div>
      <div className="rounded-lg border border-line bg-surface px-4 py-4 sm:px-5">
        {children}
      </div>
    </section>
  );
}

// Inline result message. Uses role="alert" for errors and role="status" for
// success so assistive tech announces the outcome.
function Banner({ tone, children }) {
  const isError = tone === 'error';
  return (
    <p
      role={isError ? 'alert' : 'status'}
      className={[
        'rounded-md border px-3 py-2 text-[12.5px] leading-5',
        isError
          ? 'border-priority-high/25 bg-priority-high/5 text-priority-high'
          : 'border-success/25 bg-success-soft text-success',
      ].join(' ')}
    >
      {children}
    </p>
  );
}

function ProfileDetails() {
  const { user, updateProfile } = useAuth();
  const [name, setName] = useState(user?.name ?? '');
  const [nameError, setNameError] = useState('');
  const [feedback, setFeedback] = useState(null);
  const [saving, setSaving] = useState(false);

  // Keep the field in sync when the user object is refreshed elsewhere.
  useEffect(() => {
    setName(user?.name ?? '');
  }, [user?.name]);

  const handleChange = (event) => {
    setName(event.target.value);
    if (nameError) setNameError('');
    if (feedback) setFeedback(null);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (saving) return;

    const trimmed = name.trim();
    if (!trimmed) {
      setNameError('Enter your name.');
      return;
    }
    if (trimmed.length > NAME_MAX_LENGTH) {
      setNameError(`Use ${NAME_MAX_LENGTH} characters or fewer.`);
      return;
    }

    setNameError('');
    setFeedback(null);
    setSaving(true);
    try {
      await updateProfile(trimmed);
      setFeedback({ tone: 'success', message: 'Profile updated.' });
    } catch (err) {
      setFeedback({
        tone: 'error',
        message: err?.message || 'Could not update your profile. Please try again.',
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
      <Field label="Name" required error={nameError}>
        <Input
          id="profile-name"
          name="name"
          type="text"
          autoComplete="name"
          maxLength={NAME_MAX_LENGTH}
          placeholder="Your name"
          value={name}
          onChange={handleChange}
        />
      </Field>

      <Field label="Email" hint="Your email can’t be changed.">
        <Input
          id="profile-email"
          name="email"
          type="email"
          autoComplete="email"
          value={user?.email ?? ''}
          disabled
          readOnly
        />
      </Field>

      {feedback ? <Banner tone={feedback.tone}>{feedback.message}</Banner> : null}

      <div className="flex justify-end">
        <Button type="submit" variant="primary" size="md" loading={saving}>
          {saving ? 'Saving…' : 'Save changes'}
        </Button>
      </div>
    </form>
  );
}

function ChangePassword() {
  const { changePassword } = useAuth();
  const [form, setForm] = useState({ current: '', next: '', confirm: '' });
  const [errors, setErrors] = useState({});
  const [feedback, setFeedback] = useState(null);
  const [saving, setSaving] = useState(false);

  const handleChange = (key) => (event) => {
    const { value } = event.target;
    setForm((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => (prev[key] ? { ...prev, [key]: '' } : prev));
    if (feedback) setFeedback(null);
  };

  const validate = () => {
    const next = {};
    if (!form.current) {
      next.current = 'Enter your current password.';
    }
    if (!form.next) {
      next.next = 'Enter a new password.';
    } else if (form.next.length < MIN_PASSWORD_LENGTH) {
      next.next = `Use at least ${MIN_PASSWORD_LENGTH} characters.`;
    } else if (form.next === form.current) {
      next.next = 'Choose a password different from your current one.';
    }
    if (!form.confirm) {
      next.confirm = 'Confirm your new password.';
    } else if (form.confirm !== form.next) {
      next.confirm = 'Passwords don’t match.';
    }
    return next;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (saving) return;

    const nextErrors = validate();
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      setFeedback(null);
      return;
    }

    setErrors({});
    setFeedback(null);
    setSaving(true);
    try {
      await changePassword(form.current, form.next);
      setForm({ current: '', next: '', confirm: '' });
      setFeedback({ tone: 'success', message: 'Password updated.' });
    } catch (err) {
      setFeedback({
        tone: 'error',
        message: err?.message || 'Could not update your password. Please try again.',
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
      <Field label="Current password" required error={errors.current}>
        <PasswordInput
          id="password-current"
          name="current-password"
          autoComplete="current-password"
          placeholder="Your current password"
          value={form.current}
          onChange={handleChange('current')}
        />
      </Field>

      <Field
        label="New password"
        required
        error={errors.next}
        hint={errors.next ? undefined : `At least ${MIN_PASSWORD_LENGTH} characters.`}
      >
        <PasswordInput
          id="password-new"
          name="new-password"
          autoComplete="new-password"
          placeholder={`At least ${MIN_PASSWORD_LENGTH} characters`}
          value={form.next}
          onChange={handleChange('next')}
        />
      </Field>

      <Field label="Confirm new password" required error={errors.confirm}>
        <PasswordInput
          id="password-confirm"
          name="confirm-password"
          autoComplete="new-password"
          placeholder="Repeat your new password"
          value={form.confirm}
          onChange={handleChange('confirm')}
        />
      </Field>

      {feedback ? <Banner tone={feedback.tone}>{feedback.message}</Banner> : null}

      <div className="flex justify-end">
        <Button type="submit" variant="primary" size="md" loading={saving}>
          {saving ? 'Updating…' : 'Update password'}
        </Button>
      </div>
    </form>
  );
}

export default function Profile() {
  const { user } = useAuth();
  const name = user?.name?.trim() || '—';
  const email = user?.email?.trim() || '—';

  return (
    <div className="max-w-2xl space-y-6">
      <PageHeader title="Profile" description="Your account details." />

      <section className="flex flex-col items-start gap-4 rounded-lg border border-line bg-surface px-5 py-6 sm:flex-row sm:items-center">
        <Avatar name={name} size="lg" aria-hidden="true" />
        <div className="min-w-0">
          <h2 className="truncate font-display text-[20px] font-medium leading-tight tracking-[-0.01em] text-ink">
            {name}
          </h2>
          <p className="mt-1 break-words text-[13px] text-muted">{email}</p>
        </div>
      </section>

      <Section
        title="Edit profile"
        description="Update your display name. Your email is used to sign in and can’t be changed here."
      >
        <ProfileDetails />
      </Section>

      <Section
        title="Change password"
        description={`Choose a new password that’s at least ${MIN_PASSWORD_LENGTH} characters long.`}
      >
        <ChangePassword />
      </Section>
    </div>
  );
}
