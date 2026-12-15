'use client';

import React, { useEffect, useState } from 'react';
import { changeOwnOpsPassword, fetchGradingOpsMe, type GradingOpsUser } from '@/lib/grading/admin-api';

export default function AccountAdminClient() {
  const [me, setMe] = useState<GradingOpsUser | null>(null);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    void fetchGradingOpsMe()
      .then(setMe)
      .catch((e) => setError(e instanceof Error ? e.message : String(e)));
  }, []);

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
            {me.role}
          </p>
        </div>
      )}

      <div className="space-y-3">
        <input
          type="password"
          className="w-full border border-border-default bg-surface-bg px-3 py-2 min-h-[44px]"
          placeholder="Current password"
          value={currentPassword}
          onChange={(e) => setCurrentPassword(e.target.value)}
        />
        <input
          type="password"
          className="w-full border border-border-default bg-surface-bg px-3 py-2 min-h-[44px]"
          placeholder="New password"
          value={newPassword}
          onChange={(e) => setNewPassword(e.target.value)}
        />
        <input
          type="password"
          className="w-full border border-border-default bg-surface-bg px-3 py-2 min-h-[44px]"
          placeholder="Confirm new password"
          value={confirm}
          onChange={(e) => setConfirm(e.target.value)}
        />
        <button
          type="button"
          className="btn btn-primary w-full min-h-[44px]"
          disabled={busy || !currentPassword || newPassword.length < 6}
          onClick={() => void onSubmit()}
        >
          {busy ? 'Saving…' : 'Update password'}
        </button>
        {error && <p className="text-accent-danger text-sm">{error}</p>}
        {message && <p className="text-accent-brand text-sm">{message}</p>}
      </div>
    </div>
  );
}
