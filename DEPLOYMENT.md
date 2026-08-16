# Grameen Classroom – Deployment Checklist

## Local development
1. Copy `server/.env.example` to `server/.env` and add your MongoDB Atlas URI and secrets.
2. Copy `client/.env.example` to `client/.env`.
3. `cd server && npm ci && npm run dev`
4. In another terminal: `cd client && npm ci && npm run dev`

## Production
- Do not commit `.env` files or `node_modules`.
- Configure production environment variables in your hosting provider.
- Use MongoDB Atlas for `MONGO_URI`.
- Use HTTPS and set `COOKIE_SECURE=true` in production.
- Set `CLIENT_URL` to the deployed frontend origin.
- Keep `YOUTUBE_API_KEY` server-side only.
- The NCERT provider links to the official NCERT textbook portal and official complete-book package URLs. NCERT may change book codes or editions; the official portal link is retained as the fallback.
