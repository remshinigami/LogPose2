'use client';

import React from 'react';
import Link from 'next/link';
import { Container, Section, Card, CardContent } from '@/components/layout/Container';
import { getTranslation, Locale } from '@/lib/i18n';
import { useApp } from '@/app/providers';

export default function HomePage() {
  const { locale, t, user } = useApp();

  const features = [
    {
      icon: (
        <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
        </svg>
      ),
      title: t('nav.index'),
      desc: 'Browse and search the A-Z torrent library. Upload your own entries if you\'re a Dasher or Admin.',
      href: '/index',
    },
    {
      icon: (
        <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
        </svg>
      ),
      title: t('nav.forum'),
      desc: 'Join discussions in Gaming, Cheat, and Breach categories. Create threads and share content.',
      href: '/forum',
    },
    {
      icon: (
        <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
        </svg>
      ),
      title: t('nav.profile'),
      desc: 'Customize your profile with avatar, banner, bio, and track your reputation. Follow other users.',
      href: user ? '/profile' : '/auth/login',
    },
  ];

  const roles = [
    { name: 'User', price: 'Free', color: 'bg-ocean', features: ['Standard access', 'Create forum threads', 'Basic profile'] },
    { name: 'Pirate', price: '10€', color: 'bg-tangerine', features: ['GIF avatar/banner up to 5MB', 'All User features'] },
    { name: 'Marine', price: '25€', color: 'bg-cyan-500', features: ['Custom name color', 'GIF up to 15MB', 'All Pirate features'] },
    { name: 'Dasher', price: '150€', color: 'bg-straw', features: ['Index upload access', '300GB file limit', 'All Marine features'] },
  ];

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <Section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-ocean/10 via-clay to-tangerine/10" />
        <Container>
          <div className="text-center py-16 sm:py-24 lg:py-32">
            <div className="inline-flex items-center space-x-3 px-6 py-3 rounded-clay-xl bg-clay/80 backdrop-blur-sm shadow-clay border border-clay-dark mb-8 animate-fade-in">
              <span className="px-2 py-1 rounded-clay-sm bg-gradient-to-r from-ocean to-tangerine text-white text-xs font-medium">
                Beta
              </span>
              <span className="text-clay-dark text-sm font-medium">Version 1.0.0 - One Piece Edition</span>
            </div>

            <h1 className="font-display font-bold text-5xl sm:text-6xl lg:text-7xl text-clay-dark mb-6 animate-slide-up">
              <span className="bg-gradient-to-r from-ocean via-tangerine to-straw bg-clip-text text-transparent">
                LogPose
              </span>
            </h1>

            <p className="text-xl sm:text-2xl text-clay-dark/80 max-w-3xl mx-auto mb-10 animate-slide-up" style={{ animationDelay: '100ms' }}>
              Your compass to the Grand Line of content. Index, Forum, and Community — all in one place.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 animate-slide-up" style={{ animationDelay: '200ms' }}>
              {user ? (
                <Link href="/index" className="btn-primary text-lg px-8 py-4">
                  {t('nav.index')}
                </Link>
              ) : (
                <Link href="/auth/register" className="btn-primary text-lg px-8 py-4">
                  {t('auth.createAccount')}
                </Link>
              )}
              <Link href="/forum" className="btn-secondary text-lg px-8 py-4">
                {t('nav.forum')}
              </Link>
            </div>
          </div>
        </Container>
      </Section>

      {/* Features */}
      <Section>
        <Container>
          <div className="text-center mb-16">
            <h2 className="font-display font-bold text-3xl sm:text-4xl text-clay-dark mb-4">
              {t('nav.home')} Features
            </h2>
            <p className="text-clay-dark/70 max-w-2xl mx-auto">
              Everything you need for your One Piece journey
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {features.map((feature, index) => (
              <Link
                key={feature.href}
                href={feature.href}
                className="clay-card-hover group animate-fade-in"
                style={{ animationDelay: `${index * 100}ms` }}
              >
                <CardContent className="p-8 text-center">
                  <div className="inline-flex items-center justify-center w-16 h-16 rounded-clay-xl bg-gradient-to-br from-ocean/10 to-tangerine/10 mb-6 group-hover:scale-110 transition-transform duration-300">
                    <span className="text-ocean">{feature.icon}</span>
                  </div>
                  <h3 className="font-display font-semibold text-xl text-clay-dark mb-3">{feature.title}</h3>
                  <p className="text-clay-dark/70">{feature.desc}</p>
                </CardContent>
              </Link>
            ))}
          </div>
        </Container>
      </Section>

      {/* Roles */}
      <Section className="bg-clay-dark/30">
        <Container>
          <div className="text-center mb-16">
            <h2 className="font-display font-bold text-3xl sm:text-4xl text-clay-dark mb-4">
              {t('upgrade.title')}
            </h2>
            <p className="text-clay-dark/70 max-w-2xl mx-auto mb-8">
              {t('upgrade.subtitle')}
            </p>
            <p className="text-clay-dark/60 text-sm">
              {t('upgrade.contactTelegram')}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {roles.map((role, index) => (
              <Card key={role.name} className="relative overflow-hidden animate-fade-in" style={{ animationDelay: `${index * 100}ms` }}>
                <div className={`absolute top-0 left-0 right-0 h-1 ${role.color}`} />
                <CardContent className="p-6 pt-10 text-center">
                  <h3 className="font-display font-bold text-2xl text-clay-dark mb-2">{role.name}</h3>
                  <div className="mb-6">
                    <span className="font-display font-bold text-4xl text-clay-dark">{role.price}</span>
                  </div>
                  <ul className="space-y-3 text-left">
                    {role.features.map((feature, i) => (
                      <li key={i} className="flex items-start space-x-3 text-clay-dark/80">
                        <svg className="w-5 h-5 text-ocean flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                        </svg>
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            ))}
          </div>
        </Container>
      </Section>

      {/* CTA */}
      <Section>
        <Container>
          <Card className="bg-gradient-to-r from-ocean via-ocean-light to-tangerine p-8 sm:p-12 rounded-clay-xl text-center">
            <CardContent className="relative z-10">
              <h2 className="font-display font-bold text-3xl sm:text-4xl text-white mb-4">
                Ready to set sail?
              </h2>
              <p className="text-white/90 text-lg mb-8 max-w-2xl mx-auto">
                Join thousands of crewmates on the Grand Line. Register now and start your adventure.
              </p>
              <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                <Link href="/auth/register" className="btn bg-white text-ocean hover:bg-white/90 text-lg px-8 py-4 shadow-lg hover:shadow-xl">
                  {t('auth.register')}
                </Link>
                <Link href="/forum" className="btn border-2 border-white text-white hover:bg-white/10 text-lg px-8 py-4">
                  {t('nav.forum')}
                </Link>
              </div>
            </CardContent>
          </Card>
        </Container>
      </Section>
    </div>
  );
}