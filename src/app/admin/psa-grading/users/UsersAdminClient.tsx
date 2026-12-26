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
import { useOpsMe } from '../components/OpsMeContext';

const ROLES: OpsUserAdmin['role'][] = ['super_admin', 'grader', 'store_manager'];

const ROLE_LABELS: Record<OpsUserAdmin['role'], string> = {
  super_admin: 'Super admin',
  grader: 'Grader',
  store_manager: 'Store manager',
};

const ROLE_IMPACT: Record<OpsUserAdmin['role'], string> = {
  super_admin:
    'Full access to every store and every admin page, including Finance, Stores, Users and Audit. Store assignments no longer limit this account.',
  grader:
    'Can use New Intake and Pre-grade for their assigned stores only. No access to Finance, Stores, Users or Audit.',
  store_manager:
    'Store-level access (including Pre-grade) for their assigned stores only. No access to New Intake, Finance, Stores, Users or Audit.',
};

export default function UsersAdminClient() {
  const me = useOpsMe();
  const [users, setUsers] = useState<OpsUserAdmin[]>([]);
  const [partners, setPartners] = useState<OpsPartnerAdmin[]>([]);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);
  const [pendingRole, setPendingRole] = useState<{
    user: OpsUserAdmin;
    role: OpsUserAdmin['role'];
  } | null>(null);
  const [pendingDisable, setPendingDisable] = useState<OpsUserAdmin | null>(null);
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

  const activeSuperAdminCount = users.filter(
    (u) => u.role === 'super_admin' && u.isActive,
  ).length;

  const isSelf = (user: OpsUserAdmin) => Boolean(me && me.id === user.id);

  const isLastActiveSuperAdmin = (user: OpsUserAdmin) =>
    user.role === 'super_admin' && user.isActive && activeSuperAdminCount <= 1;

  /** Why disabling this account is blocked, or '' when it is allowed. */
  const disableBlockReason = (user: OpsUserAdmin): string => {
    if (!user.isActive) return '';
    if (!me) return 'Checking your account before account changes are allowed.';
    if (isSelf(user)) return 'You cannot disable your own account.';
    if (isLastActiveSuperAdmin(user))
      return 'This is the last active super admin. Promote another active super admin before disabling this account.';
    return '';
  };

  /** Why changing this account's role is blocked, or '' when it is allowed. */
  const roleBlockReason = (user: OpsUserAdmin): string => {
    if (!me) return 'Checking your account before account changes are allowed.';
    if (isSelf(user)) return 'You cannot change your own role.';
    if (isLastActiveSuperAdmin(user))
      return 'This is the last active super admin. Promote another active super admin before changing this role.';
    return '';
  };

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

  const setActive = async (user: OpsUserAdmin, isActive: boolean) => {
    setBusy(true);
    setError('');
    setNotice('');
    try {
      await updateOpsUser(user.id, { isActive });
      await reloadUsers();
      setPendingDisable(null);
      setNotice(
        isActive
          ? `${user.email} is now active and can sign in again.`
          : `${user.email} is now disabled and can no longer sign in.`,
      );
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(false);
    }
  };

  const onToggleActive = (user: OpsUserAdmin) => {
    if (user.isActive) {
      // Disabling is destructive: confirm first, and never for self / last super admin.
      if (disableBlockReason(user)) return;
      setPendingDisable(user);
      return;
    }
    void setActive(user, true);
  };

  const onRoleSelect = (user: OpsUserAdmin, role: OpsUserAdmin['role']) => {
    if (role === user.role || roleBlockReason(user)) return;
    // The select stays on the current role until the change is confirmed.
    setPendingRole({ user, role });
  };

  const confirmRoleChange = async () => {
    if (!pendingRole) return;
    const { user, role } = pendingRole;
    setBusy(true);
    setError('');
    setNotice('');
    try {
      await updateOpsUser(user.id, { role });
      await reloadUsers();
      setPendingRole(null);
      setNotice(
        `${user.email} is now ${ROLE_LABELS[role]}. They may need to sign in again for the new access to apply.`,
      );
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

      {error && (
        <p className="admin-banner admin-banner--danger" role="alert">
          {error}
        </p>
      )}
      {notice && (
        <p className="admin-banner admin-banner--success" role="status" aria-live="polite">
          {notice}
        </p>
      )}
      {!me && (
        <p className="text-sm text-text-muted" role="status">
          Checking your account… role and disable controls stay locked until this finishes.
        </p>
      )}

      <section className="border border-border-default bg-surface-panel p-4 space-y-3">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-text-secondary">New user</h2>
        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label htmlFor="user-email" className="admin-field-label">Email</label>
            <input
              id="user-email"
              type="email"
              autoComplete="off"
              className="w-full border border-border-default bg-surface-bg px-3 py-2 min-h-[44px]"
              placeholder="name@example.com"
              value={form.email}
              onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
            />
          </div>
          <div>
            <label htmlFor="user-display-name" className="admin-field-label">Display name</label>
            <input
              id="user-display-name"
              className="w-full border border-border-default bg-surface-bg px-3 py-2 min-h-[44px]"
              value={form.displayName}
              onChange={(e) => setForm((f) => ({ ...f, displayName: e.target.value }))}
            />
          </div>
          <div>
            <label htmlFor="user-role" className="admin-field-label">Role</label>
            <select
              id="user-role"
              className="w-full border border-border-default bg-surface-bg px-3 py-2 min-h-[44px]"
              value={form.role}
              onChange={(e) => setForm((f) => ({ ...f, role: e.target.value as OpsUserAdmin['role'] }))}
            >
              {ROLES.map((r) => (
                <option key={r} value={r}>
                  {ROLE_LABELS[r]}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="user-initial-password" className="admin-field-label">Initial password</label>
            <input
              id="user-initial-password"
              type="password"
              autoComplete="new-password"
              className="w-full border border-border-default bg-surface-bg px-3 py-2 min-h-[44px]"
              placeholder="At least 6 characters"
              value={form.password}
              onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))}
            />
          </div>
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
        {users.map((user) => {
          const roleReason = roleBlockReason(user);
          const disableReason = disableBlockReason(user);
          return (
          <article key={user.id} className="border border-border-default bg-surface-panel p-4 space-y-3">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="font-medium">
                  {user.displayName}
                  {isSelf(user) && (
                    <span className="ml-2 border border-border-default px-2 py-0.5 text-xs font-semibold">
                      You
                    </span>
                  )}
                </p>
                <p className="text-sm text-text-muted">{user.email}</p>
                <p className="mt-1 flex flex-wrap items-center gap-2 text-sm">
                  <span
                    className={`inline-flex items-center gap-1.5 border px-2 py-0.5 text-xs font-semibold ${
                      user.isActive
                        ? 'border-accent-success text-accent-success'
                        : 'border-accent-danger text-accent-danger'
                    }`}
                  >
                    <span aria-hidden="true">{user.isActive ? '●' : '○'}</span>
                    {user.isActive ? 'Active' : 'Disabled'}
                  </span>
                  <span className="text-text-secondary">{ROLE_LABELS[user.role]}</span>
                  {isLastActiveSuperAdmin(user) && (
                    <span className="text-xs font-semibold text-accent-danger">
                      Last active super admin
                    </span>
                  )}
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <select
                  aria-label={`Role for ${user.email}`}
                  title={roleReason || undefined}
                  className="border border-border-default bg-surface-bg px-2 py-2 text-sm min-h-[44px] disabled:opacity-50"
                  value={user.role}
                  disabled={busy || Boolean(roleReason)}
                  onChange={(e) => onRoleSelect(user, e.target.value as OpsUserAdmin['role'])}
                >
                  {ROLES.map((r) => (
                    <option key={r} value={r}>
                      {ROLE_LABELS[r]}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  title={disableReason || undefined}
                  className="px-3 py-2 text-sm border border-border-default min-h-[44px] disabled:opacity-50"
                  disabled={busy || Boolean(disableReason)}
                  onClick={() => onToggleActive(user)}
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
            {!user.isActive && (
              <p className="text-sm text-accent-danger">
                Disabled — this account cannot sign in. Use Enable to restore access.
              </p>
            )}
            {(roleReason || disableReason) && user.isActive && (
              <p className="text-sm text-text-muted">{disableReason || roleReason}</p>
            )}
          </article>
          );
        })}
      </section>

      {pendingRole && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="role-change-title"
        >
          <div className="w-full max-w-md border border-border-default bg-surface-panel p-5 space-y-3">
            <h2 id="role-change-title" className="text-lg font-semibold">
              Change role?
            </h2>
            <p className="text-sm">
              {pendingRole.user.displayName} ({pendingRole.user.email}) will change from{' '}
              <strong>{ROLE_LABELS[pendingRole.user.role]}</strong> to{' '}
              <strong>{ROLE_LABELS[pendingRole.role]}</strong>.
            </p>
            <p className="text-sm text-text-secondary">{ROLE_IMPACT[pendingRole.role]}</p>
            {pendingRole.user.role === 'super_admin' && pendingRole.role !== 'super_admin' && (
              <p className="text-sm text-accent-danger">
                This account will lose access to Finance, Stores, Users and Audit
                {pendingRole.user.assignedPartnerIds.length === 0
                  ? ', and it currently has no assigned stores, so it will have no store access until you assign one below.'
                  : '.'}
              </p>
            )}
            {pendingRole.role === 'super_admin' && (
              <p className="text-sm text-accent-danger">
                This grants full admin access, including Finance and managing other users. Only
                continue if this person should have that level of access.
              </p>
            )}
            <p className="text-sm text-text-muted">
              Status stays {pendingRole.user.isActive ? 'Active' : 'Disabled'}. They may need to
              sign in again for the new access to apply.
            </p>
            <div className="flex flex-wrap justify-end gap-2 pt-1">
              <button
                type="button"
                className="px-4 py-2 text-sm border border-border-default min-h-[44px]"
                disabled={busy}
                onClick={() => setPendingRole(null)}
              >
                Cancel
              </button>
              <button
                type="button"
                className="btn btn-primary min-h-[44px]"
                disabled={busy}
                onClick={() => void confirmRoleChange()}
              >
                {busy ? 'Saving…' : `Change to ${ROLE_LABELS[pendingRole.role]}`}
              </button>
            </div>
          </div>
        </div>
      )}

      {pendingDisable && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="disable-user-title"
        >
          <div className="w-full max-w-md border border-border-default bg-surface-panel p-5 space-y-3">
            <h2 id="disable-user-title" className="text-lg font-semibold">
              Disable this account?
            </h2>
            <p className="text-sm">
              {pendingDisable.displayName} ({pendingDisable.email}), currently{' '}
              <strong>{ROLE_LABELS[pendingDisable.role]}</strong> and Active, will no longer be
              able to sign in to the admin.
            </p>
            <p className="text-sm text-text-secondary">
              Their role and store assignments are kept, and you can re-enable the account at any
              time. Existing work and records are not deleted.
            </p>
            <div className="flex flex-wrap justify-end gap-2 pt-1">
              <button
                type="button"
                className="px-4 py-2 text-sm border border-border-default min-h-[44px]"
                disabled={busy}
                onClick={() => setPendingDisable(null)}
              >
                Cancel
              </button>
              <button
                type="button"
                className="btn btn-primary min-h-[44px]"
                disabled={busy}
                onClick={() => void setActive(pendingDisable, false)}
              >
                {busy ? 'Saving…' : 'Disable account'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
