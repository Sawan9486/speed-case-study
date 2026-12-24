import type { Metadata } from 'next';
import { AboutView } from '@/components/views/AboutView';
import { about } from '@/content/pages';

export const metadata: Metadata = {
  title: about.heading,
  description: 'How Kath Rowe and Henrik Lind came to share a mill in Ancoats, Manchester.',
};

export default function AboutPage() {
  return <AboutView />;
}
