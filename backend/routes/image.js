import express from 'express';
import fetch from 'node-fetch';
import { usageLimit } from '../middleware/usageLimit.js';

const router = express.Router();

router.post('/mo', usageLimit('mo'), async (req, res) => {
  const { prompt } = req.body;
  try {
    const response = await fetch('https://api-inference.huggingface.co/models/black-forest-labs/FLUX.1-schnell', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${process.env.HUGGINGFACE_API_KEY}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ inputs: prompt })
    });

    if (!response.ok) {
      const err = await response.text();
      return res.status(502).json({ error: `Hugging Face API error: ${err}` });
    }

    const buffer = await response.arrayBuffer();
    const imageBase64 = Buffer.from(buffer).toString('base64');
    res.json({ imageUrl: `data:image/png;base64,${imageBase64}` });
  } catch (error) {
    res.status(500).json({ error: `Network error: ${error.message}` });
  }
});

export default router;
