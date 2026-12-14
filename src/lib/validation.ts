import { z } from 'zod';

const phone = z
  .string()
  .trim()
  .min(10, 'Enter a valid phone number')
  .max(20)
  .regex(/^[+\d][\d\s-]{8,}$/, 'Enter a valid phone number');

export const checkoutCustomerSchema = z.object({
  name: z.string().trim().min(2, 'Enter your full name').max(120),
  email: z.string().trim().email('Enter a valid email').max(160),
  phone,
  address: z.string().trim().min(8, 'Enter your full address').max(400),
  city: z.string().trim().min(2, 'Enter your city').max(80),
  postalCode: z.string().trim().max(12).optional().or(z.literal('')),
  notes: z.string().trim().max(500).optional().or(z.literal('')),
  paymentMethod: z.enum(['cod', 'bank_transfer']),
});

export const orderSchema = z.object({
  customer: checkoutCustomerSchema,
  items: z
    .array(
      z.object({
        variant_id: z.string().uuid(),
        quantity: z.number().int().min(1).max(50),
      }),
    )
    .min(1, 'Your bag is empty')
    .max(50),
});

export const contactSchema = z.object({
  name: z.string().trim().min(2, 'Enter your name').max(120),
  email: z.string().trim().email('Enter a valid email').max(160),
  phone: z.string().trim().max(20).optional().or(z.literal('')),
  subject: z.string().trim().max(160).optional().or(z.literal('')),
  message: z.string().trim().min(10, 'Tell us a little more (10+ characters)').max(3000),
  website: z.string().max(0).optional(), // honeypot: real people leave it empty
});

export const newsletterSchema = z.object({
  email: z.string().trim().email('Enter a valid email').max(160),
});

export const trackSchema = z.object({
  orderNumber: z.string().trim().min(3).max(30),
  phone: z.string().trim().min(6).max(20),
});

export type CheckoutCustomer = z.infer<typeof checkoutCustomerSchema>;

export function firstError(error: z.ZodError): string {
  return error.issues[0]?.message ?? 'Please check the form';
}

export function fieldErrors(error: z.ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = issue.path[issue.path.length - 1];
    if (typeof key === 'string' && !out[key]) out[key] = issue.message;
  }
  return out;
}
