# Production Deployment Runbook
## New Kharel Kirana Pasal

---

## 1. Production Architecture Overview
New Kharel Kirana Pasal is built on Next.js 16+ App Router, ready to deploy to any modern hosting environment:
- **Vercel** (Recommended: Zero-configuration Next.js platform)
- **Supabase** (Managed PostgreSQL database)
- **Self-Hosted VPS** (Ubuntu / Debian with PM2 or Docker)

---

## 2. Deploying to Vercel (Recommended)

### Step 1: Push Code to GitHub / Git Repository
```bash
git init
git add .
git commit -m "feat: complete New Kharel Kirana Pasal production platform"
git branch -M main
git remote add origin <your-git-remote-url>
git push -u origin main
```

### Step 2: Connect to Vercel
1. Log in to [Vercel Dashboard](https://vercel.com).
2. Click **Add New Project** and select your Git repository.
3. Keep default build settings (`Framework: Next.js`, `Build Command: npm run build`).

### Step 3: Configure Environment Variables
In the Vercel project settings, set:
```env
NEXT_PUBLIC_SITE_URL=https://your-custom-domain.com.np
NEXT_PUBLIC_SUPABASE_URL=<your-supabase-url>
NEXT_PUBLIC_SUPABASE_ANON_KEY=<your-supabase-anon-key>
SUPABASE_SERVICE_ROLE_KEY=<your-supabase-service-key>
```
*(If Supabase credentials are not provided initially, the platform automatically runs on its persistent local database engine).*

---

## 3. Connecting Supabase Database (PostgreSQL)

1. Create a new project in [Supabase](https://supabase.com).
2. Navigate to the **SQL Editor** in your Supabase dashboard.
3. Run the schema script located at:
   `supabase/migrations/001_initial_schema.sql`
4. Run the seed data script located at:
   `supabase/migrations/002_seed_data.sql`
5. Copy your project URL, anon key, and service role key into `.env.local` or Vercel Environment Variables.

---

## 4. Self-Hosted VPS Deployment (PM2 / Node.js)

```bash
# 1. Install Node.js v20+ and PM2
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt-get install -y nodejs
sudo npm install -g pm2

# 2. Clone repository & install dependencies
git clone <your-repo-url> /var/www/new-kharel-kirana-pasal
cd /var/www/new-kharel-kirana-pasal
npm ci

# 3. Build optimized production assets
npm run build

# 4. Start process with PM2
pm2 start npm --name "kharel-kirana" -- start -- -p 3000
pm2 save
pm2 startup
```

---

## 5. Domain Configuration for Nepal (.com.np)
1. Free `.com.np` domains can be registered via [Mercantile Nepal Domains](https://register.com.np) for registered businesses (e.g. `newkharelkirana.com.np`).
2. Add CNAME records pointing to `cname.vercel-dns.com` in your DNS provider.
3. Vercel automatically provisions free SSL/HTTPS certificates via Let's Encrypt.
