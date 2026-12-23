import { stripZhPrefix } from '@/lib/i18n-routing';

/** True for the public customer pre-grade result page, including `/zh`. */
export function isPregradeCustomerPath(pathname: string | null | undefined): boolean {
  if (!pathname) return false;
  const path = stripZhPrefix(pathname);
  return path === '/business/psa-grading/pregrade' || path.startsWith('/business/psa-grading/pregrade/');
}
