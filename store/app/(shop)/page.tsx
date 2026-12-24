import { preload } from 'react-dom';
import { HomeView } from '@/components/views/HomeView';
import { home } from '@/content/pages';
import { heroWidth, sources } from '@/lib/photo';

export default function HomePage() {
  // The page is still built in the browser, so without this the hero would be found late.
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
