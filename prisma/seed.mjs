import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();
const passwordHash = await bcrypt.hash('VeloraDemo_2026!', 12);

async function main() {
  const admin = await prisma.user.upsert({ where: { email: 'admin@velora.local' }, update: {}, create: { name: 'Velora Admin', email: 'admin@velora.local', passwordHash, role: 'ADMIN', emailVerifiedAt: new Date() } });
  const owner = await prisma.user.upsert({ where: { email: 'owner@velora.local' }, update: {}, create: { name: 'Aditi Kapoor', email: 'owner@velora.local', passwordHash, role: 'HOTEL_OWNER', emailVerifiedAt: new Date() } });
  const guest = await prisma.user.upsert({ where: { email: 'guest@velora.local' }, update: {}, create: { name: 'Aarav Mehta', email: 'guest@velora.local', passwordHash, emailVerifiedAt: new Date() } });
  const stays = [
    { slug: 'elysian-cove', name: 'Elysian Cove', city: 'Santorini', country: 'Greece', address: 'Oia Caldera', lat: 36.4618, lng: 25.3753, price: 42500, room: 'Infinity Cave Suite' },
    { slug: 'amanera-reserve', name: 'Amanera Reserve', city: 'Udaipur', country: 'India', address: 'Lake Pichola Road', lat: 24.5764, lng: 73.6835, price: 28900, room: 'Heritage Lake Suite' },
    { slug: 'maison-des-dunes', name: 'Maison des Dunes', city: 'Comporta', country: 'Portugal', address: 'Praia do Pego', lat: 38.3807, lng: -8.7864, price: 36200, room: 'Dune Pool Villa' },
    { slug: 'the-glass-house', name: 'The Glass House', city: 'Kyoto', country: 'Japan', address: 'Higashiyama Ward', lat: 35.0116, lng: 135.7681, price: 31700, room: 'Garden Glass Pavilion' },
  ];
  for (const stay of stays) {
    const hotel = await prisma.hotel.upsert({ where: { slug: stay.slug }, update: { published: true }, create: { ownerId: owner.id, name: stay.name, slug: stay.slug, description: 'A character-rich Velora stay selected for exceptional design, warm service, and a memorable sense of place.', address: stay.address, city: stay.city, country: stay.country, latitude: stay.lat, longitude: stay.lng, starRating: 5, published: true, amenities: ['Pool', 'Spa', 'Breakfast', 'Airport transfer', 'Concierge'], images: [] } });
    const room = await prisma.room.findFirst({ where: { hotelId: hotel.id, name: stay.room } });
    if (!room) await prisma.room.create({ data: { hotelId: hotel.id, name: stay.room, description: 'Private premium accommodation with curated amenities and dedicated concierge service.', capacity: 2, totalUnits: 6, pricePerNight: stay.price, serviceFee: 2500, amenities: ['King bed', 'Breakfast', 'Wi-Fi', 'Private terrace'], images: [], active: true } });
  }
  const favorite = await prisma.hotel.findUnique({ where: { slug: 'elysian-cove' } });
  if (favorite) await prisma.favorite.upsert({ where: { userId_hotelId: { userId: guest.id, hotelId: favorite.id } }, update: {}, create: { userId: guest.id, hotelId: favorite.id } });
  console.log(`Seeded ${admin.email}, ${owner.email}, ${guest.email}, and ${stays.length} hotels.`);
}

main().finally(() => prisma.$disconnect());
