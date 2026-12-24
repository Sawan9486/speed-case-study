import { catalogue } from '@/content/catalogue';

// Written to out/data/catalogue.json at build. The whole shop is in here, and every page fetches it.
export const dynamic = 'force-static';

export function GET() {
  return Response.json(catalogue);
}
