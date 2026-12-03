'use client';

import React, { useState, useEffect } from 'react';
import { Container, Card, CardContent, CardHeader } from '@/components/layout/Container';
import { useApp } from '@/app/providers';
import { getTranslation, Locale, locales, localeLabels } from '@/lib/i18n';

export default function SettingsPage() {
  const { locale, t, user, setUser } = useApp();
  const [language, setLanguage] = useState<Locale>('en');
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState('');

  useEffect(() => {
    setLanguage(locale);
    const savedTheme = localStorage.getItem('theme') as 'light' | 'dark' | null;
    if (savedTheme) {
      setTheme(savedTheme);
      document.documentElement.classList.toggle('dark', savedTheme === 'dark');
    }
  }, [locale]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSuccess('');

    try {
      const res = await fetch('/api/profile/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ language, theme }),
      });

      const data = await res.json();

      if (!res.ok) {
        alert(data.error || 'Failed to save settings');
        return;
      }

      localStorage.setItem('locale', language);
      localStorage.setItem('theme', theme);
      document.documentElement.classList.toggle('dark', theme === 'dark');

      const url = new URL(window.location.href);
      url.searchParams.set('lang', language);
      window.history.replaceState({}, '', url);

      setSuccess('Settings saved successfully!');
    } catch {
      alert('Failed to save settings');
    } finally {
      setSaving(false);
    }
  };

  const handleLanguageChange = (newLocale: Locale) => {
    setLanguage(newLocale);
  };

  return (
    <Container size="md">
      <div className="py-8 sm:py-12">
        <div className="mb-8">
          <h1 className="font-display font-bold text-3xl sm:text-4xl text-clay-dark">
            {t('settings.title')}
          </h1>
          <p className="text-clay-dark/70 mt-2">Manage your account preferences</p>
        </div>

        <Card>
          <CardHeader>
            <h2 className="font-display font-semibold text-xl text-clay-dark">{t('settings.language')}</h2>
          </CardHeader>
          <CardContent className="p-6">
            <div className="flex flex-wrap gap-3">
              {locales.map((loc) => (
                <button
                  key={loc}
                  onClick={() => handleLanguageChange(loc)}
                  className={`px-6 py-3 rounded-clay-lg font-medium transition-all duration-200 ${
                    language === loc
                      ? 'bg-gradient-to-r from-ocean to-tangerine text-white shadow-clay'
                      : 'bg-clay-dark text-clay-dark hover:bg-clay hover:text-ocean'
                  }`}
                >
                  {localeLabels[loc]}
                </button>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card className="mt-6">
          <CardHeader>
            <h2 className="font-display font-semibold text-xl text-clay-dark">{t('settings.theme')}</h2>
          </CardHeader>
          <CardContent className="p-6">
            <div className="flex flex-wrap gap-3">
              <button
                onClick={() => setTheme('light')}
                className={`px-6 py-3 rounded-clay-lg font-medium transition-all duration-200 ${
                  theme === 'light'
                    ? 'bg-gradient-to-r from-ocean to-tangerine text-white shadow-clay'
                    : 'bg-clay-dark text-clay-dark hover:bg-clay hover:text-ocean'
                }`}
              >
                <svg className="w-5 h-5 inline mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
                </svg>
                {t('settings.light')}
              </button>
              <button
                onClick={() => setTheme('dark')}
                className={`px-6 py-3 rounded-clay-lg font-medium transition-all duration-200 ${
                  theme === 'dark'
                    ? 'bg-gradient-to-r from-ocean to-tangerine text-white shadow-clay'
                    : 'bg-clay-dark text-clay-dark hover:bg-clay hover:text-ocean'
                }`}
              >
                <svg className="w-5 h-5 inline mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
                </svg>
                {t('settings.dark')}
              </button>
            </div>
          </CardContent>
        </Card>

        {success && (
          <div className="mt-4 p-4 rounded-clay-lg bg-green-500/10 border border-green-500/20 text-green-500 text-sm animate-slide-down">
            {success}
          </div>
        )}

        <Card className="mt-6">
          <CardHeader>
            <h2 className="font-display font-semibold text-xl text-clay-dark">Account</h2>
          </CardHeader>
          <CardContent className="p-6">
            <dl className="space-y-4">
              <div className="flex justify-between">
                <dt className="text-clay-dark/70">Username</dt>
                <dd className="font-medium" style={{ color: user?.name_color }}>{user?.username}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-clay-dark/70">Role</dt>
                <dd className="font-medium">
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${['bg-ocean', 'bg-tangerine', 'bg-cyan-500', 'bg-straw', 'bg-danger']['user pirate marine dasher admin'.split(' ').indexOf(user?.role || 'user')]} text-white`}>
                    {['User', 'Pirate', 'Marine', 'Dasher', 'Admin']['user pirate marine dasher admin'.split(' ').indexOf(user?.role || 'user')]}
                  </span>
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-clay-dark/70">Reputation</dt>
                <dd className="font-semibold" style={{ color: (user?.reputation || 0) >= 0 ? 'green' : 'red' }}>{user?.reputation}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-clay-dark/70">Member Since</dt>
                <dd>{user?.created_at ? new Date(user.created_at * 1000).toLocaleDateString() : 'Unknown'}</dd>
              </div>
            </dl>
          </CardContent>
        </Card>

        <Card className="mt-6 border-danger/20">
          <CardHeader>
            <h2 className="font-display font-semibold text-xl text-danger">Danger Zone</h2>
          </CardHeader>
          <CardContent className="p-6">
            <p className="text-clay-dark/70 mb-4">These actions are irreversible.</p>
            <button className="btn-danger">Delete Account</button>
          </CardContent>
        </Card>

        <div className="mt-6 flex justify-end">
          <button
            onClick={handleSave}
            className="btn-primary"
            disabled={saving}
          >
            {saving ? t('common.loading') : t('settings.save')}
          </button>
        </div>
      </div>
    </Container>
  );
}