import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();
try {
  const [users, hotels, rooms, favorites, bookings] = await Promise.all([
    prisma.user.count(), prisma.hotel.count(), prisma.room.count(), prisma.favorite.count(), prisma.booking.count(),
  ]);
  console.log(JSON.stringify({ connected: true, users, hotels, rooms, favorites, bookings }));
  const recent = await prisma.booking.findMany({ take: 5, orderBy: { createdAt: 'desc' }, include: { user: { select: { email: true } }, hotel: { select: { name: true } } } });
  console.log(JSON.stringify(recent.map(b => ({ reference: b.reference, email: b.user.email, hotel: b.hotel.name, status: b.status }))));
} finally {
  await prisma.$disconnect();
}
