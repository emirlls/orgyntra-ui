import { z } from 'zod';

/** Messages are translation keys; the forms translate them. The API checks the same rules again. */
export const required = z.string().trim().min(1, 'validation.required');
export const email = z.string().trim().pipe(z.email('validation.email'));
const password = z.string().max(128).refine((value) => value.length >= 10 && /[a-z]/.test(value) && /\d/.test(value), 'validation.password');

export const personSchema = z.object({ name: required.max(64), surname: required.max(64), password });
export const passwordSchema = z.object({ password });
export const companySchema = personSchema.extend({ companyName: z.string().trim().min(2, 'validation.companyName').max(64) });
export const loginSchema = z.object({ email, password: z.string().min(1, 'validation.required') });
