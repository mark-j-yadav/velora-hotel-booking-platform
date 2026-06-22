import { prisma } from '@/lib/prisma';
import { session } from '@/lib/auth';
import HomeClient from '@/components/HomeClient';

export const dynamic = 'force-dynamic';

export default async function Home() {
  const current = await session();
  const hotels = await prisma.hotel.findMany({ where: { published: true }, include: { rooms: { where: { active: true }, take: 1 }, reviews: { where: { approved: true }, select: { rating: true } }, favorites: current ? { where: { userId: current.userId } } : false }, orderBy: { createdAt: 'asc' } });
  return <HomeClient signedIn={!!current} hotels={hotels.map(h => ({ id: h.id, slug: h.slug, name: h.name, city: h.city, country: h.country, description: h.description, price: Number(h.rooms[0]?.pricePerNight || 0), rating: h.reviews.length ? h.reviews.reduce((a, r) => a + r.rating, 0) / h.reviews.length : 4.9, favorite: Array.isArray(h.favorites) && h.favorites.length > 0 }))}/>;
}
