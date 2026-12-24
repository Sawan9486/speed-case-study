import type { Metadata } from 'next';
import { Shell } from '@/components/Shell';
import { MissingView } from '@/components/views/MissingView';

export const metadata: Metadata = { title: 'Page not found' };

export default function NotFoundPage() {
  return (
    <Shell>
      <MissingView />
    </Shell>
  );
}
