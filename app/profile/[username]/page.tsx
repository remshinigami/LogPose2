'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Container, Section, Card, CardContent, CardHeader } from '@/components/layout/Container';
import { useApp } from '@/app/providers';
import { getTranslation, formatDate, Locale } from '@/lib/i18n';
import { getRoleDisplayName, getRoleColor, getRoleBadgeColor, canUploadGif, getMaxFileSize, formatFileSize } from '@/lib/utils';

interface UserProfile {
  id: number;
  username: string;
  role: string;
  bio: string;
  avatar_url: string | null;
  banner_url: string | null;
  name_color: string;
  reputation: number;
  banned: number;
  ban_reason: string | null;
  created_at: number;
  followers_count: number;
  following_count: number;
  is_following: boolean;
  is_own_profile: boolean;
}

export default function ProfilePage({ params }: { params: Promise<{ username: string }> }) {
  const { locale, t, user, setUser } = useApp();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'profile' | 'followers' | 'following'>('profile');
  const [followLoading, setFollowLoading] = useState(false);
  const [repLoading, setRepLoading] = useState(false);
  const [repError, setRepError] = useState('');

  useEffect(() => {
    loadProfile();
  }, []);

  const loadProfile = async () => {
    const resolvedParams = await params;
    try {
      const res = await fetch(`/api/profile/${resolvedParams.username}`);
      const data = await res.json();
      if (data.profile) {
        setProfile(data.profile);
      }
    } catch (error) {
      console.error('Failed to load profile:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleFollow = async () => {
    if (!user || !profile || profile.is_own_profile) return;
    setFollowLoading(true);
    try {
      const res = await fetch(`/api/profile/follow`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: profile.username }),
      });
      const data = await res.json();
      if (res.ok) {
        setProfile(prev => prev ? {
          ...prev,
          is_following: data.following,
          followers_count: data.following ? prev.followers_count + 1 : prev.followers_count - 1,
        } : null);
      } else {
        alert(data.error || 'Failed to follow/unfollow');
      }
    } catch {
      alert('Failed to follow/unfollow');
    } finally {
      setFollowLoading(false);
    }
  };

  const handleRep = async (value: 1 | -1) => {
    if (!user || !profile || profile.is_own_profile) return;
    setRepLoading(true);
    setRepError('');
    try {
      const res = await fetch('/api/profile/reputation', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: profile.username, value }),
      });
      const data = await res.json();
      if (res.ok) {
        setProfile(prev => prev ? {
          ...prev,
          reputation: data.reputation,
        } : null);
      } else {
        setRepError(data.error || 'Failed to vote');
      }
    } catch {
      setRepError('Failed to vote');
    } finally {
      setRepLoading(false);
    }
  };

  if (loading) {
    return (
      <Container>
        <Section>
          <div className="animate-pulse space-y-8">
            <Card>
              <CardContent className="p-8">
                <div className="h-32 bg-clay-dark/50 rounded-clay-xl" />
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-6">
                <div className="h-12 bg-clay-dark/50 rounded-clay-lg w-1/4 mb-4" />
                <div className="h-6 bg-clay-dark/50 rounded-clay-sm w-1/2" />
              </CardContent>
            </Card>
          </div>
        </Section>
      </Container>
    );
  }

  if (!profile) {
    return (
      <Container>
        <Section>
          <Card>
            <CardContent className="p-12 text-center">
              <h2 className="font-display font-bold text-2xl text-clay-dark mb-2">User not found</h2>
              <Link href="/" className="btn-primary mt-4 inline-block">Home</Link>
            </CardContent>
          </Card>
        </Section>
      </Container>
    );
  }

  const roleColor = getRoleColor(profile.role);
  const roleBadgeColor = getRoleBadgeColor(profile.role);

  return (
    <div className="min-h-screen">
      {/* Profile Header */}
      <section className="relative">
        {profile.banner_url && (
          <div className="h-48 sm:h-64 w-full relative">
            <img
              src={profile.banner_url}
              alt=""
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-clay/90 to-transparent" />
          </div>
        )}

        <Container>
          <div className="relative -mt-20 sm:-mt-28 pb-8">
            <div className="flex flex-col sm:flex-row items-center gap-6">
              <div className="relative">
                {profile.avatar_url ? (
                  <img
                    src={profile.avatar_url}
                    alt={profile.username}
                    className="w-24 h-24 sm:w-32 sm:h-32 rounded-clay-xl border-4 border-clay shadow-clay-deep object-cover"
                  />
                ) : (
                  <div className="w-24 h-24 sm:w-32 sm:h-32 rounded-clay-xl border-4 border-clay shadow-clay-deep flex items-center justify-center bg-gradient-to-br from-ocean to-tangerine text-white font-display font-bold text-4xl sm:text-5xl">
                    {profile.username.charAt(0).toUpperCase()}
                  </div>
                )}
              </div>

              <div className="flex-1 text-center sm:text-left">
                <div className="flex items-center justify-center sm:justify-start gap-3 mb-2 flex-wrap">
                  <h1 className="font-display font-bold text-3xl sm:text-4xl" style={{ color: profile.name_color }}>
                    {profile.username}
                  </h1>
                  <span className={cn('px-3 py-1 rounded-full text-sm font-medium', roleBadgeColor)}>
                    {getRoleDisplayName(profile.role)}
                  </span>
                  {profile.reputation >= 100 && (
                    <span className="px-3 py-1 rounded-full text-sm font-medium bg-straw/20 text-straw-dark">
                      {t('profile.known')}
                    </span>
                  )}
                  {profile.banned && (
                    <span className="px-3 py-1 rounded-full text-sm font-medium bg-danger/20 text-danger">
                      Banned
                    </span>
                  )}
                </div>

                <div className="flex items-center justify-center sm:justify-start gap-6 text-sm text-clay-dark/70 mb-4">
                  <span>{t('common.memberSince')}: {formatDate(profile.created_at, locale)}</span>
                  {profile.reputation !== undefined && (
                    <span>{t('profile.reputation')}: <span className="font-semibold" style={{ color: profile.reputation >= 0 ? 'green' : 'red' }}>{profile.reputation}</span></span>
                  )}
                </div>

                {profile.bio && (
                  <p className="text-clay-dark/80 mb-4 whitespace-pre-wrap">{profile.bio}</p>
                )}

                <div className="flex items-center justify-center sm:justify-start gap-4">
                  {!profile.is_own_profile && user && (
                    <button
                      onClick={handleFollow}
                      disabled={followLoading}
                      className={`btn ${profile.is_following ? 'btn-secondary' : 'btn-primary'}`}
                    >
                      {followLoading ? t('common.loading') : profile.is_following ? t('profile.unfollow') : t('profile.follow')}
                    </button>
                  )}

                  {!profile.is_own_profile && user && (
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleRep(1)}
                        disabled={repLoading}
                        className="btn btn-success px-4"
                        title={t('profile.giveRep')}
                      >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                        </svg>
                      </button>
                      <button
                        onClick={() => handleRep(-1)}
                        disabled={repLoading}
                        className="btn btn-danger px-4"
                        title={t('profile.takeRep')}
                      >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 13l-4 4L5 7" />
                        </svg>
                      </button>
                    </div>
                  )}

                  {profile.is_own_profile && (
                    <Link href="/profile/edit" className="btn-secondary">
                      {t('common.edit')}
                    </Link>
                  )}
                </div>

                {repError && (
                  <p className="text-danger text-sm mt-2">{repError}</p>
                )}
              </div>

              <div className="flex items-center gap-6 text-sm text-clay-dark/70">
                <Link href={`/profile/${profile.username}?tab=followers`} className={activeTab === 'followers' ? 'text-ocean font-semibold' : 'hover:text-ocean'}>
                  {t('profile.followers')}: {profile.followers_count}
                </Link>
                <Link href={`/profile/${profile.username}?tab=following`} className={activeTab === 'following' ? 'text-ocean font-semibold' : 'hover:text-ocean'}>
                  {t('profile.following')}: {profile.following_count}
                </Link>
              </div>
            </div>
          </div>
        </Container>
      </section>

      {/* Profile Content */}
      <Section>
        <Container>
          <div className="flex gap-8">
            <div className="flex-1">
              <Card>
                <CardHeader>
                  <h2 className="font-display font-semibold text-xl text-clay-dark">About</h2>
                </CardHeader>
                <CardContent className="p-6">
                  <dl className="space-y-4">
                    <div className="flex justify-between">
                      <dt className="text-clay-dark/70">{t('profile.role')}</dt>
                      <dd className="font-medium" style={{ color: roleColor }}>{getRoleDisplayName(profile.role)}</dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="text-clay-dark/70">{t('profile.reputation')}</dt>
                      <dd className="font-semibold" style={{ color: profile.reputation >= 0 ? 'green' : 'red' }}>{profile.reputation}</dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="text-clay-dark/70">{t('common.memberSince')}</dt>
                      <dd>{formatDate(profile.created_at, locale)}</dd>
                    </div>
                    {profile.banned && profile.ban_reason && (
                      <div className="flex justify-between">
                        <dt className="text-clay-dark/70">Ban Reason</dt>
                        <dd className="text-danger">{profile.ban_reason}</dd>
                      </div>
                    )}
                  </dl>

                  {profile.role !== 'user' && profile.role !== 'admin' && (
                    <div className="mt-6 p-4 bg-clay-dark/30 rounded-clay-lg">
                      <h3 className="font-medium text-clay-dark mb-2">Role Benefits:</h3>
                      <ul className="space-y-1 text-sm text-clay-dark/70">
                        {canUploadGif(profile.role) && (
                          <li className="flex items-center gap-2">
                            <svg className="w-4 h-4 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                            </svg>
                            GIF avatar/banner support
                          </li>
                        )}
                        <li className="flex items-center gap-2">
                          <svg className="w-4 h-4 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                          </svg>
                          Max file size: {formatFileSize(getMaxFileSize(profile.role))}
                        </li>
                        {profile.role === 'marine' && (
                          <li className="flex items-center gap-2">
                            <svg className="w-4 h-4 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                            </svg>
                            Custom name color
                          </li>
                        )}
                        {profile.role === 'dasher' && (
                          <li className="flex items-center gap-2">
                            <svg className="w-4 h-4 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                            </svg>
                            Index upload access
                          </li>
                        )}
                      </ul>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>

            <div className="w-64 flex-shrink-0">
              <Card>
                <CardHeader>
                  <h2 className="font-display font-semibold text-xl text-clay-dark">Stats</h2>
                </CardHeader>
                <CardContent className="p-6">
                  <div className="space-y-4">
                    <StatItem label={t('profile.followers')} value={profile.followers_count} />
                    <StatItem label={t('profile.following')} value={profile.following_count} />
                    <StatItem label={t('profile.reputation')} value={profile.reputation} />
                  </div>
                </CardContent>
              </Card>

              <Link href="/upgrade" className="block mt-4">
                <Card className="bg-gradient-to-br from-ocean/10 to-tangerine/10 border-ocean/20">
                  <CardContent className="p-6 text-center">
                    <h3 className="font-display font-semibold text-lg text-clay-dark mb-2">Upgrade Your Account</h3>
                    <p className="text-clay-dark/70 text-sm mb-4">Unlock premium features</p>
                    <span className="btn-accent text-sm py-2 px-4 inline-block">{t('upgrade.buyNow')}</span>
                  </CardContent>
                </Card>
              </Link>
            </div>
          </div>
        </Container>
      </Section>
    </div>
  );
}

function StatItem({ label, value }: { label: string; value: number }) {
  return (
    <div className="text-center">
      <div className="font-display font-bold text-3xl text-clay-dark">{value}</div>
      <div className="text-clay-dark/60 text-sm">{label}</div>
    </div>
  );
}

function cn(...classes: (string | undefined | null | false)[]) {
  return classes.filter(Boolean).join(' ');
}