'use server';

import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { actionError, requireAdmin, type ActionResult } from '@/lib/admin';

const updateSchema = z.object({
  id: z.string().uuid(),
  status: z.enum(['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled']),
  payment_status: z.enum(['unpaid', 'paid', 'refunded']),
  admin_note: z.string().max(2000).optional(),
});

export async function updateOrder(input: z.infer<typeof updateSchema>): Promise<ActionResult> {
  try {
    const { supabase } = await requireAdmin();
    const data = updateSchema.parse(input);
    const { error } = await supabase
      .from('orders')
      .update({ status: data.status, payment_status: data.payment_status, admin_note: data.admin_note || null })
      .eq('id', data.id);
    if (error) throw error;
    revalidatePath('/admin', 'layout');
    revalidatePath('/', 'layout'); // stock may change when an order is cancelled
    return { ok: true, message: 'Order updated' };
  } catch (e) {
    return actionError(e);
  }
}

export async function deleteOrder(id: string): Promise<ActionResult> {
  try {
    const { supabase } = await requireAdmin();
    const { error } = await supabase.from('orders').delete().eq('id', z.string().uuid().parse(id));
    if (error) throw error;
    revalidatePath('/admin', 'layout');
    return { ok: true };
  } catch (e) {
    return actionError(e);
  }
}
