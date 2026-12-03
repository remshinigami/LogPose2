'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Container, Section, Card, CardContent } from '@/components/layout/Container';
import { useApp } from '@/app/providers';
import { getTranslation, formatDate, Locale } from '@/lib/i18n';

interface ForumCategory {
  id: number;
  slug: string;
  name: string;
  description: string | null;
  icon: string | null;
  display_order: number;
}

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

export default function ForumPage() {
  const { locale, t, user } = useApp();
  const [categories, setCategories] = useState<ForumCategory[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    try {
      const res = await fetch('/api/forum/categories');
      const data = await res.json();
      if (data.categories) setCategories(data.categories);
    } catch (error) {
      console.error('Failed to fetch categories:', error);
    } finally {
      setLoading(false);
    }
  };

  const categoryIcons: Record<string, React.ReactNode> = {
    gaming: (
      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
      </svg>
    ),
    cheat: (
      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
      </svg>
    ),
    breach: (
      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
      </svg>
    ),
  };

  return (
    <div className="min-h-screen">
      <Section>
        <Container>
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
            <div>
              <h1 className="font-display font-bold text-3xl sm:text-4xl text-clay-dark">
                {t('forum.title')}
              </h1>
              <p className="text-clay-dark/70 mt-1">{t('forum.categories')}</p>
            </div>

            {user && (
              <Link href="/forum/create" className="btn-accent whitespace-nowrap">
                {t('forum.newThread')}
              </Link>
            )}
          </div>

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[...Array(3)].map((_, i) => (
                <Card key={i} className="animate-pulse">
                  <CardContent className="p-6">
                    <div className="h-12 w-12 bg-clay-dark/50 rounded-clay-lg mx-auto mb-4" />
                    <div className="h-6 bg-clay-dark/50 rounded-clay-sm w-1/2 mx-auto mb-2" />
                    <div className="h-4 bg-clay-dark/50 rounded-clay-sm w-3/4 mx-auto" />
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {categories.map((category) => (
                <Link
                  key={category.id}
                  href={`/forum/${category.slug}`}
                  className="clay-card-hover group"
                >
                  <CardContent className="p-6">
                    <div className="text-center">
                      <div className={`inline-flex items-center justify-center w-16 h-16 rounded-clay-xl mb-4 transition-transform duration-300 group-hover:scale-110 ${
                        category.slug === 'gaming' ? 'bg-ocean/10 text-ocean' :
                        category.slug === 'cheat' ? 'bg-tangerine/10 text-tangerine' :
                        'bg-danger/10 text-danger'
                      }`}>
                        {categoryIcons[category.slug] || (
                          <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                          </svg>
                        )}
                      </div>
                      <h3 className="font-display font-semibold text-xl text-clay-dark mb-2">{category.name}</h3>
                      <p className="text-clay-dark/70 text-sm mb-4">{category.description}</p>
                      <div className="flex items-center justify-center space-x-4 text-sm text-clay-dark/60">
                        <span>{t('forum.threads')}: 0</span>
                        <span>{t('forum.posts')}: 0</span>
                      </div>
                    </div>
                  </CardContent>
                </Link>
              ))}
            </div>
          )}
        </Container>
      </Section>
    </div>
  );
}