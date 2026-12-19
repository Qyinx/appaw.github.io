import { stripZhPrefix } from '@/lib/i18n-routing';

/** True for staff admin routes, including the `/zh` locale prefix. */
export function isAdminOpsPath(pathname: string | null | undefined): boolean {
  if (!pathname) return false;
  const path = stripZhPrefix(pathname);
  return path === '/admin' || path.startsWith('/admin/');
}
