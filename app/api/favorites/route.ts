import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { session } from '@/lib/auth';

export async function POST(req: Request) {
  const current = await session();
  if (!current) return NextResponse.json({ error: 'Please sign in' }, { status: 401 });
  const { hotelId } = await req.json();
  if (!hotelId) return NextResponse.json({ error: 'Hotel is required' }, { status: 400 });
  await prisma.favorite.upsert({ where: { userId_hotelId: { userId: current.userId, hotelId } }, update: {}, create: { userId: current.userId, hotelId } });
  await prisma.dislike.deleteMany({ where: { userId: current.userId, hotelId } });
  return NextResponse.json({ favorite: true });
}

export async function DELETE(req: Request) {
  const current = await session();
  if (!current) return NextResponse.json({ error: 'Please sign in' }, { status: 401 });
  const { hotelId } = await req.json();
  await prisma.favorite.deleteMany({ where: { userId: current.userId, hotelId } });
  return NextResponse.json({ favorite: false });
}
