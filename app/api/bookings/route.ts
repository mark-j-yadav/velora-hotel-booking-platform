import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { session } from '@/lib/auth';
import { bookingSchema } from '@/lib/validators';

export async function GET() {
  const current = await session();
  if (!current) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  return NextResponse.json(await prisma.booking.findMany({ where: { userId: current.userId }, include: { hotel: true, room: true }, orderBy: { createdAt: 'desc' } }));
}

export async function POST(req: Request) {
  const current = await session();
  if (!current) return NextResponse.json({ error: 'Please sign in first' }, { status: 401 });
  const parsed = bookingSchema.safeParse(await req.json());
  if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message || 'Check your booking details' }, { status: 400 });
  const input = parsed.data;
  if (input.checkIn < new Date(new Date().toDateString())) return NextResponse.json({ error: 'Check-in must be in the future' }, { status: 400 });
  const room = await prisma.room.findUnique({ where: { id: input.roomId } });
  if (!room || room.hotelId !== input.hotelId) return NextResponse.json({ error: 'Room not found' }, { status: 404 });
  const overlap = await prisma.booking.count({ where: { roomId: input.roomId, status: { in: ['PENDING', 'APPROVED'] }, checkIn: { lt: input.checkOut }, checkOut: { gt: input.checkIn } } });
  if (overlap >= room.totalUnits) return NextResponse.json({ error: 'No rooms are available for these dates' }, { status: 409 });
  const nights = Math.ceil((input.checkOut.getTime() - input.checkIn.getTime()) / 86400000);
  const subtotal = Number(room.pricePerNight) * nights;
  const booking = await prisma.booking.create({ data: { ...input, userId: current.userId, reference: `VL-${Date.now().toString(36).toUpperCase()}`, subtotal, taxes: subtotal * .18, total: subtotal * 1.18 } });
  return NextResponse.json(booking, { status: 201 });
}
