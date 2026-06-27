# 💳 SELLIZI — Elite Standalone Digital Fintech PWA

**SELLIZI** is a sophisticated, high-performance Progressive Web App (PWA) designed for digital asset distribution. It features native iOS/Android safe-area notch support, instant pull-to-refresh sync, page caching, a live progress indicator, and native translation switching.

This guide details the complete production deployment procedures for **Supabase**, **Ashtechpay Mobile Money Integration**, and **Vercel**.

---

## 🚀 1. Supabase Database Schema Setup

To bypass Row-Level Security (RLS) policies and prevent conflicts between user content and administrative credentials, SELLIZI utilizes separate, isolated storage architectures.

Run the following SQL commands in your **Supabase SQL Editor** to initialize the database tables:

```sql
-- 1. Create Profile Table
CREATE TABLE public.profiles (
  id UUID REFERENCES auth.users ON DELETE CASCADE PRIMARY KEY,
  email TEXT NOT NULL UNIQUE,
  display_name TEXT,
  username TEXT UNIQUE,
  bio TEXT,
  avatar_url TEXT,
  phone TEXT,
  wallet_balance NUMERIC DEFAULT 0,
  currency TEXT DEFAULT 'XAF',
  role TEXT DEFAULT 'user', -- user, admin, assistant
  plan TEXT DEFAULT 'Free',
  seller_level TEXT DEFAULT 'Bronze',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. Create Standalone Products Table
CREATE TABLE public.products (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT,
  price NUMERIC NOT NULL,
  discount_price NUMERIC,
  currency TEXT DEFAULT 'XAF',
  type TEXT NOT NULL, -- ebook, account, course, source_code, etc.
  category TEXT NOT NULL,
  thumbnail_url TEXT,
  file_url TEXT NOT NULL,
  demo_url TEXT,
  seller_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  seller_name TEXT,
  seller_avatar_url TEXT,
  rating NUMERIC DEFAULT 4.8,
  review_count INTEGER DEFAULT 0,
  is_published BOOLEAN DEFAULT true,
  is_deleted BOOLEAN DEFAULT false,
  views INTEGER DEFAULT 0,
  sales_count INTEGER DEFAULT 0,
  affiliate_commission_percent INTEGER DEFAULT 12,
  attributes JSONB DEFAULT '{}'::jsonb, -- Store specific schemas for the 15 types
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. Create Orders Table
CREATE TABLE public.orders (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  reference TEXT NOT NULL UNIQUE,
  product_id UUID REFERENCES public.products(id) ON DELETE SET NULL,
  product_name TEXT,
  product_thumbnail TEXT,
  product_type TEXT,
  price NUMERIC NOT NULL,
  currency TEXT DEFAULT 'XAF',
  buyer_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  buyer_email TEXT NOT NULL,
  seller_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  seller_name TEXT,
  payment_method TEXT NOT NULL, -- ashtechpay, wallet, proof_upload
  payment_phone TEXT,
  payment_operator TEXT,
  proof_file_url TEXT,
  status TEXT DEFAULT 'pending', -- pending, confirmed, delivered, cancelled
  source TEXT DEFAULT 'marketplace',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. Create Support Tickets
CREATE TABLE public.support_tickets (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  subject TEXT NOT NULL,
  category TEXT NOT NULL,
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  user_name TEXT,
  status TEXT DEFAULT 'open', -- open, closed
  messages JSONB DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5. Isolated Admin Configuration Table (Prevents RLS Conflict)
CREATE TABLE public.admin_config (
  id INTEGER PRIMARY KEY DEFAULT 1,
  openai_api_key TEXT,
  claude_api_key TEXT,
  vapid_public_key TEXT,
  vapid_private_key TEXT,
  support_email TEXT DEFAULT 'honestansah@gmial.com',
  CONSTRAINT single_row CHECK (id = 1)
);

INSERT INTO public.admin_config (id, support_email) VALUES (1, 'honestansah@gmial.com');
```

---

## ⚡ 2. Deploying the Ashtechpay Supabase Edge Function

To handle payment authorization and callback validation securely without exposing API secrets on the client browser:

1. **Initialize the Supabase Function locally**:
   ```bash
   supabase functions new ashtechpay-gateway
   ```

2. **Paste the self-contained code** found in `src/utils/ashtechpay.ts` into `supabase/functions/ashtechpay-gateway/index.ts`.

3. **Deploy the Edge Function to production**:
   ```bash
   supabase functions deploy ashtechpay-gateway
   ```

4. **Set your Ashtech Pay credentials securely** inside Supabase Secrets:
   ```bash
   supabase secrets set ASHTECH_CLIENT_ID="your_ashtechpay_client_id_here"
   supabase secrets set ASHT_SECRET="your_ashtechpay_secret_key_here"
   ```

---

## ⚡ 3. VAPID Push Notification Settings

For push notifications to function across iOS and Android PWAs:
- Ensure the **VAPID Public Key** is generated.
- In the **Admin Panel**, update your keys; they will reside separately in the isolated `admin_config` table, ensuring no user can fetch private key secrets.

---

## ☁️ 4. Deploying to Vercel

1. **Push your code to GitHub**:
   ```bash
   git init
   git add .
   git commit -m "Deploy Sellizi Standalone PWA"
   git remote add origin https://github.com/yourusername/sellizi.git
   git push -u origin main
   ```

2. **Connect to Vercel**:
   - Go to [Vercel](https://vercel.com) and import the repository.
   - Inject the following **Environment Variables**:
     * `VITE_SUPABASE_URL` = Your Supabase API Endpoint URL
     * `VITE_SUPABASE_ANON_KEY` = Your Supabase Anon Key
     * `VITE_VAPID_PUBLIC_KEY` = Your PWA VAPID Push Key
   - Click **Deploy**. Vercel will build the SPA and generate the single-page PWA manifest instantly.

---

## 🔧 5. Support & CEO Channels

For questions, bug reports, and gateway settlement clearances, contact:
- **CEO Support Email**: `honestansah@gmial.com` (Editable via Admin Settings Panel).
- **Ashtech Pay Repository**: [https://github.com/honest2370/Ashtechpay-API-.git](https://github.com/honest2370/Ashtechpay-API-.git)
