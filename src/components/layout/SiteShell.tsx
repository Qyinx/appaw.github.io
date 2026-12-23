'use client';

import React, { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { SubHeaderProvider } from '@/context/SubHeaderProvider';
import Header from '@/components/layout/Header';
import SiteSubHeader from '@/components/layout/SiteSubHeader';
import { isAdminOpsPath } from '@/lib/admin-path';

const CHROMELESS_PREFIX = '/poku/dashboard/oripa-column';

export default function SiteShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const adminOps = isAdminOpsPath(pathname);

  useEffect(() => {
    document.documentElement.classList.toggle('admin-ops', adminOps);
    return () => document.documentElement.classList.remove('admin-ops');
  }, [adminOps]);

  if (pathname?.startsWith(CHROMELESS_PREFIX)) {
    return (
      <main id="main-content" className="site-main bg-surface-bg" tabIndex={-1}>
        {children}
      </main>
    );
  }

  return (
    <SubHeaderProvider>
      {adminOps ? null : <Header />}
      <SiteSubHeader />
      {/* Reserves flow height for fixed header (+ measured subheader). */}
      <div className="site-chrome-flow-spacer" aria-hidden="true" />
      <main id="main-content" className="site-main bg-surface-bg" tabIndex={-1}>
        {children}
      </main>
    </SubHeaderProvider>
  );
}
