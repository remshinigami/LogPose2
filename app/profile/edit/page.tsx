'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Container, Card, CardContent, CardHeader } from '@/components/layout/Container';
import { useApp } from '@/app/providers';
import { getTranslation, Locale } from '@/lib/i18n';
import { canUploadGif, getMaxFileSize, formatFileSize } from '@/lib/utils';

export default function EditProfilePage() {
  const router = useRouter();
  const { locale, t, user, setUser } = useApp();
  const [bio, setBio] = useState('');
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [bannerFile, setBannerFile] = useState<File | null>(null);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const [bannerPreview, setBannerPreview] = useState<string | null>(null);
  const [avatarUploading, setAvatarUploading] = useState(false);
  const [bannerUploading, setBannerUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    if (user) {
      setBio(user.bio || '');
      if (user.avatar_url) setAvatarPreview(user.avatar_url);
      if (user.banner_url) setBannerPreview(user.banner_url);
    }
  }, [user]);

  const handleAvatarSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (!file.type.startsWith('image/')) {
        setError('Avatar must be an image');
        return;
      }
      if (!canUploadGif(user?.role || 'user') && file.type === 'image/gif') {
        setError('GIF avatars require Pirate role or higher');
        return;
      }
      const maxSize = getMaxFileSize(user?.role || 'user');
      if (file.size > maxSize) {
        setError(`File too large. Max: ${formatFileSize(maxSize)}`);
        return;
      }
      setAvatarFile(file);
      setAvatarPreview(URL.createObjectURL(file));
      setError('');
    }
  };

  const handleBannerSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (!file.type.startsWith('image/')) {
        setError('Banner must be an image');
        return;
      }
      if (!canUploadGif(user?.role || 'user') && file.type === 'image/gif') {
        setError('GIF banners require Pirate role or higher');
        return;
      }
      const maxSize = getMaxFileSize(user?.role || 'user');
      if (file.size > maxSize) {
        setError(`File too large. Max: ${formatFileSize(maxSize)}`);
        return;
      }
      setBannerFile(file);
      setBannerPreview(URL.createObjectURL(file));
      setError('');
    }
  };

  const uploadImage = async (file: File, type: 'avatar' | 'banner'): Promise<string | null> => {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('type', type);

    try {
      const res = await fetch('/api/profile/avatar', {
        method: 'POST',
        body: formData,
      });
      const data = await res.json();
      if (res.ok) return data.url;
      throw new Error(data.error || 'Upload failed');
    } catch {
      throw new Error('Upload failed');
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setSaving(true);

    try {
      let avatarUrl = user?.avatar_url;
      let bannerUrl = user?.banner_url;

      if (avatarFile) {
        setAvatarUploading(true);
        avatarUrl = await uploadImage(avatarFile, 'avatar');
        setAvatarUploading(false);
      }

      if (bannerFile) {
        setBannerUploading(true);
        bannerUrl = await uploadImage(bannerFile, 'banner');
        setBannerUploading(false);
      }

      const res = await fetch('/api/profile/update', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ bio, avatar_url: avatarUrl, banner_url: bannerUrl }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || 'Failed to update profile');
        return;
      }

      setUser(data.user);
      setSuccess('Profile updated successfully!');
      setAvatarFile(null);
      setBannerFile(null);

      setTimeout(() => router.push(`/profile/${data.user.username}`), 1500);
    } catch {
      setError('Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  if (!user) {
    return (
      <Container size="md">
        <div className="py-12 text-center">
          <Card>
            <CardContent className="p-12">
              <h2 className="font-display font-bold text-2xl text-clay-dark mb-2">Please log in</h2>
              <Link href="/auth/login" className="btn-primary mt-4 inline-block">Login</Link>
            </CardContent>
          </Card>
        </div>
      </Container>
    );
  }

  return (
    <Container size="md">
      <div className="py-8 sm:py-12">
        <div className="mb-8">
          <h1 className="font-display font-bold text-3xl sm:text-4xl text-clay-dark">
            {t('profile.editBio')}
          </h1>
          <p className="text-clay-dark/70 mt-2">Customize your profile</p>
        </div>

        <Card>
          <CardHeader>
            <h2 className="font-display font-semibold text-xl text-clay-dark">Profile Picture</h2>
          </CardHeader>
          <CardContent className="p-6">
            <div className="flex items-center gap-8">
              <div className="relative">
                {avatarPreview ? (
                  <img
                    src={avatarPreview}
                    alt="Avatar preview"
                    className="w-24 h-24 rounded-clay-xl border-4 border-clay shadow-clay-deep object-cover"
                  />
                ) : (
                  <div className="w-24 h-24 rounded-clay-xl border-4 border-clay shadow-clay-deep flex items-center justify-center bg-gradient-to-br from-ocean to-tangerine text-white font-display font-bold text-4xl">
                    {user.username.charAt(0).toUpperCase()}
                  </div>
                )}
              </div>
              <div className="flex-1">
                <input
                  type="file"
                  id="avatar-upload"
                  accept="image/*"
                  onChange={handleAvatarSelect}
                  className="hidden"
                  disabled={avatarUploading || saving}
                />
                <label htmlFor="avatar-upload" className="btn-secondary cursor-pointer" style={{ pointerEvents: avatarUploading || saving ? 'none' : 'auto', opacity: avatarUploading || saving ? 0.5 : 1 }}>
                  {avatarUploading ? 'Uploading...' : 'Choose Avatar'}
                </label>
                <p className="text-sm text-clay-dark/60 mt-2">
                  Max size: {formatFileSize(getMaxFileSize(user.role))}
                  {canUploadGif(user.role) ? ' · GIF allowed' : ' · GIF requires Pirate+'}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="mt-6">
          <CardHeader>
            <h2 className="font-display font-semibold text-xl text-clay-dark">Banner</h2>
          </CardHeader>
          <CardContent className="p-6">
            <div className="flex items-center gap-8">
              <div className="relative w-48 h-20 flex-shrink-0">
                {bannerPreview ? (
                  <img
                    src={bannerPreview}
                    alt="Banner preview"
                    className="w-full h-full rounded-clay-lg border-2 border-clay shadow-clay object-cover"
                  />
                ) : (
                  <div className="w-full h-full rounded-clay-lg border-2 border-clay-dark/50 flex items-center justify-center bg-clay-dark/30 text-clay-dark/50 text-sm">
                    No banner
                  </div>
                )}
              </div>
              <div className="flex-1">
                <input
                  type="file"
                  id="banner-upload"
                  accept="image/*"
                  onChange={handleBannerSelect}
                  className="hidden"
                  disabled={bannerUploading || saving}
                />
                <label htmlFor="banner-upload" className="btn-secondary cursor-pointer" style={{ pointerEvents: bannerUploading || saving ? 'none' : 'auto', opacity: bannerUploading || saving ? 0.5 : 1 }}>
                  {bannerUploading ? 'Uploading...' : 'Choose Banner'}
                </label>
                <p className="text-sm text-clay-dark/60 mt-2">
                  Recommended: 1200x400px · Max size: {formatFileSize(getMaxFileSize(user.role))}
                  {canUploadGif(user.role) ? ' · GIF allowed' : ' · GIF requires Pirate+'}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="mt-6">
          <CardHeader>
            <h2 className="font-display font-semibold text-xl text-clay-dark">{t('profile.bio')}</h2>
          </CardHeader>
          <CardContent className="p-6">
            <textarea
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              className="input min-h-[120px] resize-y"
              placeholder="Tell us about yourself..."
              rows={5}
              maxLength={500}
              disabled={saving}
            />
            <p className="text-sm text-clay-dark/60 mt-2 text-right">{bio.length}/500</p>
          </CardContent>
        </Card>

        {error && (
          <div className="mt-4 p-4 rounded-clay-lg bg-danger/10 border border-danger/20 text-danger text-sm animate-slide-down">
            {error}
          </div>
        )}

        {success && (
          <div className="mt-4 p-4 rounded-clay-lg bg-green-500/10 border border-green-500/20 text-green-500 text-sm animate-slide-down">
            {success}
          </div>
        )}

        <div className="mt-6 flex flex-col sm:flex-row gap-4">
          <button
            type="button"
            onClick={() => router.back()}
            className="btn-secondary flex-1"
            disabled={saving}
          >
            {t('common.cancel')}
          </button>
          <button
            type="button"
            onClick={handleSave}
            className="btn-primary flex-1"
            disabled={saving}
          >
            {saving ? t('common.loading') : t('profile.saveBio')}
          </button>
        </div>
      </div>
    </Container>
  );
}