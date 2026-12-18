import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import AuthShell from '../components/AuthShell.jsx';
import Field from '../components/ui/Field.jsx';
import Input from '../components/ui/Input.jsx';
import PasswordInput from '../components/ui/PasswordInput.jsx';
import Button from '../components/ui/Button.jsx';
import { useAuth } from '../context/AuthContext.jsx';

const EMAIL_REGEX = /^\S+@\S+\.\S+$/;

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = location.state?.from ?? '/';

  const [form, setForm] = useState({ email: '', password: '' });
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
    const email = form.email.trim();
    if (!email) errors.email = 'Enter your email address.';
    else if (!EMAIL_REGEX.test(email)) errors.email = 'Enter a valid email address.';
    if (!form.password) errors.password = 'Enter your password.';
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
      await login(form.email.trim(), form.password);
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setFormError(err?.message || 'Could not sign in. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthShell
      title="Welcome back"
      subtitle="Sign in to pick up where you left off."
      footer={
        <>
          New to TaskFlow?{' '}
          <Link to="/register" className="font-medium text-accent-strong hover:underline">
            Create an account
          </Link>
        </>
      }
    >
      <form onSubmit={submit} className="space-y-4" noValidate>
        <Field label="Email" error={fieldErrors.email} required>
          <Input
            id="login-email"
            type="email"
            autoComplete="email"
            autoFocus
            value={form.email}
            onChange={update('email')}
            placeholder="you@example.com"
          />
        </Field>

        <Field label="Password" error={fieldErrors.password} required>
          <PasswordInput
            id="login-password"
            autoComplete="current-password"
            value={form.password}
            onChange={update('password')}
            placeholder="Your password"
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
          {submitting ? 'Signing in…' : 'Sign in'}
        </Button>
      </form>
    </AuthShell>
  );
}
