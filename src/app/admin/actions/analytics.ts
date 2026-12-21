'use server';

import { actionError, requireAdmin } from '@/lib/admin';

export interface LiveData {
  visitors: number;
  pages: { key: string; count: number }[];
}

/** Visitors on the shop in the last 5 minutes (Dashboard -> Analytics, refreshed every 30 seconds). */
export async function getLiveVisitors(): Promise<{ ok: true; data: LiveData } | { ok: false; error: string }> {
  try {
    const { supabase } = await requireAdmin();
    const { data, error } = await supabase.rpc('analytics_live', { p_minutes: 5 });
    if (error) throw error;
    return { ok: true, data: (data as LiveData) ?? { visitors: 0, pages: [] } };
  } catch (e) {
    const res = actionError(e);
    return { ok: false, error: res.ok ? '' : res.error };
  }
}
