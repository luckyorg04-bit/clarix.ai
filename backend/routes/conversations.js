import express from 'express';
import { supabaseAdmin } from '../lib/supabaseAdmin.js';

const router = express.Router();

router.get('/:userId', async (req, res) => {
  const { userId } = req.params;
  if (userId !== req.user.id) return res.status(403).json({ error: 'Forbidden' });

  const { data } = await supabaseAdmin
    .from('conversations')
    .select('id,title,model,created_at')
    .eq('user_id', userId)
    .order('created_at', { ascending: false });

  res.json({ conversations: data || [] });
});

router.get('/:userId/:conversationId/messages', async (req, res) => {
  const { userId, conversationId } = req.params;
  if (userId !== req.user.id) return res.status(403).json({ error: 'Forbidden' });

  const { data: conversation } = await supabaseAdmin
    .from('conversations')
    .select('id')
    .eq('id', conversationId)
    .eq('user_id', userId)
    .maybeSingle();

  if (!conversation) return res.status(404).json({ error: 'Conversation not found' });

  const { data: messages } = await supabaseAdmin
    .from('messages')
    .select('id,role,content,image_url,created_at')
    .eq('conversation_id', conversationId)
    .order('created_at', { ascending: true });

  res.json({ messages: messages || [] });
});

router.post('/', async (req, res) => {
  const userId = req.user.id;
  const { model, title, messages = [] } = req.body;

  const { data: convo, error } = await supabaseAdmin
    .from('conversations')
    .insert({ user_id: userId, model, title })
    .select('id')
    .single();

  if (error) return res.status(500).json({ error: error.message });

  if (messages.length) {
    await supabaseAdmin.from('messages').insert(
      messages.map((m) => ({
        conversation_id: convo.id,
        role: m.role,
        content: m.content || null,
        image_url: m.image_url || null
      }))
    );
  }

  res.json({ id: convo.id });
});

export default router;
