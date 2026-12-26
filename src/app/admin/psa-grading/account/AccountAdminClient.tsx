'use client';

import React, { useState } from 'react';
import { changeOwnOpsPassword } from '@/lib/grading/admin-api';
import { useOpsMe } from '../components/OpsMeContext';

/** Same display names as Users (ROLE_LABELS) — never show raw role keys. */
const ROLE_LABELS: Record<string, string> = {
  super_admin: 'Super admin',
  grader: 'Grader',
  store_manager: 'Store manager',
};

export default function AccountAdminClient() {
  const me = useOpsMe();
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const onSubmit = async () => {
    setError('');
    setMessage('');
    if (newPassword !== confirm) {
      setError('New passwords do not match.');
      return;
    }
    setBusy(true);
    try {
      await changeOwnOpsPassword(currentPassword, newPassword);
      setCurrentPassword('');
      setNewPassword('');
      setConfirm('');
      setMessage('Password updated.');
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6 max-w-md">
      <header>
        <h1 className="text-2xl font-semibold">Account</h1>
        <p className="text-sm text-text-muted mt-1">Change your login password.</p>
      </header>

      {me && (
        <div className="border border-border-default bg-surface-panel p-4 text-sm space-y-1">
          <p>
            <span className="text-text-muted">Email </span>
            {me.email}
          </p>
          <p>
            <span className="text-text-muted">Role </span>
            {ROLE_LABELS[me.role] ?? me.role}
          </p>
        </div>
      )}

      <div className="space-y-3">
        <div>
          <label htmlFor="account-current-password" className="admin-field-label">Current password</label>
          <input
            id="account-current-password"
            type="password"
            autoComplete="current-password"
            className="w-full border border-border-default bg-surface-bg px-3 py-2 min-h-[44px]"
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
          />
        </div>
        <div>
          <label htmlFor="account-new-password" className="admin-field-label">New password</label>
          <input
            id="account-new-password"
            type="password"
            autoComplete="new-password"
            className="w-full border border-border-default bg-surface-bg px-3 py-2 min-h-[44px]"
            placeholder="At least 6 characters"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
          />
        </div>
        <div>
          <label htmlFor="account-confirm-password" className="admin-field-label">Confirm new password</label>
          <input
            id="account-confirm-password"
            type="password"
            autoComplete="new-password"
            className="w-full border border-border-default bg-surface-bg px-3 py-2 min-h-[44px]"
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
          />
        </div>
        <button
          type="button"
          className="btn btn-primary w-full min-h-[44px]"
          disabled={busy || !currentPassword || newPassword.length < 6}
          onClick={() => void onSubmit()}
        >
          {busy ? 'Saving…' : 'Update password'}
        </button>
        {error && (
          <p className="admin-banner admin-banner--danger" role="alert">
            {error}
          </p>
        )}
        {message && (
          <p className="admin-banner admin-banner--success" role="status">
            {message}
          </p>
        )}
      </div>
    </div>
  );
}
