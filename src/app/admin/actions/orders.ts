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
    if (error) {
      if (error.message.includes('OUT_OF_STOCK')) return { ok: false, error: 'Some items in this order have sold out since it was cancelled, so it cannot be re-opened. Add stock first, or place a new order.' };
      throw error;
    }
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
    const orderId = z.string().uuid().parse(id);
    // Deleting skips the restock trigger, so open orders must be cancelled first (that puts the stock back).
    const { data: order } = await supabase.from('orders').select('status').eq('id', orderId).maybeSingle();
    if (order && !['cancelled', 'delivered'].includes(order.status)) {
      return { ok: false, error: 'Cancel this order first (that puts its items back in stock), then delete it.' };
    }
    const { error } = await supabase.from('orders').delete().eq('id', orderId);
    if (error) throw error;
    revalidatePath('/admin', 'layout');
    revalidatePath('/', 'layout');
    return { ok: true };
  } catch (e) {
    return actionError(e);
  }
}
