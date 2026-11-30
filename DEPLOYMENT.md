# Digital Heroes Deployment Guide
### Instructions for Deploying to a New Vercel Account & New Supabase Project

> **Constraint from PRD § 15:**
> 1. Deploy to a **new Vercel account** — not a personal or existing one.
> 2. Use a **new Supabase project** — not a personal or existing one.
> 3. Environment variables must be properly configured and never committed.

---

## Part 1: Setting Up the New Supabase Project

1. Go to [https://supabase.com](https://supabase.com) and create a **brand-new account**.
2. Click **"New Project"**:
   - **Name:** `digital-heroes-w2p`
   - **Database Password:** Choose a strong password.
   - **Region:** Choose a region close to your target audience (e.g. `London (eu-west-2)` or `Frankfurt (eu-central-1)`).
3. Once the database is provisioned (approx. 1-2 minutes):
   - Go to the **SQL Editor** in the left sidebar.
   - Click **"New Query"**.
   - Copy the entire contents of [`src/lib/schema.sql`](./src/lib/schema.sql) and paste it into the editor.
   - Click **"Run"** to initialize all tables, enums, indexes, and Row Level Security policies.
4. Retrieve your API Keys:
   - Navigate to **Project Settings** -> **API**.
   - Copy the following values:
     - `Project URL`
     - `anon` `public` key
     - `service_role` key (keep secret!)

---

## Part 2: Deploying to a New Vercel Account

### Option A: Using the Vercel Dashboard (Recommended & Easiest)

1. Create a repository on your GitHub/GitLab account:
   ```bash
   git init
   git add .
   git commit -m "feat: initial commit of Digital Heroes level 2 platform"
   git branch -M main
   git remote add origin <your-new-github-repo-url>
   git push -u origin main
   ```
2. Go to [https://vercel.com](https://vercel.com) and sign up with a **new account**.
3. Click **"Add New..."** -> **"Project"** and import your GitHub repository.
4. In the **Configure Project** screen:
   - Framework Preset: **Next.js**
   - Root Directory: `./`
5. Expand the **Environment Variables** section and configure:
   | Variable Name | Value |
   | :--- | :--- |
   | `NEXT_PUBLIC_SITE_URL` | Your production Vercel URL (e.g. `https://digital-heroes-w2p.vercel.app`) |
   | `NEXT_PUBLIC_APP_NAME` | `Digital Heroes` |
   | `ADMIN_ACCESS_KEY` | `dh_admin_secret_2026` |
   | `NEXT_PUBLIC_SUPABASE_URL` | *(From Part 1 - Project URL)* |
   | `NEXT_PUBLIC_SUPABASE_ANON_KEY` | *(From Part 1 - anon public key)* |
   | `SUPABASE_SERVICE_ROLE_KEY` | *(From Part 1 - service_role secret key)* |
6. Click **"Deploy"**.
7. Vercel will build the project and output your live deployment URL!

---

### Option B: Using the Vercel CLI

```bash
# 1. Install or run Vercel CLI
npx vercel login

# 2. Deploy to production
npx vercel --prod
```

---

## Part 3: Live Verification Checklist

Once deployed to your live Vercel URL:
1. Visit the home page: verify the 6 division tiles, instant price calculator, and live work gallery.
2. Click **"Role: Admin"** in the top bar to inspect the internal production dashboard and sample jobs.
3. Click **"Role: Customer"** to view the active proof for `ORD-2026-0842` and test the **"Approve Proof"** button (which unlocks production files!).
4. Configure a new product under `/configure/race-numbers`, customize with the in-browser vector designer, load sample CSV records, and submit.
5. In the admin console, verify that the newly submitted order appears in the pipeline and that the 300 DPI PDF is generated.
