import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { session } from '@/lib/auth';
import { z } from 'zod';

const profileSchema = z.object({ name: z.string().min(2).max(80), city: z.string().min(2).max(80), country: z.string().min(2).max(80) });
export async function PATCH(req: Request) {
  const current = await session();
  if (!current) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const parsed = profileSchema.safeParse(await req.json());
  if (!parsed.success) return NextResponse.json({ error: 'Invalid profile' }, { status: 400 });
  const { name, city, country } = parsed.data;
  await prisma.$transaction([
    prisma.user.update({ where: { id: current.userId }, data: { name } }),
    prisma.userLocation.upsert({ where: { id: (await prisma.userLocation.findFirst({ where: { userId: current.userId, isPrimary: true } }))?.id || 'new' }, update: { city, country }, create: { userId: current.userId, label: 'Home', city, country, isPrimary: true } }),
  ]);
  return NextResponse.json({ ok: true });
}
