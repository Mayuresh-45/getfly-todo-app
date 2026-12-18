import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

// Stub the auth context so the page can be driven without a network/backend.
const mocks = vi.hoisted(() => ({
  updateProfile: vi.fn(),
  changePassword: vi.fn(),
}));

vi.mock('../context/AuthContext.jsx', () => ({
  useAuth: () => ({
    user: { id: 'u1', name: 'Ada Lovelace', email: 'ada@example.com' },
    updateProfile: mocks.updateProfile,
    changePassword: mocks.changePassword,
  }),
}));

import Profile from './Profile.jsx';

beforeEach(() => {
  vi.clearAllMocks();
  mocks.updateProfile.mockResolvedValue({ id: 'u1', name: 'Ada Lovelace', email: 'ada@example.com' });
  mocks.changePassword.mockResolvedValue({ status: 'success' });
});

describe('Profile — view', () => {
  it('shows the current name and email', () => {
    render(<Profile />);
    expect(screen.getByLabelText(/^Name/)).toHaveValue('Ada Lovelace');
    expect(screen.getByLabelText('Email')).toHaveValue('ada@example.com');
    expect(screen.getByLabelText('Email')).toBeDisabled();
  });
});

describe('Profile — edit name', () => {
  it('saves a valid name and confirms success', async () => {
    const user = userEvent.setup();
    render(<Profile />);

    const name = screen.getByLabelText(/^Name/);
    await user.clear(name);
    await user.type(name, 'Ada Byron');
    await user.click(screen.getByRole('button', { name: 'Save changes' }));

    expect(mocks.updateProfile).toHaveBeenCalledWith('Ada Byron');
    expect(await screen.findByRole('status')).toHaveTextContent('Profile updated.');
  });

  it('rejects an empty name without calling the API', async () => {
    const user = userEvent.setup();
    render(<Profile />);

    await user.clear(screen.getByLabelText(/^Name/));
    await user.click(screen.getByRole('button', { name: 'Save changes' }));

    expect(await screen.findByText('Enter your name.')).toBeInTheDocument();
    expect(mocks.updateProfile).not.toHaveBeenCalled();
  });

  it('surfaces a backend error', async () => {
    mocks.updateProfile.mockRejectedValueOnce(new Error('Name cannot exceed 80 characters'));
    const user = userEvent.setup();
    render(<Profile />);

    const name = screen.getByLabelText(/^Name/);
    await user.clear(name);
    await user.type(name, 'Someone Else');
    await user.click(screen.getByRole('button', { name: 'Save changes' }));

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Name cannot exceed 80 characters'
    );
  });
});

describe('Profile — change password', () => {
  const fill = async (user, { current, next, confirm }) => {
    if (current) await user.type(screen.getByLabelText(/^Current password/), current);
    if (next) await user.type(screen.getByLabelText(/^New password/), next);
    if (confirm) await user.type(screen.getByLabelText(/^Confirm new password/), confirm);
  };

  it('blocks mismatched confirmation before calling the API', async () => {
    const user = userEvent.setup();
    render(<Profile />);

    await fill(user, { current: 'old-password-1', next: 'new-password-1', confirm: 'different-1' });
    await user.click(screen.getByRole('button', { name: 'Update password' }));

    expect(await screen.findByText('Passwords don’t match.')).toBeInTheDocument();
    expect(mocks.changePassword).not.toHaveBeenCalled();
  });

  it('blocks a too-short new password', async () => {
    const user = userEvent.setup();
    render(<Profile />);

    await fill(user, { current: 'old-password-1', next: 'short', confirm: 'short' });
    await user.click(screen.getByRole('button', { name: 'Update password' }));

    expect(await screen.findByText('Use at least 8 characters.')).toBeInTheDocument();
    expect(mocks.changePassword).not.toHaveBeenCalled();
  });

  it('submits a valid change, then clears the fields', async () => {
    const user = userEvent.setup();
    render(<Profile />);

    await fill(user, { current: 'old-password-1', next: 'new-password-1', confirm: 'new-password-1' });
    await user.click(screen.getByRole('button', { name: 'Update password' }));

    expect(mocks.changePassword).toHaveBeenCalledWith('old-password-1', 'new-password-1');
    expect(await screen.findByRole('status')).toHaveTextContent('Password updated.');
    await waitFor(() => expect(screen.getByLabelText(/^Current password/)).toHaveValue(''));
    expect(screen.getByLabelText(/^New password/)).toHaveValue('');
  });

  it('shows the backend error for a wrong current password', async () => {
    mocks.changePassword.mockRejectedValueOnce(new Error('Current password is incorrect'));
    const user = userEvent.setup();
    render(<Profile />);

    await fill(user, { current: 'wrong-current', next: 'new-password-1', confirm: 'new-password-1' });
    await user.click(screen.getByRole('button', { name: 'Update password' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('Current password is incorrect');
  });
});
