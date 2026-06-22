import {z} from 'zod';
export const loginSchema=z.object({email:z.string().email(),password:z.string().min(8).max(72)});
export const registerSchema=loginSchema.extend({name:z.string().min(2).max(80)});
export const bookingSchema=z.object({hotelId:z.string().min(1),roomId:z.string().min(1),checkIn:z.coerce.date(),checkOut:z.coerce.date(),guests:z.number().int().min(1).max(20),specialRequests:z.string().max(1000).optional()}).refine(x=>x.checkOut>x.checkIn,{message:'Check-out must be after check-in'});
