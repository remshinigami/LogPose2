'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Container, Card, CardContent } from '@/components/layout/Container';
import { useApp } from '@/app/providers';

export default function RegisterPage() {
  const router = useRouter();
  const { t, setUser, locale } = useApp();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (password !== confirmPassword) {
      setError(t('auth.passwordsDontMatch'));
      return;
    }

    if (username.length < 3) {
      setError('Username must be at least 3 characters');
      return;
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }

    setLoading(true);

    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || t('auth.usernameTaken'));
        return;
      }

      setUser(data.user);
      router.push('/');
      router.refresh();
    } catch {
      setError(t('auth.usernameTaken'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container size="sm">
      <div className="py-12 sm:py-20">
        <div className="text-center mb-10">
          <Link href="/" className="inline-flex items-center space-x-2 mb-8">
            <div className="w-12 h-12 rounded-clay-lg bg-gradient-to-br from-ocean to-tangerine flex items-center justify-center shadow-clay-deep">
              <span className="text-white font-display font-bold text-2xl">LP</span>
            </div>
          </Link>
          <h1 className="font-display font-bold text-3xl sm:text-4xl text-clay-dark mb-2">
            {t('auth.createAccount')}
          </h1>
          <p className="text-clay-dark/70">Join the LogPose crew</p>
        </div>

        <Card>
          <CardContent className="p-8">
            {error && (
              <div className="mb-6 p-4 rounded-clay-lg bg-danger/10 border border-danger/20 text-danger text-sm animate-slide-down">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label htmlFor="username" className="label">
                  {t('auth.username')}
                </label>
                <input
                  id="username"
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="input"
                  placeholder={t('auth.username')}
                  required
                  autoComplete="username"
                  minLength={3}
                  maxLength={20}
                  pattern="[a-zA-Z0-9_]+"
                  title="Username can only contain letters, numbers, and underscores"
                  disabled={loading}
                />
                <p className="text-xs text-clay-dark/50 mt-1">3-20 characters, letters, numbers, underscore only</p>
              </div>

              <div>
                <label htmlFor="password" className="label">
                  {t('auth.password')}
                </label>
                <input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="input"
                  placeholder={t('auth.password')}
                  required
                  autoComplete="new-password"
                  minLength={6}
                  disabled={loading}
                />
              </div>

              <div>
                <label htmlFor="confirmPassword" className="label">
                  {t('auth.confirmPassword')}
                </label>
                <input
                  id="confirmPassword"
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="input"
                  placeholder={t('auth.confirmPassword')}
                  required
                  autoComplete="new-password"
                  disabled={loading}
                />
              </div>

              <button
                type="submit"
                className="btn-primary w-full py-3"
                disabled={loading}
              >
                {loading ? t('common.loading') : t('auth.register')}
              </button>
            </form>

            <div className="mt-6 text-center">
              <p className="text-clay-dark/70">
                {t('common.or')} {' '}
                <Link href="/auth/login" className="text-ocean hover:underline font-medium">
                  {t('auth.login')}
                </Link>
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </Container>
  );
}