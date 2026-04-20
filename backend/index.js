import cors from 'cors';
import dotenv from 'dotenv';
import express from 'express';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import auth from './middleware/auth.js';
import chatRoutes from './routes/chat.js';
import imageRoutes from './routes/image.js';
import subscriptionRoutes from './routes/subscription.js';
import usageRoutes from './routes/usage.js';
import conversationRoutes from './routes/conversations.js';
import accountRoutes from './routes/account.js';

dotenv.config();

const app = express();

app.use(helmet());
app.use(cors({ origin: process.env.FRONTEND_URL, credentials: true }));
app.use(express.json({ limit: '10mb' }));
app.use(rateLimit({ windowMs: 60 * 1000, max: 100 }));

app.get('/health', (_req, res) => res.json({ ok: true, service: 'clarix-ai-backend' }));

app.use('/api/chat', auth, chatRoutes);
app.use('/api/image', auth, imageRoutes);
app.use('/api/usage', auth, usageRoutes);
app.use('/api/conversations', auth, conversationRoutes);
app.use('/api/subscription', auth, subscriptionRoutes);
app.use('/api/account', auth, accountRoutes);

app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(500).json({ error: 'Internal server error' });
});

const port = process.env.PORT || 8080;
app.listen(port, () => {
  console.log(`Clarix backend running on ${port}`);
});
