'use client';

import { Menu, NavArrowDown, X } from 'iconoir-react';
import React, { useState, useEffect, useRef } from 'react';
import LocalLink from '@/components/LocalLink';
import Image from 'next/image';
import { usePathname, useRouter } from 'next/navigation';
import { routeLanguage, stripZhPrefix, toggleLocaleHref } from '@/lib/i18n-routing';
import { writeLocalePreference } from '@/lib/locale-preference';

import { useLanguage } from '@/context/LanguageContext';
import { isPregradeCustomerPath } from '@/lib/pregrade-customer-path';
import { getImagePath } from '@/lib/utils';

type UserProfile = {
  id?: string;
  name?: string;
  roles?: string[];
};

let cachedProfile: UserProfile | null = null;

function HeaderLanguageToggle({
  language,
  groupLabel,
  onSelect,
}: {
  language: 'en' | 'zh';
  groupLabel: string;
  onSelect: (next: 'en' | 'zh') => void;
}) {
  const isZh = language === 'zh';

  return (
    <button
      type="button"
      className="header-lang-toggle cursor-pointer touch-manipulation"
      aria-pressed={isZh}
      aria-label={groupLabel}
      title={isZh ? 'Switch to English' : 'Switch to 中文'}
      onClick={() => onSelect(isZh ? 'en' : 'zh')}
    >
      <span className="header-lang-toggle__thumb pointer-events-none" aria-hidden="true" />
      <span className="header-lang-toggle__labels pointer-events-none" aria-hidden="true">
        <span
          className={`header-lang-toggle__label${language === 'en' ? ' is-active' : ''}`}
        >
          EN
        </span>
        <span
          className={`header-lang-toggle__label header-lang-toggle__label--zh${language === 'zh' ? ' is-active' : ''}`}
        >
          中文
        </span>
      </span>
    </button>
  );
}

function getProfileFromLocalStorage(): UserProfile | null {
  if (typeof window === 'undefined') return null;
  const raw = localStorage.getItem('auth0_user');
  if (!raw) return null;

  try {
    const parsed = JSON.parse(raw);
    const roles = Array.isArray(parsed.roles)
      ? parsed.roles
      : parsed.roles
        ? [parsed.roles]
        : undefined;

    return {
      id: parsed.id,
      name: parsed.name || parsed.mail,
      roles,
    };
  } catch (err) {
    console.warn('Failed to parse auth0_user', err);
    return null;
  }
}

const linkBase =
  'relative px-3 py-2 text-[15px] font-semibold text-text-secondary hover:text-text-primary underline-offset-4 hover:underline';

