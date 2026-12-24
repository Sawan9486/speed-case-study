import type { Metadata } from 'next';
import { ProductView } from '@/components/views/ProductView';
import { catalogue, getProduct } from '@/content/catalogue';

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return catalogue.products.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const product = getProduct((await params).slug);
  return { title: product?.name, description: product?.short };
}

export default async function ProductPage({ params }: Props) {
  return <ProductView slug={(await params).slug} />;
}
