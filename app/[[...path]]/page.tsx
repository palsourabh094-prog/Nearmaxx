import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Application } from '@/components/application';
import { categories } from '@/lib/catalog';

const sections: Record<string, string[]> = {
  customer: [
    'dashboard',
    'bookings',
    'saved',
    'messages',
    'profile',
    'notifications',
  ],
  professional: [
    'dashboard',
    'bookings',
    'services',
    'availability',
    'earnings',
    'analytics',
    'messages',
    'profile',
    'onboarding',
    'notifications',
    'growth',
  ],
  admin: [
    'dashboard',
    'providers',
    'customers',
    'bookings',
    'verification',
    'disputes',
    'analytics',
    'settings',
  ],
};
const standalone = [
  'explore',
  'compare',
  'how-it-works',
  'become-a-professional',
  'login',
  'register',
];
type PageInput = {
  params: Promise<{ path?: string[] }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};
export async function generateMetadata({
  params,
}: PageInput): Promise<Metadata> {
  const [page, section] = (await params).path ?? [];
  if (!page) return {};
  const title = (section ?? page)
    .split('-')
    .map((word) => word[0]?.toUpperCase() + word.slice(1))
    .join(' ');
  return {
    title: ['professional', 'customer', 'admin'].includes(page)
      ? `${page[0].toUpperCase() + page.slice(1)} · ${title}`
      : title,
  };
}
export default async function Page({ params, searchParams }: PageInput) {
  const path = (await params).path ?? [];
  const [page, section] = path;
  const valid =
    !page ||
    (standalone.includes(page) && path.length === 1) ||
    (page === 'categories' &&
      (!section || categories.some((cat) => cat.id === section)) &&
      path.length <= 2) ||
    (['professionals', 'booking'].includes(page) && path.length === 2) ||
    (Object.hasOwn(sections, page) &&
      (!section || sections[page].includes(section)) &&
      (path.length <= 2 || (section === 'bookings' && path.length === 3)));
  if (!valid) notFound();
  const query = Object.fromEntries(
    Object.entries(await searchParams).map(([key, value]) => [
      key,
      typeof value === 'string' ? value : (value?.[0] ?? ''),
    ]),
  );
  return <Application path={path} query={query} />;
}
