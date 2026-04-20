import axios from 'axios';
import { supabase } from './supabase';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  timeout: 60000
});

api.interceptors.request.use(async (config) => {
  const { data } = await supabase.auth.getSession();
  const token = data.session?.access_token;
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export async function streamChat({ endpoint, payload, onChunk, onDone, onError }) {
  const { data } = await supabase.auth.getSession();
  const token = data.session?.access_token;
  const response = await fetch(`${import.meta.env.VITE_API_URL}${endpoint}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`
    },
    body: JSON.stringify({ ...payload, stream: true })
  });

  if (!response.ok) {
    const errText = await response.text();
    throw new Error(errText || 'Failed to stream response');
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    const events = buffer.split('\n\n');
    buffer = events.pop() || '';

    for (const event of events) {
      if (!event.startsWith('data:')) continue;
      const payloadRaw = event.replace('data:', '').trim();
      if (payloadRaw === '[DONE]') {
        onDone?.();
        return;
      }
      try {
        const parsed = JSON.parse(payloadRaw);
        if (parsed.error) onError?.(parsed.error);
        else onChunk?.(parsed.token || parsed.content || '');
      } catch {
        onChunk?.(payloadRaw);
      }
    }
  }

  onDone?.();
}

export default api;
