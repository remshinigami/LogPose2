'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Container, Section, Card, CardContent } from '@/components/layout/Container';
import { useApp } from '@/app/providers';
import { getTranslation, formatDate, Locale } from '@/lib/i18n';
import { ALPHABET, formatFileSize } from '@/lib/utils';

interface IndexEntry {
  id: number;
  letter: string;
  title: string;
  description: string | null;
  magnet_link: string;
  file_name: string;
  file_size: number;
  uploader_id: number;
  uploader_name: string;
  category: string;
  tags: string | null;
  downloads: number;
  created_at: number;
}

export default function IndexPage() {
  const { locale, t, user } = useApp();
  const [entries, setEntries] = useState<IndexEntry[]>([]);
  const [selectedLetter, setSelectedLetter] = useState<string>('ALL');
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    fetchEntries();
  }, [selectedLetter]);

  const fetchEntries = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (selectedLetter !== 'ALL') params.set('letter', selectedLetter);
      if (searchQuery) params.set('search', searchQuery);

      const res = await fetch(`/api/index?${params.toString()}`);
      const data = await res.json();
      if (data.entries) {
        setEntries(data.entries);
      }
    } catch (error) {
      console.error('Failed to fetch entries:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    fetchEntries();
  };

  const copyMagnet = async (magnet: string) => {
    await navigator.clipboard.writeText(magnet);
    alert(t('index.copied'));
  };

  const filteredEntries = entries.filter(entry => {
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      return entry.title.toLowerCase().includes(query) ||
             entry.file_name.toLowerCase().includes(query) ||
             entry.uploader_name.toLowerCase().includes(query);
    }
    return true;
  });

  const groupedEntries = filteredEntries.reduce((acc, entry) => {
    const letter = entry.letter;
    if (!acc[letter]) acc[letter] = [];
    acc[letter].push(entry);
    return acc;
  }, {} as Record<string, IndexEntry[]>);

  const lettersWithEntries = selectedLetter === 'ALL'
    ? ALPHABET.filter(l => groupedEntries[l]?.length)
    : [selectedLetter].filter(l => groupedEntries[l]?.length);

  return (
    <div className="min-h-screen">
      <Section>
        <Container>
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
            <div>
              <h1 className="font-display font-bold text-3xl sm:text-4xl text-clay-dark">
                {t('index.title')}
              </h1>
              <p className="text-clay-dark/70 mt-1">{t('index.subtitle')}</p>
            </div>

            {user && canUploadToIndex(user.role) && (
              <Link href="/index/create" className="btn-accent whitespace-nowrap">
                {t('index.upload')}
              </Link>
            )}
          </div>

          {/* Search */}
          <form onSubmit={handleSearch} className="mb-8">
            <div className="relative max-w-md">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t('index.search')}
                className="input pl-10 pr-4"
              />
              <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-clay-dark/50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>
          </form>

          {/* Alphabet Filter */}
          <div className="flex flex-wrap gap-2 mb-8" role="tablist" aria-label="Alphabet filter">
            <button
              onClick={() => setSelectedLetter('ALL')}
              className={`px-3 py-2 rounded-clay-md font-medium transition-all duration-200 ${
                selectedLetter === 'ALL'
                  ? 'bg-gradient-to-r from-ocean to-tangerine text-white shadow-clay'
                  : 'bg-clay-dark text-clay-dark hover:bg-clay hover:text-ocean'
              }`}
              role="tab"
              aria-selected={selectedLetter === 'ALL'}
            >
              ALL
            </button>
            {ALPHABET.map((letter) => (
              <button
                key={letter}
                onClick={() => setSelectedLetter(letter)}
                disabled={!groupedEntries[letter]?.length && selectedLetter !== letter}
                className={`px-3 py-2 rounded-clay-md font-medium transition-all duration-200 ${
                  selectedLetter === letter
                    ? 'bg-gradient-to-r from-ocean to-tangerine text-white shadow-clay'
                    : groupedEntries[letter]?.length
                      ? 'bg-clay-dark text-clay-dark hover:bg-clay hover:text-ocean'
                      : 'bg-clay-dark/50 text-clay-dark/30 cursor-not-allowed'
                }`}
                role="tab"
                aria-selected={selectedLetter === letter}
              >
                {letter}
              </button>
            ))}
          </div>

          {/* Entries */}
          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[...Array(6)].map((_, i) => (
                <Card key={i} className="animate-pulse">
                  <CardContent className="p-6">
                    <div className="h-6 bg-clay-dark/50 rounded-clay-sm w-3/4 mb-4" />
                    <div className="h-4 bg-clay-dark/50 rounded-clay-sm w-1/2 mb-2" />
                    <div className="h-4 bg-clay-dark/50 rounded-clay-sm w-1/3" />
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : filteredEntries.length === 0 ? (
            <Card>
              <CardContent className="p-12 text-center">
                <svg className="w-16 h-16 mx-auto text-clay-dark/30 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
                <h3 className="font-display font-semibold text-xl text-clay-dark mb-2">
                  {selectedLetter !== 'ALL' ? `${t('index.noEntries')} "${selectedLetter}"` : t('index.noEntries')}
                </h3>
                <p className="text-clay-dark/70">
                  {user && canUploadToIndex(user.role) ? (
                    <>
                      <Link href="/index/create" className="text-ocean hover:underline">{t('index.upload')}</Link>
                      {' '} {t('common.or')} {' '}
                      'Be the first to add content!'
                    </>
                  ) : (
                    'Be the first to add content!'
                  )}
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-6">
              {lettersWithEntries.map((letter) => (
                <div key={letter} className="animate-fade-in">
                  <h2 className="font-display font-semibold text-xl text-clay-dark mb-4 pb-2 border-b border-clay-dark flex items-center">
                    <span className="w-10 h-10 rounded-clay-lg bg-gradient-to-br from-ocean/10 to-tangerine/10 flex items-center justify-center text-ocean font-bold mr-3">
                      {letter}
                    </span>
                    {letter}
                  </h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {groupedEntries[letter]?.map((entry) => (
                      <IndexEntryCard key={entry.id} entry={entry} locale={locale} t={t} onCopyMagnet={copyMagnet} />
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </Container>
      </Section>
    </div>
  );
}

function IndexEntryCard({ entry, locale, t, onCopyMagnet }: { entry: IndexEntry; locale: Locale; t: (key: string) => string; onCopyMagnet: (magnet: string) => void }) {
  return (
    <Card className="clay-card-hover overflow-hidden">
      <CardContent className="p-6">
        <div className="flex items-start justify-between gap-4 mb-3">
          <h3 className="font-display font-semibold text-lg text-clay-dark flex-1 min-w-0">
            {entry.title}
          </h3>
          <span className="badge-primary whitespace-nowrap">{entry.letter}</span>
        </div>

        {entry.description && (
          <p className="text-clay-dark/70 text-sm mb-3 line-clamp-2">{entry.description}</p>
        )}

        <div className="space-y-2 text-sm text-clay-dark/70 mb-4">
          <div className="flex items-center space-x-2">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
            </svg>
            <span>{formatFileSize(entry.file_size)}</span>
          </div>
          <div className="flex items-center space-x-2">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <span>{formatDate(entry.created_at, locale)}</span>
          </div>
          <div className="flex items-center space-x-2">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
            </svg>
            <span>{entry.uploader_name}</span>
          </div>
          <div className="flex items-center space-x-2">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
            </svg>
            <span>{entry.downloads} {t('index.downloads')}</span>
          </div>
        </div>

        {entry.tags && (
          <div className="flex flex-wrap gap-1 mb-4">
            {entry.tags.split(',').map((tag) => (
              <span key={tag.trim()} className="badge-accent">{tag.trim()}</span>
            ))}
          </div>
        )}

        <div className="flex items-center gap-2 pt-3 border-t border-clay-dark">
          <button
            onClick={() => onCopyMagnet(entry.magnet_link)}
            className="btn-secondary flex-1 text-sm py-2"
          >
            {t('index.copyMagnet')}
          </button>
          <a
            href={entry.magnet_link}
            className="btn-accent flex-1 text-sm py-2 text-center"
            target="_blank"
            rel="noopener noreferrer"
          >
            {t('index.magnetLink')}
          </a>
        </div>
      </CardContent>
    </Card>
  );
}

function canUploadToIndex(role: string): boolean {
  return role === 'admin' || role === 'dasher';
}