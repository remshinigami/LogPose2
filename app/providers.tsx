'use client';

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Locale, translations } from '@/lib/i18n';
import { User } from '@/lib/db';

interface AppContextType {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  user: User | null;
  setUser: (user: User | null) => void;
  t: (key: string) => string;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: ReactNode }) {
  const [locale, setLocale] = useState<Locale>('en');
  const [user, setUser] = useState<User | null>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    // Load locale from localStorage or URL
    const savedLocale = localStorage.getItem('locale') as Locale | null;
    if (savedLocale && translations[savedLocale]) {
      setLocale(savedLocale);
    } else {
      // Check URL param
      const params = new URLSearchParams(window.location.search);
      const urlLocale = params.get('lang') as Locale | null;
      if (urlLocale && translations[urlLocale]) {
        setLocale(urlLocale);
        localStorage.setItem('locale', urlLocale);
      }
    }

    // Load user from session
    fetch('/api/auth/me')
      .then(res => res.json())
      .then(data => {
        if (data.user) setUser(data.user);
      })
      .catch(() => {});
  }, []);

  const handleLocaleChange = (newLocale: Locale) => {
    setLocale(newLocale);
    localStorage.setItem('locale', newLocale);
    // Update URL without reload
    const url = new URL(window.location.href);
    url.searchParams.set('lang', newLocale);
    window.history.replaceState({}, '', url);
  };

  if (!mounted) {
    return <>{children}</>;
  }

  const t = (key: string) => translations[locale]?.[key] || translations.en[key] || key;

  return (
    <AppContext.Provider value={{ locale, setLocale: handleLocaleChange, user, setUser, t }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
}