'use client';

import React from 'react';
import Link from 'next/link';
import { Container, Section, Card, CardContent } from '@/components/layout/Container';
import { useApp } from '@/app/providers';
import { getTranslation, Locale } from '@/lib/i18n';
import { getRoleDisplayName, getRoleColor, getRoleBadgeColor } from '@/lib/utils';

const roles = [
  {
    id: 'user',
    name: 'User',
    price: 'Free',
    color: 'bg-ocean',
    features: [
      'Create forum threads and replies',
      'Follow other users',
      'Give/take reputation',
      'Basic profile customization',
      'Upload images (no GIF)',
      'File uploads up to 1MB',
    ],
    current: true,
  },
  {
    id: 'pirate',
    name: 'Pirate',
    price: '10€',
    color: 'bg-tangerine',
    features: [
      'All User features',
      'GIF avatar & banner (up to 5MB)',
      'Custom profile styling',
      'Priority support',
    ],
    current: false,
  },
  {
    id: 'marine',
    name: 'Marine',
    price: '25€',
    color: 'bg-cyan-500',
    features: [
      'All Pirate features',
      'GIF avatar & banner (up to 15MB)',
      'Custom name color',
      'Larger file uploads',
      'Exclusive Marine badge',
    ],
    current: false,
  },
  {
    id: 'dasher',
    name: 'Dasher',
    price: '150€',
    color: 'bg-straw',
    features: [
      'All Marine features',
      'Upload to The Index (A-Z Torrents)',
      'Massive file uploads (300GB)',
      'Exclusive Dasher badge',
      'Highest priority support',
    ],
    current: false,
  },
];

export default function UpgradePage() {
  const { locale, t, user } = useApp();

  return (
    <div className="min-h-screen">
      <Section>
        <Container>
          <div className="text-center mb-16">
            <h1 className="font-display font-bold text-4xl sm:text-5xl text-clay-dark mb-4">
              {t('upgrade.title')}
            </h1>
            <p className="text-clay-dark/70 text-xl max-w-2xl mx-auto mb-8">
              {t('upgrade.subtitle')}
            </p>
            <div className="bg-clay-dark/30 rounded-clay-xl p-6 max-w-md mx-auto">
              <p className="text-clay-dark/70 text-sm mb-2">{t('upgrade.contactTelegram')}</p>
              <a
                href="https://t.me/LogPoseShop"
                target="_blank"
                rel="noopener noreferrer"
                className="btn-accent text-sm inline-block"
              >
                Open Telegram
              </a>
            </div>
          </div>

          {/* Current Role */}
          {user && (
            <Card className="mb-12 bg-gradient-to-r from-ocean/10 to-tangerine/10 border-ocean/20">
              <CardContent className="p-8 text-center">
                <h2 className="font-display font-semibold text-xl text-clay-dark mb-2">Your Current Role</h2>
                <div className="flex items-center justify-center gap-4 flex-wrap mb-4">
                  <span className={cn('px-4 py-2 rounded-full text-lg font-bold', getRoleBadgeColor(user.role))}>
                    {getRoleDisplayName(user.role)}
                  </span>
                  {user.reputation >= 100 && (
                    <span className="px-4 py-2 rounded-full text-lg font-bold bg-straw/20 text-straw-dark">
                      {t('profile.known')}
                    </span>
                  )}
                </div>
                <p className="text-clay-dark/70">Reputation: <span className="font-semibold" style={{ color: user.reputation >= 0 ? 'green' : 'red' }}>{user.reputation}</span></p>
              </CardContent>
            </Card>
          )}

          {/* Role Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {roles.map((role) => (
              <Card key={role.id} className={`relative overflow-hidden ${user?.role === role.id ? 'ring-2 ring-ocean' : ''}`}>
                {user?.role === role.id && (
                  <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-ocean to-tangerine" />
                )}
                <div className={`absolute top-0 left-0 right-0 h-1 ${role.color}`} />
                <CardContent className="p-6 pt-10 text-center">
                  <h3 className="font-display font-bold text-2xl text-clay-dark mb-2">{role.name}</h3>
                  <div className="mb-6">
                    <span className="font-display font-bold text-4xl text-clay-dark">{role.price}</span>
                  </div>
                  <ul className="space-y-3 text-left mb-6">
                    {role.features.map((feature, i) => (
                      <li key={i} className="flex items-start space-x-3 text-clay-dark/80">
                        <svg className="w-5 h-5 text-green-500 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                        </svg>
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>
                  <a
                    href="https://t.me/LogPoseShop"
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`btn w-full ${role.color.replace('bg-', 'btn-').replace('bg-straw', 'btn-straw')}`}
                  >
                    {user?.role === role.id ? 'Current Plan' : t('upgrade.buyNow')}
                  </a>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Comparison Table */}
          <div className="mt-16 overflow-x-auto">
            <h2 className="font-display font-bold text-2xl text-clay-dark mb-6 text-center">Feature Comparison</h2>
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-clay-dark">
                  <th className="text-left p-4 font-semibold text-clay-dark">Feature</th>
                  {roles.map((role) => (
                    <th key={role.id} className="text-center p-4 font-semibold" style={{ color: getRoleColor(role.id) }}>
                      {role.name}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {[
                  { key: 'forum', label: 'Forum Access', user: true, pirate: true, marine: true, dasher: true },
                  { key: 'profile', label: 'Profile Customization', user: true, pirate: true, marine: true, dasher: true },
                  { key: 'reputation', label: 'Reputation System', user: true, pirate: true, marine: true, dasher: true },
                  { key: 'gif', label: 'GIF Avatar/Banner', user: false, pirate: '5MB', marine: '15MB', dasher: '15MB' },
                  { key: 'nameColor', label: 'Custom Name Color', user: false, pirate: false, marine: true, dasher: true },
                  { key: 'fileSize', label: 'Max File Upload', user: '1MB', pirate: '5MB', marine: '15MB', dasher: '300GB' },
                  { key: 'indexUpload', label: 'Index Upload Access', user: false, pirate: false, marine: false, dasher: true },
                  { key: 'badge', label: 'Exclusive Badge', user: false, pirate: true, marine: true, dasher: true },
                ].map((row) => (
                  <tr key={row.key} className="border-b border-clay-dark/50">
                    <td className="p-4 text-clay-dark/80">{row.label}</td>
                    {roles.map((role) => {
                      const value = row[role.id as keyof typeof row];
                      return (
                        <td key={role.id} className="text-center p-4">
                          {value === true ? (
                            <svg className="w-5 h-5 mx-auto text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                            </svg>
                          ) : value === false ? (
                            <svg className="w-5 h-5 mx-auto text-danger" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                            </svg>
                          ) : (
                            <span className="font-medium text-clay-dark">{value as string}</span>
                          )}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Container>
      </Section>
    </div>
  );
}

function cn(...classes: (string | undefined | null | false)[]) {
  return classes.filter(Boolean).join(' ');
}