import { ProductView } from '@/components/views/ProductView';
import { catalogue } from '@/content/catalogue';

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return catalogue.products.map((p) => ({ slug: p.slug }));
}

export default async function ProductPage({ params }: Props) {
  return <ProductView slug={(await params).slug} />;
}
