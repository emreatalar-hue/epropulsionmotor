// Güncel fiyat ve stok JSON'u (ör. başka bir sitenin kullanması için): /api/fiyatlar
import { getPrices } from '@/lib/prices';

export const revalidate = 1800;

export async function GET() {
  const data = await getPrices();
  return Response.json(data, { headers: { 'Cache-Control': 'public, s-maxage=1800, stale-while-revalidate=600' } });
}
