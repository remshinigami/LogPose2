'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { getTranslation, Locale } from '@/lib/i18n';
import { cn } from '@/lib/utils';

interface NavbarProps {
  locale: Locale;
  user: {
    id: number;
    username: string;
    role: string;
    name_color: string;
    avatar_url: string | null;
    reputation: number;
  } | null;
  onLanguageChange: (locale: Locale) => void;
}

const locales: Locale[] = ['en', 'it', 'de'];
const localeLabels: Record<Locale, string> = { en: 'EN', it: 'IT', de: 'DE' };

export function Navbar({ locale, user, onLanguageChange }: NavbarProps) {
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);

  const t = (key: string) => getTranslation(locale, key);

  const navItems = [
    { href: '/', label: t('nav.home') },
    { href: '/index', label: t('nav.index') },
    { href: '/forum', label: t('nav.forum') },
    { href: '/upgrade', label: t('nav.upgrade') },
  ];

  const userNavItems = [
    { href: '/profile', label: t('nav.profile') },
    { href: '/profile/settings', label: t('nav.settings') },
  ];

  const adminNavItems = [
    { href: '/admin', label: t('nav.admin') },
  ];

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-clay/80 backdrop-blur-md border-b border-clay-dark shadow-clay">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link href="/" className="flex items-center space-x-2" aria-label="LogPose Home">
            <div className="w-10 h-10 rounded-clay-lg bg-gradient-to-br from-ocean to-tangerine flex items-center justify-center shadow-clay-deep">
              <span className="text-white font-display font-bold text-xl">LP</span>
            </div>
            <span className="font-display font-bold text-xl text-clay-dark hidden sm:block">LogPose</span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-1">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  'px-4 py-2 rounded-clay-md font-medium transition-all duration-200',
                  pathname === item.href
                    ? 'bg-clay-dark shadow-clay-pressed text-ocean'
                    : 'text-clay-dark hover:bg-clay-dark hover:text-ocean'
                )}
              >
                {item.label}
              </Link>
            ))}

            {user && (
              <>
                {userNavItems.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      'px-4 py-2 rounded-clay-md font-medium transition-all duration-200',
                      pathname === item.href
                        ? 'bg-clay-dark shadow-clay-pressed text-ocean'
                        : 'text-clay-dark hover:bg-clay-dark hover:text-ocean'
                    )}
                  >
                    {item.label}
                  </Link>
                ))}

                {canUploadToIndex(user.role) && (
                  <Link
                    href="/index/create"
                    className={cn(
                      'px-4 py-2 rounded-clay-md font-medium transition-all duration-200',
                      pathname === '/index/create'
                        ? 'bg-clay-dark shadow-clay-pressed text-ocean'
                        : 'text-clay-dark hover:bg-clay-dark hover:text-ocean'
                    )}
                  >
                    {t('index.upload')}
                  </Link>
                )}

                {user.role === 'admin' && adminNavItems.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      'px-4 py-2 rounded-clay-md font-medium transition-all duration-200',
                      pathname === item.href
                        ? 'bg-clay-dark shadow-clay-pressed text-ocean'
                        : 'text-clay-dark hover:bg-clay-dark hover:text-ocean'
                    )}
                  >
                    {item.label}
                  </Link>
                ))}
              </>
            )}

            {/* Language Selector */}
            <div className="relative ml-2">
              <button
                onClick={() => setDropdownOpen(!dropdownOpen)}
                className="flex items-center space-x-1 px-3 py-2 rounded-clay-md bg-clay-dark shadow-clay text-clay-dark hover:shadow-clay-pressed transition-all duration-200"
                aria-label="Select language"
              >
                <span className="font-medium uppercase">{localeLabels[locale]}</span>
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </button>

              {dropdownOpen && (
                <div className="absolute right-0 mt-2 w-32 bg-clay rounded-clay-lg shadow-clay-deep border border-clay-dark py-1 z-50">
                  {locales.map((loc) => (
                    <button
                      key={loc}
                      onClick={() => {
                        onLanguageChange(loc);
                        setDropdownOpen(false);
                      }}
                      className={cn(
                        'w-full px-4 py-2 text-left font-medium transition-colors',
                        locale === loc
                          ? 'bg-clay-dark text-ocean'
                          : 'text-clay-dark hover:bg-clay-dark'
                      )}
                    >
                      {localeLabels[loc]}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* User Menu */}
            {user ? (
              <div className="relative ml-2">
                <button
                  onClick={() => setDropdownOpen(!dropdownOpen)}
                  className="flex items-center space-x-2 px-3 py-2 rounded-clay-md bg-clay-dark shadow-clay text-clay-dark hover:shadow-clay-pressed transition-all duration-200"
                >
                  {user.avatar_url ? (
                    <img src={user.avatar_url} alt="" className="w-8 h-8 rounded-full object-cover" />
                  ) : (
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-ocean to-tangerine flex items-center justify-center text-white font-medium text-sm">
                      {user.username.charAt(0).toUpperCase()}
                    </div>
                  )}
                  <span className="font-medium hidden sm:block" style={{ color: user.name_color }}>
                    {user.username}
                  </span>
                  <svg className="w-4 h-4 hidden sm:block" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </button>

                {dropdownOpen && (
                  <div className="absolute right-0 mt-2 w-48 bg-clay rounded-clay-lg shadow-clay-deep border border-clay-dark py-1 z-50">
                    <div className="px-4 py-2 border-b border-clay-dark">
                      <p className="font-medium" style={{ color: user.name_color }}>{user.username}</p>
                      <p className="text-sm text-clay-dark">{t('profile.reputation')}: {user.reputation} {user.reputation >= 100 ? `(${t('profile.known')})` : ''}</p>
                      <span className={cn('inline-block px-2 py-0.5 rounded-full text-xs font-medium mt-1', getRoleBadgeColor(user.role))}>
                        {t('upgrade.' + user.role.toLowerCase())}
                      </span>
                    </div>
                    <button
                      onClick={async () => {
                        const res = await fetch('/api/auth/logout', { method: 'POST' });
                        if (res.ok) window.location.href = '/';
                      }}
                      className="w-full px-4 py-2 text-left text-danger hover:bg-clay-dark transition-colors"
                    >
                      {t('nav.logout')}
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center space-x-2 ml-2">
                <Link
                  href="/auth/login"
                  className="px-4 py-2 rounded-clay-md font-medium text-clay-dark hover:bg-clay-dark transition-all duration-200"
                >
                  {t('nav.login')}
                </Link>
                <Link
                  href="/auth/register"
                  className="px-4 py-2 rounded-clay-md font-medium text-white bg-gradient-to-r from-ocean to-tangerine shadow-clay hover:shadow-clay-deep transition-all duration-200"
                >
                  {t('nav.register')}
                </Link>
              </div>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-2 rounded-clay-md bg-clay-dark shadow-clay text-clay-dark hover:shadow-clay-pressed transition-all duration-200"
            aria-label="Toggle menu"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              {mobileMenuOpen ? (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              ) : (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              )}
            </svg>
          </button>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden py-4 border-t border-clay-dark animate-slide-down">
            <div className="flex flex-col space-y-2">
              {navItems.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={cn(
                    'px-4 py-3 rounded-clay-md font-medium text-center transition-all duration-200',
                    pathname === item.href
                      ? 'bg-clay-dark shadow-clay-pressed text-ocean'
                      : 'text-clay-dark hover:bg-clay-dark'
                  )}
                >
                  {item.label}
                </Link>
              ))}

              {user ? (
                <>
                  {userNavItems.map((item) => (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setMobileMenuOpen(false)}
                      className={cn(
                        'px-4 py-3 rounded-clay-md font-medium text-center transition-all duration-200',
                        pathname === item.href
                          ? 'bg-clay-dark shadow-clay-pressed text-ocean'
                          : 'text-clay-dark hover:bg-clay-dark'
                      )}
                    >
                      {item.label}
                    </Link>
                  ))}

                  {canUploadToIndex(user.role) && (
                    <Link
                      href="/index/create"
                      onClick={() => setMobileMenuOpen(false)}
                      className={cn(
                        'px-4 py-3 rounded-clay-md font-medium text-center transition-all duration-200',
                        pathname === '/index/create'
                          ? 'bg-clay-dark shadow-clay-pressed text-ocean'
                          : 'text-clay-dark hover:bg-clay-dark'
                      )}
                    >
                      {t('index.upload')}
                    </Link>
                  )}

                  {user.role === 'admin' && adminNavItems.map((item) => (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setMobileMenuOpen(false)}
                      className={cn(
                        'px-4 py-3 rounded-clay-md font-medium text-center transition-all duration-200',
                        pathname === item.href
                          ? 'bg-clay-dark shadow-clay-pressed text-ocean'
                          : 'text-clay-dark hover:bg-clay-dark'
                      )}
                    >
                      {item.label}
                    </Link>
                  ))}

                  <button
                    onClick={async () => {
                      const res = await fetch('/api/auth/logout', { method: 'POST' });
                      if (res.ok) window.location.href = '/';
                    }}
                    className="px-4 py-3 rounded-clay-md font-medium text-center text-danger hover:bg-clay-dark transition-colors mt-2"
                  >
                    {t('nav.logout')}
                  </button>
                </>
              ) : (
                <div className="flex flex-col space-y-2 pt-2 border-t border-clay-dark">
                  <Link
                    href="/auth/login"
                    onClick={() => setMobileMenuOpen(false)}
                    className="px-4 py-3 rounded-clay-md font-medium text-center text-clay-dark hover:bg-clay-dark transition-all duration-200"
                  >
                    {t('nav.login')}
                  </Link>
                  <Link
                    href="/auth/register"
                    onClick={() => setMobileMenuOpen(false)}
                    className="px-4 py-3 rounded-clay-md font-medium text-center text-white bg-gradient-to-r from-ocean to-tangerine shadow-clay hover:shadow-clay-deep transition-all duration-200"
                  >
                    {t('nav.register')}
                  </Link>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </nav>
  );
}

function canUploadToIndex(role: string): boolean {
  return role === 'admin' || role === 'dasher';
}