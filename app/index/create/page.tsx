import { notFound } from 'next/navigation';
import { CreateIndexPageClient } from '../CreateIndexPageClient';

export async function generateStaticParams() {
  return [{ letter: 'all' }];
}

export default function CreateIndexPage() {
  return <CreateIndexPageClient />;
}