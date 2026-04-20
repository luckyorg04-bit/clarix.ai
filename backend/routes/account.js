import crypto from 'crypto';
import express from 'express';
import { supabaseAdmin } from '../lib/supabaseAdmin.js';

const router = express.Router();

router.get('/me', async (req, res) => {
  const userId = req.user.id;
  const today = new Date().toISOString().slice(0, 10);

  const { data: user } = await supabaseAdmin.from('users').select('plan,api_key,email').eq('id', userId).single();
  const { data: usageRows } = await supabaseAdmin.from('usage').select('model,count').eq('user_id', userId).eq('date', today);

  res.json({
    plan: user?.plan || 'free',
    email: user?.email || req.user.email,
    apiKey: user?.api_key || null,
    usage: Object.fromEntries((usageRows || []).map((row) => [row.model, row.count]))
  });
});

router.post('/api-key', async (req, res) => {
  const userId = req.user.id;
  const { data: user } = await supabaseAdmin.from('users').select('plan').eq('id', userId).single();
  if ((user?.plan || 'free') !== 'elite') {
    return res.status(403).json({ error: 'Elite plan required' });
  }

  const apiKey = `clx_${crypto.randomBytes(24).toString('hex')}`;
  await supabaseAdmin.from('users').update({ api_key: apiKey }).eq('id', userId);
  res.json({ apiKey });
});

export default router;
