import { notFound } from 'next/navigation';
import { CreateThreadPageClient } from '../CreateThreadPageClient';

const CATEGORIES = [
  { slug: 'gaming', name: 'Gaming' },
  { slug: 'cheat', name: 'Cheat' },
  { slug: 'breach', name: 'Breach' },
];

export async function generateStaticParams() {
  return CATEGORIES.map((cat) => ({
    category: cat.slug,
  }));
}

export default async function CreateThreadPage({ params }: { params: Promise<{ category: string }> }) {
  const resolvedParams = await params;
  const category = CATEGORIES.find(c => c.slug === resolvedParams.category);

  if (!category) {
    notFound();
  }

  return <CreateThreadPageClient category={category} />;
}