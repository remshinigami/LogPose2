'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Container, Section, Card, CardContent } from '@/components/layout/Container';
import { useApp } from '@/app/providers';
import { getTranslation, formatDate, Locale } from '@/lib/i18n';
import { formatFileSize } from '@/lib/utils';

interface ForumThread {
  id: number;
  category_id: number;
  title: string;
  content: string;
  author_id: number;
  author_name: string;
  author_color: string;
  author_role: string;
  is_pinned: number;
  is_locked: number;
  view_count: number;
  reply_count: number;
  last_reply_at: number | null;
  last_reply_by: number | null;
  created_at: number;
  updated_at: number;
}

export default function ForumCategoryPage({ params }: { params: Promise<{ category: string }> }) {
  const { locale, t, user } = useApp();
  const [category, setCategory] = useState<{ slug: string; name: string; description: string | null } | null>(null);
  const [threads, setThreads] = useState<ForumThread[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);

  useEffect(() => {
    loadCategory();
  }, []);

  const loadCategory = async () => {
    const resolvedParams = await params;
    try {
      const res = await fetch('/api/forum/categories');
      const data = await res.json();
      if (data.categories) {
        const cat = data.categories.find((c: any) => c.slug === resolvedParams.category);
        if (cat) setCategory(cat);
      }
      loadThreads();
    } catch (error) {
      console.error('Failed to load category:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadThreads = async () => {
    const resolvedParams = await params;
    try {
      const res = await fetch(`/api/forum/threads?category=${resolvedParams.category}&page=${page}`);
      const data = await res.json();
      if (data.threads) {
        if (page === 1) setThreads(data.threads);
        else setThreads(prev => [...prev, ...data.threads]);
        setHasMore(data.threads.length === 20);
      }
    } catch (error) {
      console.error('Failed to load threads:', error);
    }
  };

  const loadMore = () => {
    setPage(prev => prev + 1);
  };

  if (!category) {
    return (
      <Container>
        <Section>
          <Card>
            <CardContent className="p-12 text-center">
              <h2 className="font-display font-bold text-2xl text-clay-dark mb-2">Category not found</h2>
              <Link href="/forum" className="btn-primary mt-4 inline-block">Back to Forum</Link>
            </CardContent>
          </Card>
        </Section>
      </Container>
    );
  }

  const categoryColors: Record<string, string> = {
    gaming: 'bg-ocean/10 text-ocean',
    cheat: 'bg-tangerine/10 text-tangerine',
    breach: 'bg-danger/10 text-danger',
  };

  return (
    <div className="min-h-screen">
      <Section>
        <Container>
          {/* Category Header */}
          <div className="mb-8">
            <Link href="/forum" className="inline-flex items-center text-clay-dark/70 hover:text-ocean transition-colors mb-4">
              <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
              {t('nav.forum')}
            </Link>
            <div className="flex items-center gap-4 mb-4">
              <div className={`w-14 h-14 rounded-clay-xl flex items-center justify-center ${categoryColors[category.slug] || 'bg-clay-dark text-clay-dark'}`}>
                <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                </svg>
              </div>
              <div>
                <h1 className="font-display font-bold text-3xl sm:text-4xl text-clay-dark">{category.name}</h1>
                <p className="text-clay-dark/70 mt-1">{category.description}</p>
              </div>
            </div>

            {user && (
              <Link href={`/forum/${category.slug}/create`} className="btn-accent">
                {t('forum.newThread')}
              </Link>
            )}
          </div>

          {/* Threads List */}
          {loading ? (
            <div className="space-y-4">
              {[...Array(5)].map((_, i) => (
                <Card key={i} className="animate-pulse">
                  <CardContent className="p-6">
                    <div className="flex items-center space-x-4">
                      <div className="h-10 w-10 bg-clay-dark/50 rounded-full" />
                      <div className="flex-1 space-y-2">
                        <div className="h-6 bg-clay-dark/50 rounded-clay-sm w-3/4" />
                        <div className="h-4 bg-clay-dark/50 rounded-clay-sm w-1/2" />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : threads.length === 0 ? (
            <Card>
              <CardContent className="p-12 text-center">
                <svg className="w-16 h-16 mx-auto text-clay-dark/30 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                </svg>
                <h3 className="font-display font-semibold text-xl text-clay-dark mb-2">{t('forum.noThreads')}</h3>
                {user ? (
                  <Link href={`/forum/${category.slug}/create`} className="btn-accent inline-block mt-4">
                    {t('forum.newThread')}
                  </Link>
                ) : (
                  <p className="text-clay-dark/70 mt-4">Please log in to create a thread.</p>
                )}
              </CardContent>
            </Card>
          ) : (
            <>
              <div className="space-y-4">
                {threads.map((thread) => (
                  <ThreadCard key={thread.id} thread={thread} locale={locale} t={t} />
                ))}
              </div>

              {hasMore && (
                <div className="text-center mt-8">
                  <button
                    onClick={loadMore}
                    disabled={loading}
                    className="btn-secondary"
                  >
                    {loading ? t('common.loading') : 'Load More'}
                  </button>
                </div>
              )}
            </>
          )}
        </Container>
      </Section>
    </div>
  );
}

function ThreadCard({ thread, locale, t }: { thread: ForumThread; locale: Locale; t: (key: string) => string }) {
  const isPinned = thread.is_pinned === 1;
  const isLocked = thread.is_locked === 1;

  return (
    <Card className={isPinned ? 'ring-2 ring-straw/50' : 'clay-card-hover'}>
      <CardContent className="p-6">
        <div className="flex items-start gap-4">
          <div className="flex-shrink-0 w-10 h-10 rounded-full bg-gradient-to-br from-ocean to-tangerine flex items-center justify-center text-white font-medium">
            {thread.author_name.charAt(0).toUpperCase()}
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap mb-2">
              {isPinned && (
                <span className="badge bg-straw/10 text-straw-dark">
                  <svg className="w-3 h-3 mr-1 inline" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 15l-2 5L9 9l11 4-5 2zm0 0l5 5M7.188 2.239l.777 2.897M5.136 7.965l-2.898-.777M13.95 4.05l-2.122 2.122m-5.657 5.656l-2.12 2.122" />
                  </svg>
                  {t('forum.pinned')}
                </span>
              )}
              {isLocked && (
                <span className="badge bg-danger/10 text-danger">
                  <svg className="w-3 h-3 mr-1 inline" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                  </svg>
                  {t('forum.locked')}
                </span>
              )}
            </div>
            <Link href={`/forum/${thread.category_id}/${thread.id}`} className="font-display font-semibold text-lg text-clay-dark hover:text-ocean transition-colors block mb-2">
              {thread.title}
            </Link>
            <div className="flex items-center gap-4 text-sm text-clay-dark/60">
              <span style={{ color: thread.author_color }} className="font-medium">{thread.author_name}</span>
              <span>·</span>
              <span>{formatDate(thread.created_at, locale)}</span>
              <span>·</span>
              <span>{thread.view_count} {t('forum.views')}</span>
              <span>·</span>
              <span>{thread.reply_count} {t('forum.replies')}</span>
              {thread.last_reply_at && (
                <>
                  <span>·</span>
                  <span>{t('forum.lastReply')}: {formatDate(thread.last_reply_at, locale)}</span>
                </>
              )}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}