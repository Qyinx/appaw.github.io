'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import React, { useEffect, useMemo, useState } from 'react';
import { useSubHeader } from '@/hooks/useSubHeader';
import {
  clearOpsSession,
  fetchGradingOpsMe,
  type GradingOpsUser,
  logoutGradingOps,
} from '@/lib/grading/admin-api';
import { opsCapabilities } from '@/lib/grading/ops-capabilities';
import { OpsMeProvider } from './OpsMeContext';
import ops from './ops.module.css';

/** Same display names as Users/Account — never show raw role keys. */
const ROLE_LABELS: Record<string, string> = {
  super_admin: 'Super admin',
  grader: 'Grader',
  store_manager: 'Store manager',
};

type Props = {
  children: React.ReactNode;
};

type NavItem = {
  href: string;
  label: string;
  exact?: boolean;
  roles?: Array<GradingOpsUser['role']>;
};

const BASE_NAV: NavItem[] = [
  { href: '/admin/psa-grading', label: 'Dashboard', exact: true },
  { href: '/admin/psa-grading/intake', label: 'New Intake', roles: ['super_admin', 'grader'] },
  { href: '/admin/psa-grading/pregrade', label: 'Pre-grade' },
  { href: '/admin/psa-grading/finance', label: 'Finance', roles: ['super_admin'] },
  { href: '/admin/psa-grading/overview', label: 'Overview', roles: ['super_admin'] },
  { href: '/admin/psa-grading/stores', label: 'Stores', roles: ['super_admin'] },
  { href: '/admin/psa-grading/users', label: 'Users', roles: ['super_admin'] },
  { href: '/admin/psa-grading/audit', label: 'Audit', roles: ['super_admin'] },
  { href: '/admin/psa-grading/account', label: 'Account' },
];

function isActive(pathname: string, href: string, exact?: boolean) {
  if (exact) return pathname === href || pathname === `${href}/`;
  return pathname.startsWith(href);
}

function pathWithoutLocale(pathname: string) {
  return pathname.replace(/^\/zh(?=\/|$)/, '') || '/';
}

function isPregradeWorkspace(pathKey: string) {
  const trimmed = pathKey.replace(/\/$/, '') || '/';
  return trimmed === '/admin/psa-grading/pregrade/view';
}

function withLocale(pathname: string, href: string) {
  if (pathname.startsWith('/zh')) {
    return href === '/' ? '/zh' : `/zh${href}`;
  }
  return href;
}

function requiredRolesForPath(pathKey: string): Array<GradingOpsUser['role']> | null {
  const ranked = [...BASE_NAV]
    .filter((item) => item.roles?.length)
    .sort((a, b) => b.href.length - a.href.length);
  for (const item of ranked) {
    if (isActive(pathKey, item.href, item.exact)) return item.roles ?? null;
  }
  return null;
}

export default function GradingAdminShell({ children }: Props) {
  const pathname = usePathname();
  const pathKey = pathWithoutLocale(pathname);
  const [me, setMe] = useState<GradingOpsUser | null>(null);
  const [loadError, setLoadError] = useState('');
  const neededRoles = requiredRolesForPath(pathKey);

  useEffect(() => {
    let cancelled = false;
    fetchGradingOpsMe()
      .then((user) => {
        if (!cancelled) setMe(user);
      })
      .catch((err) => {
        if (cancelled) return;
        const message = err instanceof Error ? err.message : String(err);
        setLoadError(message);
        if (message.includes('Session expired') || message.includes('Unauthorized')) {
          clearOpsSession();
          window.location.reload();
        }
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const nav = useMemo(() => {
    return BASE_NAV.filter((item) => {
      if (!item.roles) return true;
      if (!me) return false;
      return item.roles.includes(me.role);
    });
  }, [me]);

  const canCreateBatch = !me || opsCapabilities(me).canCreateBatch;
  const pregradeWorkspace = isPregradeWorkspace(pathKey);

  useSubHeader(pregradeWorkspace ? null : {
    content: (
      <div className={ops.shellBar} data-admin="true">
        <div className={ops.shellBrand}>
          <p className={ops.shellEyebrow}>PSA Grading Ops</p>
          <p className={ops.shellUser}>
            {me ? `${me.displayName} · ${ROLE_LABELS[me.role] ?? me.role}` : 'Ops home'}
          </p>
        </div>
        <nav className={ops.shellNav} aria-label="PSA grading admin">
          {nav.map((item) => {
            const href = withLocale(pathname, item.href);
            const active = isActive(pathKey, item.href, item.exact);
            return (
              <Link
                key={item.href}
                href={href}
                className={active ? ops.shellLinkActive : ops.shellLink}
                aria-current={active ? 'page' : undefined}
              >
                {item.label}
              </Link>
            );
          })}
          <span className={ops.shellDivider} aria-hidden="true" />
          {canCreateBatch && (
            <Link
              href={withLocale(pathname, '/admin/psa-grading/batches/new')}
              className={ops.shellAction}
            >
              New Batch
            </Link>
          )}
          <button
            type="button"
            className={ops.shellLink}
            onClick={() => {
              void logoutGradingOps().finally(() => {
                window.location.href = withLocale(pathname, '/admin/psa-grading');
              });
            }}
          >
            Log out
          </button>
        </nav>
      </div>
    ),
    contentWidth: 'full',
  });

  let body = children;
  if (neededRoles) {
    if (!me && !loadError) {
      body = <p className="text-sm text-text-muted">Checking access…</p>;
    } else if (me && !neededRoles.includes(me.role)) {
      body = (
        <div className="border border-border-default bg-surface-panel p-6 max-w-lg">
          <h1 className="text-lg font-semibold">Forbidden</h1>
          <p className="text-sm text-text-muted mt-2">
            This page requires{' '}
            {neededRoles.map((r) => ROLE_LABELS[r] ?? r).join(' or ')}. Your role is{' '}
            {ROLE_LABELS[me.role] ?? me.role}.
          </p>
        </div>
      );
    }
  }

  return (
    <OpsMeProvider me={me}>
      <div
        data-admin="true"
        className={
          pregradeWorkspace
            ? 'admin-shell h-dvh overflow-hidden bg-surface-bg text-text-primary'
            : 'admin-shell min-h-dvh bg-surface-bg text-text-primary overflow-x-hidden'
        }
      >
        <div
          className={
            pregradeWorkspace
              ? 'relative h-full min-h-0 w-full max-w-none'
              : 'w-full max-w-none min-w-0 px-[var(--space-page-x)] py-6'
          }
        >
          {loadError && (
            <p
              className={
                pregradeWorkspace
                  ? 'absolute left-3 top-14 z-50 text-accent-danger text-sm'
                  : 'text-accent-danger text-sm mb-4'
              }
              role="alert"
            >
              {loadError}
            </p>
          )}
          {body}
        </div>
      </div>
    </OpsMeProvider>
  );
}
