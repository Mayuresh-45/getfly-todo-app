import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import AuthShell from '../components/AuthShell.jsx';
import Field from '../components/ui/Field.jsx';
import Input from '../components/ui/Input.jsx';
import PasswordInput from '../components/ui/PasswordInput.jsx';
import Button from '../components/ui/Button.jsx';
import { useAuth } from '../context/AuthContext.jsx';

const EMAIL_REGEX = /^\S+@\S+\.\S+$/;
const MIN_PASSWORD_LENGTH = 8;

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const update = (key) => (e) => {
    const { value } = e.target;
    setForm((prev) => ({ ...prev, [key]: value }));
    // Clear a field's error as soon as the visitor edits it again.
    setFieldErrors((prev) => (prev[key] ? { ...prev, [key]: '' } : prev));
    if (formError) setFormError('');
  };

  const validate = () => {
    const errors = {};
    if (!form.name.trim()) errors.name = 'Enter your name.';
    const email = form.email.trim();
    if (!email) errors.email = 'Enter your email address.';
    else if (!EMAIL_REGEX.test(email)) errors.email = 'Enter a valid email address.';
    if (!form.password) errors.password = 'Choose a password.';
    else if (form.password.length < MIN_PASSWORD_LENGTH) {
      errors.password = `Use at least ${MIN_PASSWORD_LENGTH} characters.`;
    }
    return errors;
  };

  const submit = async (e) => {
    e.preventDefault();
    if (submitting) return;

    const errors = validate();
    if (Object.keys(errors).length) {
      setFieldErrors(errors);
      setFormError('');
      return;
    }

    setFieldErrors({});
    setFormError('');
    setSubmitting(true);
    try {
      await register(form.name.trim(), form.email.trim(), form.password);
      navigate('/', { replace: true });
    } catch (err) {
      setFormError(err?.message || 'Could not create your account. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthShell
      title="Create your account"
      subtitle="Start organising your work in a couple of minutes."
      footer={
        <>
          Already have an account?{' '}
          <Link to="/login" className="font-medium text-accent-strong hover:underline">
            Sign in
          </Link>
        </>
      }
    >
      <form onSubmit={submit} className="space-y-4" noValidate>
        <Field label="Name" error={fieldErrors.name} required>
          <Input
            id="register-name"
            type="text"
            autoComplete="name"
            autoFocus
            value={form.name}
            onChange={update('name')}
            placeholder="Your name"
          />
        </Field>

        <Field label="Email" error={fieldErrors.email} required>
          <Input
            id="register-email"
            type="email"
            autoComplete="email"
            value={form.email}
            onChange={update('email')}
            placeholder="you@example.com"
          />
        </Field>

        <Field
          label="Password"
          hint={
            fieldErrors.password
              ? undefined
              : `At least ${MIN_PASSWORD_LENGTH} characters.`
          }
          error={fieldErrors.password}
          required
        >
          <PasswordInput
            id="register-password"
            autoComplete="new-password"
            value={form.password}
            onChange={update('password')}
            placeholder={`At least ${MIN_PASSWORD_LENGTH} characters`}
          />
        </Field>

        {formError ? (
          <p
            role="alert"
            className="rounded-md border border-priority-high/25 bg-priority-high/5 px-3 py-2 text-[12.5px] leading-5 text-priority-high"
          >
            {formError}
          </p>
        ) : null}

        <Button type="submit" variant="primary" loading={submitting} className="w-full">
          {submitting ? 'Creating account…' : 'Create account'}
        </Button>
      </form>
    </AuthShell>
  );
}
