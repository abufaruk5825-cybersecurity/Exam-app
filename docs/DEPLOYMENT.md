# 🚀 Deployment Guide

## Production Checklist

### Environment Variables
Ensure ALL values in `backend/.env` are set for production — especially:
```
NODE_ENV=production
DATABASE_URL=postgresql://user:pass@prod-host:5432/online_exam_db
JWT_SECRET=<min 64 random chars>
JWT_REFRESH_SECRET=<min 64 different random chars>
SESSION_SECRET=<min 64 random chars>
FRONTEND_URL=https://your-domain.com
```

### Build & Deploy Steps
```bash
# 1. Install dependencies
npm install --omit=dev

# 2. Build backend
npm run build:backend

# 3. Run DB migrations (never reset in prod!)
npm run db:deploy

# 4. Build frontend
npm run build:frontend

# 5. Start backend
npm start --workspace=backend
```

### Recommended Stack
- **Backend hosting:** Railway, Render, Fly.io, or EC2
- **Frontend hosting:** Vercel, Netlify, or S3 + CloudFront
- **Database:** Supabase, Neon, Railway PostgreSQL, or RDS
- **Process Manager:** PM2 for Node.js

### PM2 Setup (optional)
```bash
npm install -g pm2
pm2 start dist/main.js --name oems-api
pm2 save
pm2 startup
```

