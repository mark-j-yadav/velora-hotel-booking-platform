import { auth } from '@/auth';

export async function session() {
  const current = await auth();
  if (!current?.user?.id) return null;
  return { userId: current.user.id, role: current.user.role || 'USER', user: current.user };
}

export async function requireRole(roles: string[]) {
  const current = await session();
  if (!current || !roles.includes(current.role)) throw new Error('UNAUTHORIZED');
  return current;
}
