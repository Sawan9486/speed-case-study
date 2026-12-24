import { preload } from 'react-dom';
import { HomeView } from '@/components/views/HomeView';
import { home } from '@/content/pages';
import { heroWidth, sources } from '@/lib/photo';

export default function HomePage() {
  // In the head, so the hero starts to load before the browser has read that far.
  const { avif, src, sizes } = sources(home.heroImage, heroWidth);
  preload(src, {
    as: 'image',
    type: 'image/avif',
    imageSrcSet: avif,
    imageSizes: sizes,
    fetchPriority: 'high',
  });
  return <HomeView />;
}
