import { redirect } from 'next/navigation';
import { session } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import DashboardClient from '@/components/DashboardClient';

export const dynamic = 'force-dynamic';
export default async function Dashboard(){const current=await session();if(!current)redirect('/login');const [user,bookings,favorites]=await Promise.all([prisma.user.findUnique({where:{id:current.userId},include:{locations:true}}),prisma.booking.findMany({where:{userId:current.userId},include:{hotel:true,room:true},orderBy:{createdAt:'desc'}}),prisma.favorite.findMany({where:{userId:current.userId},include:{hotel:{include:{rooms:{take:1}}}},orderBy:{createdAt:'desc'}})]);if(!user)redirect('/login');return <DashboardClient user={{name:user.name,email:user.email||'',role:user.role,city:user.locations[0]?.city||'',country:user.locations[0]?.country||''}} bookings={bookings.map(b=>({id:b.id,reference:b.reference,hotel:b.hotel.name,slug:b.hotel.slug,room:b.room.name,checkIn:b.checkIn.toISOString(),checkOut:b.checkOut.toISOString(),status:b.status,total:Number(b.total)}))} favorites={favorites.map(f=>({id:f.hotel.id,name:f.hotel.name,slug:f.hotel.slug,city:f.hotel.city,country:f.hotel.country,price:Number(f.hotel.rooms[0]?.pricePerNight||0)}))}/>}
