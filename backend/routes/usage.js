import express from 'express';
import { supabaseAdmin } from '../lib/supabaseAdmin.js';

const router = express.Router();

router.get('/:userId', async (req, res) => {
  const { userId } = req.params;
  if (userId !== req.user.id) return res.status(403).json({ error: 'Forbidden' });

  const today = new Date().toISOString().slice(0, 10);

  const { data: user } = await supabaseAdmin.from('users').select('plan').eq('id', userId).single();
  const { data: rows } = await supabaseAdmin.from('usage').select('model,count').eq('user_id', userId).eq('date', today);

  const usage = Object.fromEntries((rows || []).map((row) => [row.model, row.count]));
  res.json({ plan: user?.plan || 'free', usage });
});

router.post('/increment', async (req, res) => {
  const { model } = req.body;
  const userId = req.user.id;
  const today = new Date().toISOString().slice(0, 10);

  const { data: row } = await supabaseAdmin
    .from('usage')
    .select('id,count')
    .eq('user_id', userId)
    .eq('model', model)
    .eq('date', today)
    .maybeSingle();

  if (row) {
    await supabaseAdmin.from('usage').update({ count: row.count + 1 }).eq('id', row.id);
  } else {
    await supabaseAdmin.from('usage').insert({ user_id: userId, model, date: today, count: 1 });
  }

  res.json({ ok: true });
});

export default router;
