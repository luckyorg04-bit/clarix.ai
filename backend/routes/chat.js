import express from 'express';
import fetch from 'node-fetch';
import { usageLimit } from '../middleware/usageLimit.js';

const router = express.Router();

function sseHeaders(res) {
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
}

function writeSse(res, obj) {
  res.write(`data: ${JSON.stringify(obj)}\n\n`);
}

router.post('/clarix01', usageLimit('clarix01'), async (req, res) => {
  const { messages = [], stream = false } = req.body;
  try {
    const payload = {
      model: 'llama-3.3-70b-versatile',
      messages: [
        {
          role: 'system',
          content: 'You are Clarix 0.1, an intelligent AI assistant built by Clarix AI. Be helpful, concise, and friendly.'
        },
        ...messages.map((m) => ({ role: m.role, content: m.content }))
      ],
      stream
    };

    const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${process.env.GROQ_API_KEY}`
      },
      body: JSON.stringify(payload)
    });

    if (!response.ok) {
      const err = await response.text();
      return res.status(502).json({ error: `Groq API error: ${err}` });
    }

    if (!stream) {
      const data = await response.json();
      return res.json({ content: data.choices?.[0]?.message?.content || '' });
    }

    sseHeaders(res);
    response.body.on('data', (chunk) => {
      const lines = chunk.toString().split('\n').filter((line) => line.startsWith('data: '));
      for (const line of lines) {
        const payloadLine = line.replace('data: ', '').trim();
        if (payloadLine === '[DONE]') {
          res.write('data: [DONE]\n\n');
          return res.end();
        }
        try {
          const parsed = JSON.parse(payloadLine);
          const token = parsed.choices?.[0]?.delta?.content;
          if (token) writeSse(res, { token });
        } catch {
          writeSse(res, { token: payloadLine });
        }
      }
    });
  } catch (error) {
    res.status(500).json({ error: `Network error: ${error.message}` });
  }
});

router.post('/vio', usageLimit('vio'), async (req, res) => {
  const { messages = [], stream = false } = req.body;
  try {
    const response = await fetch('https://api.deepseek.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${process.env.DEEPSEEK_API_KEY}`
      },
      body: JSON.stringify({
        model: 'deepseek-coder',
        stream,
        messages: [
          {
            role: 'system',
            content: 'You are Clarix Vio, an expert coding AI. Help with code generation, debugging, and explanation. Always format code in proper code blocks with syntax highlighting.'
          },
          ...messages.map((m) => ({ role: m.role, content: m.content }))
        ]
      })
    });

    if (!response.ok) {
      const err = await response.text();
      return res.status(502).json({ error: `DeepSeek API error: ${err}` });
    }

    if (!stream) {
      const data = await response.json();
      return res.json({ content: data.choices?.[0]?.message?.content || '' });
    }

    sseHeaders(res);
    response.body.on('data', (chunk) => {
      const lines = chunk.toString().split('\n').filter((line) => line.startsWith('data: '));
      for (const line of lines) {
        const payloadLine = line.replace('data: ', '').trim();
        if (payloadLine === '[DONE]') {
          res.write('data: [DONE]\n\n');
          return res.end();
        }
        try {
          const parsed = JSON.parse(payloadLine);
          const token = parsed.choices?.[0]?.delta?.content;
          if (token) writeSse(res, { token });
        } catch {
          writeSse(res, { token: payloadLine });
        }
      }
    });
  } catch (error) {
    res.status(500).json({ error: `Network error: ${error.message}` });
  }
});

export default router;
