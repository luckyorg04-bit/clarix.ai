# Clarix AI

Production-ready full-stack multi-model AI platform with chat, image generation, coding assistant, subscriptions, and usage controls.

## Stack
- Frontend: React + Vite + TailwindCSS (`frontend/`)
- Backend: Node.js + Express (`backend/`)
- DB/Auth: Supabase (`supabase/schema.sql`)
- Payments: Razorpay (IN) + Stripe (International)
- Deploy: Vercel (frontend) + Railway (backend)

## Features
- **Clarix 0.1** via Groq `llama-3.3-70b-versatile`
- **Clarix.mo** via Hugging Face `black-forest-labs/FLUX.1-schnell`
- **Clarix Vio** via DeepSeek `deepseek-coder`
- ChatGPT-like dark UI with model switcher, history sidebar, usage counter
- SSE streaming for typewriter chat effect
- Plan-based usage limits with middleware
- Supabase auth (email/password + Google OAuth)
- Razorpay + Stripe subscription flows
- Toasts, typing indicator, mobile sidebar, PWA manifest
- API rate limiting `100 req/min/IP`

## Local setup
```bash
cp .env.example .env
```

### Frontend
```bash
cd frontend
npm install
npm run dev
```

### Backend
```bash
cd backend
npm install
npm run dev
```

## Deploy
### Vercel
- Import `frontend` directory as project
- Set `VITE_*` env vars
- `vercel.json` already supports SPA rewrites

### Railway
- Import `backend` directory as project
- Set all backend env vars
- `railway.json` start command is `node index.js`

### Supabase
1. Enable Email + Google providers.
2. Execute `supabase/schema.sql` in SQL editor.
3. Keep RLS enabled.

## Backend API routes
- `POST /api/chat/clarix01`
- `POST /api/chat/vio`
- `POST /api/image/mo`
- `POST /api/subscription/create`
- `POST /api/subscription/verify`
- `GET /api/usage/:userId`
- `POST /api/usage/increment`
- `GET /api/conversations/:userId`
- `POST /api/conversations`
- `GET /api/account/me`
- `POST /api/account/api-key`

All `/api/*` routes require `Authorization: Bearer <supabase_access_token>`.
