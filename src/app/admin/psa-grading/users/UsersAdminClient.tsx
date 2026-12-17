'use client';

import React, { useCallback, useEffect, useState } from 'react';
import {
  createOpsUser,
  listOpsPartnersAdmin,
  listOpsUsersAdmin,
  resetOpsUserPassword,
  updateOpsUser,
  type OpsPartnerAdmin,
  type OpsUserAdmin,
} from '@/lib/grading/admin-api';

const ROLES: OpsUserAdmin['role'][] = ['super_admin', 'grader', 'store_manager'];

export default function UsersAdminClient() {
  const [users, setUsers] = useState<OpsUserAdmin[]>([]);
  const [partners, setPartners] = useState<OpsPartnerAdmin[]>([]);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [form, setForm] = useState({
    email: '',
    displayName: '',
    role: 'store_manager' as OpsUserAdmin['role'],
    password: '',
    assignedPartnerIds: [] as string[],
  });

  const reloadUsers = useCallback(async () => {
    setUsers(await listOpsUsersAdmin());
  }, []);

  useEffect(() => {
    void Promise.all([listOpsUsersAdmin(), listOpsPartnersAdmin()])
      .then(([u, p]) => {
        setUsers(u);
        setPartners(p.filter((x) => x.isActive));
      })
      .catch((e) => setError(e instanceof Error ? e.message : String(e)));
  }, []);

  const togglePartner = (id: string) => {
    setForm((f) => ({
      ...f,
      assignedPartnerIds: f.assignedPartnerIds.includes(id)
        ? f.assignedPartnerIds.filter((x) => x !== id)
        : [...f.assignedPartnerIds, id],
    }));
  };

  const onCreate = async () => {
    setBusy(true);
    setError('');
    try {
      await createOpsUser({
        email: form.email,
        displayName: form.displayName || undefined,
        role: form.role,
        password: form.password,
        assignedPartnerIds: form.role === 'super_admin' ? [] : form.assignedPartnerIds,
      });
      setForm({
        email: '',
        displayName: '',
        role: 'store_manager',
        password: '',
        assignedPartnerIds: [],
      });
      await reloadUsers();
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(false);
    }
  };

  const onToggleActive = async (user: OpsUserAdmin) => {
    setBusy(true);
    setError('');
    try {
      await updateOpsUser(user.id, { isActive: !user.isActive });
      await reloadUsers();
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(false);
    }
  };

  const onRoleChange = async (user: OpsUserAdmin, role: OpsUserAdmin['role']) => {
    setBusy(true);
    setError('');
    try {
      await updateOpsUser(user.id, { role });
      await reloadUsers();
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(false);
    }
  };

  const onPartnersChange = async (user: OpsUserAdmin, partnerId: string) => {
    const next = user.assignedPartnerIds.includes(partnerId)
      ? user.assignedPartnerIds.filter((id) => id !== partnerId)
      : [...user.assignedPartnerIds, partnerId];
    setBusy(true);
    setError('');
    try {
      await updateOpsUser(user.id, { assignedPartnerIds: next });
      await reloadUsers();
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(false);
    }
  };

  const onResetPassword = async (user: OpsUserAdmin) => {
    const password = window.prompt(`New password for ${user.email} (min 6 chars)`);
    if (!password) return;
    setBusy(true);
    setError('');
    try {
      await resetOpsUserPassword(user.id, password);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-8 max-w-5xl">
      <header>
        <h1 className="text-2xl font-semibold">Ops users</h1>
        <p className="text-sm text-text-muted mt-1">Create accounts, assign roles and stores.</p>
      </header>

      {error && <p className="text-accent-danger text-sm">{error}</p>}

      <section className="border border-border-default bg-surface-panel p-4 space-y-3">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-text-secondary">New user</h2>
        <div className="grid gap-3 sm:grid-cols-2">
          <input
            className="border border-border-default bg-surface-bg px-3 py-2 min-h-[44px]"
            placeholder="Email"
            value={form.email}
            onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
          />
          <input
            className="border border-border-default bg-surface-bg px-3 py-2 min-h-[44px]"
            placeholder="Display name"
            value={form.displayName}
            onChange={(e) => setForm((f) => ({ ...f, displayName: e.target.value }))}
          />
          <select
            className="border border-border-default bg-surface-bg px-3 py-2 min-h-[44px]"
            value={form.role}
            onChange={(e) => setForm((f) => ({ ...f, role: e.target.value as OpsUserAdmin['role'] }))}
          >
            {ROLES.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>
          <input
            type="password"
            className="border border-border-default bg-surface-bg px-3 py-2 min-h-[44px]"
            placeholder="Initial password"
            value={form.password}
            onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))}
          />
        </div>
        {form.role !== 'super_admin' && (
          <div className="flex flex-wrap gap-2">
            {partners.map((p) => (
              <label key={p.id} className="inline-flex items-center gap-2 text-sm border border-border-default px-3 py-2">
                <input
                  type="checkbox"
                  checked={form.assignedPartnerIds.includes(p.id)}
                  onChange={() => togglePartner(p.id)}
                />
                {p.name}
              </label>
            ))}
          </div>
        )}
        <button
          type="button"
          className="btn btn-primary min-h-[44px]"
          disabled={busy || !form.email.trim() || form.password.length < 6}
          onClick={() => void onCreate()}
        >
          {busy ? 'Saving…' : 'Create user'}
        </button>
      </section>

      <section className="space-y-3">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-text-secondary">Accounts</h2>
        {users.map((user) => (
          <article key={user.id} className="border border-border-default bg-surface-panel p-4 space-y-3">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="font-medium">{user.displayName}</p>
                <p className="text-sm text-text-muted">{user.email}</p>
              </div>
              <div className="flex flex-wrap gap-2">
                <select
                  className="border border-border-default bg-surface-bg px-2 py-2 text-sm min-h-[40px]"
                  value={user.role}
                  disabled={busy}
                  onChange={(e) => void onRoleChange(user, e.target.value as OpsUserAdmin['role'])}
                >
                  {ROLES.map((r) => (
                    <option key={r} value={r}>
                      {r}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  className="px-3 py-2 text-sm border border-border-default min-h-[40px]"
                  disabled={busy}
                  onClick={() => void onToggleActive(user)}
                >
                  {user.isActive ? 'Disable' : 'Enable'}
                </button>
                <button
                  type="button"
                  className="px-3 py-2 text-sm border border-border-default min-h-[40px]"
                  disabled={busy}
                  onClick={() => void onResetPassword(user)}
                >
                  Reset password
                </button>
              </div>
            </div>
            {user.role !== 'super_admin' && (
              <div className="flex flex-wrap gap-2">
                {partners.map((p) => (
                  <label key={p.id} className="inline-flex items-center gap-2 text-sm border border-border-default px-3 py-1.5">
                    <input
                      type="checkbox"
                      checked={user.assignedPartnerIds.includes(p.id)}
                      disabled={busy}
                      onChange={() => void onPartnersChange(user, p.id)}
                    />
                    {p.name}
                  </label>
                ))}
              </div>
            )}
            {!user.isActive && <p className="text-xs text-accent-danger">Disabled</p>}
          </article>
        ))}
      </section>
    </div>
  );
}