export default function Header() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isBusinessOpen, setIsBusinessOpen] = useState(false);
  const [isMobileBusinessOpen, setIsMobileBusinessOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [profile, setProfile] = useState<UserProfile | null>(cachedProfile);
  const { setLanguage, t } = useLanguage();
  const menuToggleRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const onScroll = () => {
      setIsScrolled(window.scrollY > 12);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (cachedProfile) {
      setProfile(cachedProfile);
      return;
    }

    const profileFromStorage = getProfileFromLocalStorage();
    if (profileFromStorage) {
      cachedProfile = profileFromStorage;
      setProfile(profileFromStorage);
    }
  }, []);

  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    setIsMenuOpen(false);
    setIsMobileBusinessOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!isMenuOpen) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsMenuOpen(false);
        setIsMobileBusinessOpen(false);
        menuToggleRef.current?.focus();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isMenuOpen]);

  const navLinks = [
    { href: '/', label: t.nav.home },
    {
      href: '/business',
      label: t.nav.business,
      children: [
        { href: '/business/psa-grading', label: t.nav.psaGrading },
        { href: '/products/psa-protectors', label: t.nav.psaProtector },
        { href: '/collection', label: t.nav.collection },
      ],
    },
    { href: '/tools/card-centering', label: t.nav.centeringTool, highlight: true },
    { href: '/guides', label: t.nav.guides },
    { href: '/about', label: t.nav.about },
  ];

  const pageLanguage = routeLanguage(pathname);
  const selectLanguage = (next: 'en' | 'zh') => {
    if (next === pageLanguage) return;
    writeLocalePreference(next);
    setLanguage(next);
    router.push(toggleLocaleHref(pathname, next, window.location.search, window.location.hash));
  };

  const pathWithoutLocale = stripZhPrefix(pathname);
  const pregradeChrome = isPregradeCustomerPath(pathname);

  const isActivePath = (href: string) =>
    href === '/'
      ? pathWithoutLocale === '/'
      : pathWithoutLocale === href || pathWithoutLocale.startsWith(href + '/');

  return (
    <header
      className={`site-header${isScrolled ? ' site-header--scrolled' : ''}`}
      data-chrome="sheet"
    >
      <div className="site-header__sheet">
      <div className="max-w-7xl mx-auto px-[var(--space-page-x)]">
        <div className="flex items-center justify-between gap-2 min-w-0 h-[var(--site-header-height)] relative z-10">

          <LocalLink href="/" className="flex shrink-0 items-center gap-2 sm:gap-3 group min-w-0">
            <div className="w-9 h-9 shrink-0 overflow-hidden border border-border-default">
              <Image
                src={getImagePath('/images/logo.png')}
                alt="Appaw Store Logo"
                width={36}
                height={36}
                className="h-full w-full object-cover"
              />
            </div>
            <span className="hidden sm:inline font-display text-[16px] sm:text-[17px] font-bold tracking-tight whitespace-nowrap text-text-primary">
              Appaw Store
            </span>
          </LocalLink>

          {pregradeChrome ? (
            <div className="flex-1" aria-hidden="true" />
          ) : (
          <nav className="hidden lg:flex items-center justify-center gap-0 min-w-0 flex-1 overflow-visible" aria-label="Main">
            {navLinks.map((link) => {
              const isActive = isActivePath(link.href);
              if (link.children) {
                return (
                  <div
                    key={link.href}
                    className="relative"
                    onMouseEnter={() => setIsBusinessOpen(true)}
                    onMouseLeave={() => setIsBusinessOpen(false)}
                    onFocus={() => setIsBusinessOpen(true)}
                    onBlur={(e) => {
                      if (!e.currentTarget.contains(e.relatedTarget as Node)) {
                        setIsBusinessOpen(false);
                      }
                    }}
                  >
                    <LocalLink
                      href={link.href}
                      className={`${linkBase} flex items-center gap-1 ${isActive ? 'text-text-primary underline' : ''}`}
                      aria-expanded={isBusinessOpen}
                      aria-haspopup="true"
                    >
                      {link.label}
                      <NavArrowDown
                        className="w-3.5 h-3.5 shrink-0"
                        style={{ transform: isBusinessOpen ? 'rotate(180deg)' : 'rotate(0deg)' }}
                        aria-hidden="true"
                      />
                    </LocalLink>
                    <div
                      className={`absolute top-full left-0 z-[60] pt-1 ${isBusinessOpen ? 'opacity-100 visible' : 'opacity-0 invisible pointer-events-none'}`}
                    >
                      <div className="min-w-[220px] panel border border-border-default bg-surface-bg py-1">
                        {link.children.map((child) => {
                          const isChildActive = isActivePath(child.href);
                          return (
                            <LocalLink
                              key={child.href}
                              href={child.href}
                              className={`relative block px-4 py-2.5 text-[15px] font-semibold text-text-secondary hover:bg-surface-raised hover:text-text-primary ${isChildActive ? 'text-text-primary' : ''}`}
                              onClick={() => setIsBusinessOpen(false)}
                            >
                              {child.label}
                            </LocalLink>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                );
              }

              return (
                <LocalLink
                  key={link.href}
                  href={link.href}
                  className={`${linkBase} ${isActive ? 'text-text-primary underline' : ''}`}
                >
                  {link.label}
                </LocalLink>
              );
            })}
          </nav>
          )}

          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            <div className={pregradeChrome ? '' : 'hidden lg:block'}>
              <HeaderLanguageToggle
                language={pageLanguage}
                groupLabel={t.nav.language}
                onSelect={selectLanguage}
              />
            </div>
            {pregradeChrome ? (
              <LocalLink
                href="/support"
                className="inline-flex items-center min-h-11 px-2 text-[15px] font-semibold text-text-secondary hover:text-text-primary"
              >
                {t.footer.support}
              </LocalLink>
            ) : (
              <>
                <LocalLink
                  href="/products/psa-protectors"
                  className="btn btn-primary header-bar-cta hidden sm:inline-flex"
                >
                  {t.home.hero.cta}
                </LocalLink>

                <button
                  ref={menuToggleRef}
                  type="button"
                  className="lg:hidden relative z-10 min-w-11 min-h-11 w-11 h-11 flex items-center justify-center border-2 border-border-strong text-text-primary cursor-pointer touch-manipulation"
                  onClick={() => setIsMenuOpen(!isMenuOpen)}
                  aria-label={isMenuOpen ? 'Close menu' : 'Open menu'}
                  aria-expanded={isMenuOpen}
                  aria-controls="site-mobile-nav"
                >
                  {isMenuOpen ? (
                    <X className="w-4 h-4 pointer-events-none" aria-hidden="true" />
                  ) : (
                    <Menu className="w-4 h-4 pointer-events-none" aria-hidden="true" />
                  )}
                </button>
              </>
            )}
          </div>
        </div>

        {pregradeChrome ? null : (
        <div
          id="site-mobile-nav"
          className={`lg:hidden transition-[max-height,opacity] duration-200 ${
            isMenuOpen
              ? 'max-h-[min(80dvh,calc(100dvh-var(--site-header-height)))] opacity-100 overflow-y-auto overscroll-contain pointer-events-auto visible'
              : 'max-h-0 opacity-0 overflow-hidden pointer-events-none invisible'
          }`}
        >
          <div className="py-4 border-t-2 border-border-strong pb-[max(1rem,env(safe-area-inset-bottom,0px))]">
            {profile && (
              <div className="px-4 py-3 mb-2 flex items-center gap-2 panel-raised">
                <span className="text-text-secondary text-[15px] font-medium">{profile.name}</span>
              </div>
            )}
            <nav className="flex flex-col" aria-label="Mobile">
              <div className="px-4 py-3 flex items-center">
                <HeaderLanguageToggle
                  language={pageLanguage}
                  groupLabel={t.nav.language}
                  onSelect={selectLanguage}
                />
              </div>
              {navLinks.map((link) => {
                const isActive = isActivePath(link.href);
                if (link.children) {
                  return (
                    <div key={link.href}>
                      <button
                        type="button"
                        className={`relative w-full text-left px-4 py-3 text-[15px] font-semibold min-h-11 cursor-pointer touch-manipulation ${isActive ? 'text-text-primary' : 'text-text-secondary'}`}
                        onClick={() => setIsMobileBusinessOpen(!isMobileBusinessOpen)}
                        aria-expanded={isMobileBusinessOpen}
                      >
                        <span className="flex w-full items-center justify-between gap-2">
                          {link.label}
                          <NavArrowDown
                            className="w-4 h-4 shrink-0"
                            style={{ transform: isMobileBusinessOpen ? 'rotate(180deg)' : 'rotate(0deg)' }}
                            aria-hidden="true"
                          />
                        </span>
                      </button>
                      <div
                        className={`overflow-hidden ${
                          isMobileBusinessOpen
                            ? 'max-h-[min(50dvh,20rem)] opacity-100 overflow-y-auto'
                            : 'max-h-0 opacity-0'
                        }`}
                      >
                        {link.children.map((child) => {
                          const isChildActive = isActivePath(child.href);
                          return (
                            <LocalLink
                              key={child.href}
                              href={child.href}
                              className={`relative block pl-8 pr-4 py-3 text-[15px] min-h-11 ${isChildActive ? 'text-text-primary font-semibold' : 'text-text-secondary'}`}
                              onClick={() => setIsMenuOpen(false)}
                            >
                              {child.label}
                            </LocalLink>
                          );
                        })}
                      </div>
                    </div>
                  );
                }
                return (
                  <LocalLink
                    key={link.href}
                    href={link.href}
                    className={`relative block px-4 py-3 text-[15px] font-semibold min-h-11 ${isActive ? 'text-text-primary' : 'text-text-secondary'}`}
                    onClick={() => setIsMenuOpen(false)}
                  >
                    {link.label}
                  </LocalLink>
                );
              })}
            </nav>
          </div>
        </div>
        )}
      </div>
      </div>
    </header>
  );
}
