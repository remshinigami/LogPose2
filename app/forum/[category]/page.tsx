import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ForumCategoryPageClient } from './ForumCategoryPageClient';

const CATEGORIES = [
  { id: 1, slug: 'gaming', name: 'Gaming', description: 'Discuss games, cheats, and gaming news', icon: '🎮', display_order: 1 },
  { id: 2, slug: 'cheat', name: 'Cheat', description: 'Game hacks, trainers, and cheat tables', icon: '🎯', display_order: 2 },
  { id: 3, slug: 'breach', name: 'Breach', description: 'Data breaches, leaks, and security discussions', icon: '🔓', display_order: 3 },
];

export async function generateStaticParams() {
  return CATEGORIES.map((cat) => ({
    category: cat.slug,
  }));
}

export async function generateMetadata({ params }: { params: Promise<{ category: string }> }): Promise<Metadata> {
  const resolvedParams = await params;
  return {
    title: `Forum - ${resolvedParams.category}`,
  };
}

export default async function ForumCategoryPage({ params }: { params: Promise<{ category: string }> }) {
  const resolvedParams = await params;
  const category = CATEGORIES.find(c => c.slug === resolvedParams.category);

  if (!category) {
    notFound();
  }

  return <ForumCategoryPageClient category={category} />;
}