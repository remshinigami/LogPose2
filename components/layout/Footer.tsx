'use client';

import React from 'react';
import Link from 'next/link';
import { getTranslation, Locale } from '@/lib/i18n';

interface FooterProps {
  locale: Locale;
}

export function Footer({ locale }: FooterProps) {
  const t = (key: string) => getTranslation(locale, key);

  return (
    <footer className="bg-clay border-t border-clay-dark shadow-clay-deep mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="space-y-4">
            <Link href="/" className="flex items-center space-x-2" aria-label="LogPose Home">
              <div className="w-10 h-10 rounded-clay-lg bg-gradient-to-br from-ocean to-tangerine flex items-center justify-center shadow-clay-deep">
                <span className="text-white font-display font-bold text-xl">LP</span>
              </div>
              <span className="font-display font-bold text-xl text-clay-dark">LogPose</span>
            </Link>
            <p className="text-clay-dark text-sm">
              A One Piece themed community platform for sharing and discussing content.
            </p>
          </div>

          {/* Navigation */}
          <nav className="space-y-3">
            <h3 className="font-display font-semibold text-clay-dark">{t('nav.home')}</h3>
            <ul className="space-y-2">
              <li><Link href="/index" className="text-clay-dark hover:text-ocean transition-colors">{t('nav.index')}</Link></li>
              <li><Link href="/forum" className="text-clay-dark hover:text-ocean transition-colors">{t('nav.forum')}</Link></li>
              <li><Link href="/upgrade" className="text-clay-dark hover:text-ocean transition-colors">{t('nav.upgrade')}</Link></li>
            </ul>
          </nav>

          {/* Community */}
          <nav className="space-y-3">
            <h3 className="font-display font-semibold text-clay-dark">Community</h3>
            <ul className="space-y-2">
              <li><a href="https://t.me/LogPoseShop" target="_blank" rel="noopener noreferrer" className="text-clay-dark hover:text-ocean transition-colors">Telegram Shop</a></li>
              <li><a href="#" className="text-clay-dark hover:text-ocean transition-colors">Discord</a></li>
              <li><a href="#" className="text-clay-dark hover:text-ocean transition-colors">Guidelines</a></li>
            </ul>
          </nav>

          {/* Legal */}
          <nav className="space-y-3">
            <h3 className="font-display font-semibold text-clay-dark">Legal</h3>
            <ul className="space-y-2">
              <li><a href="#" className="text-clay-dark hover:text-ocean transition-colors">Privacy Policy</a></li>
              <li><a href="#" className="text-clay-dark hover:text-ocean transition-colors">Terms of Service</a></li>
              <li><a href="#" className="text-clay-dark hover:text-ocean transition-colors">DMCA</a></li>
            </ul>
          </nav>
        </div>

        <div className="mt-8 pt-8 border-t border-clay-dark flex flex-col md:flex-row justify-between items-center space-y-4 md:space-y-0">
          <p className="text-clay-dark text-sm">
            © {new Date().getFullYear()} LogPose. All rights reserved.
          </p>
          <div className="flex items-center space-x-4">
            <span className="text-clay-dark text-sm">{t('common.language')}: </span>
            <select
              defaultValue={locale}
              onChange={(e) => window.location.href = `/?lang=${e.target.value}`}
              className="bg-clay-dark border border-clay-dark rounded-clay-sm px-3 py-1 text-clay-dark text-sm focus:outline-none focus:ring-2 focus:ring-ocean"
            >
              <option value="en">English</option>
              <option value="it">Italiano</option>
              <option value="de">Deutsch</option>
            </select>
          </div>
        </div>
      </div>
    </footer>
  );
}