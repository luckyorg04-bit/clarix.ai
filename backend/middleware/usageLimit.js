import { supabaseAdmin } from '../lib/supabaseAdmin.js';

const PLAN_LIMITS = {
  free: { clarix01: 20, vio: 10, mo: 3 },
  pro: { clarix01: Infinity, vio: Infinity, mo: 50 },
  elite: { clarix01: Infinity, vio: Infinity, mo: Infinity }
};

export function usageLimit(model) {
  return async (req, res, next) => {
    const userId = req.user.id;
    const today = new Date().toISOString().slice(0, 10);

    const { data: profile } = await supabaseAdmin.from('users').select('plan').eq('id', userId).single();
    const plan = profile?.plan || 'free';
    const limit = PLAN_LIMITS[plan][model];

    const { data: usageRow } = await supabaseAdmin
      .from('usage')
      .select('count')
      .eq('user_id', userId)
      .eq('model', model)
      .eq('date', today)
      .single();

    const used = usageRow?.count || 0;
    if (used >= limit) {
      return res.status(429).json({ error: 'Upgrade to Pro to continue' });
    }

    req.usageMeta = { plan, limit, used, today, model };
    next();
  };
}
