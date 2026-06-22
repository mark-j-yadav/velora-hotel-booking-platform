import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { session } from '@/lib/auth';

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const current = await session();
  if (!current) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const { id } = await params;
  const { status } = await req.json();
  const booking = await prisma.booking.findUnique({ where: { id } });
  if (!booking) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  const adminAction = ['APPROVED', 'DISMISSED', 'CANCELLED'].includes(status) && current.role === 'ADMIN';
  const userCancel = status === 'CANCELLED' && booking.userId === current.userId && ['PENDING', 'APPROVED'].includes(booking.status);
  if (!adminAction && !userCancel) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  const updated = await prisma.booking.update({ where: { id }, data: { status } });
  if (current.role === 'ADMIN') await prisma.adminAction.create({ data: { actorId: current.userId, action: `BOOKING_${status}`, entityType: 'Booking', entityId: id } });
  return NextResponse.json(updated);
}
