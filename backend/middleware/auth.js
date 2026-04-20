import { supabaseAdmin, supabaseAnon } from '../lib/supabaseAdmin.js';

export default async function auth(req, res, next) {
  const bearer = req.headers.authorization;
  if (!bearer?.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Missing auth token' });
  }

  const token = bearer.split(' ')[1];
  const { data, error } = await supabaseAnon.auth.getUser(token);
  if (error || !data.user) return res.status(401).json({ error: 'Invalid token' });

  req.user = data.user;

  await supabaseAdmin.from('users').upsert({
    id: data.user.id,
    email: data.user.email,
    name: data.user.user_metadata?.full_name || data.user.user_metadata?.name || null
  });

  next();
}
