# Notes Saver 📝

A production-ready, Google-authenticated notes app built with **Next.js 14 App Router**, **Supabase**, and **Tailwind CSS**.

## Features

- 🔐 **Google OAuth** via Supabase Auth
- 📝 **Full CRUD** — create, read, update, delete notes
- 🔍 **Real-time search** by title or content
- ✨ **Markdown support** with live preview
- 💾 **Auto-save** (debounced 1.5s) while editing
- 📋 **Copy to clipboard** button on each note
- 🌙 **Dark / Light mode** with localStorage persistence
- 🔒 **Row Level Security** — users only see their own notes
- 📱 **Responsive design** with floating action button on mobile

---

## 🚀 Quick Start

### 1. Clone & Install

```bash
cd "notes-saver"
npm install
```

### 2. Set Up Supabase

1. Go to [supabase.com](https://supabase.com) and create a new project.
2. Navigate to **SQL Editor → New Query** and paste the contents of `supabase/schema.sql`, then click **Run**.
3. Go to **Authentication → Providers → Google** and enable it.
4. Copy your **Project URL** and **anon public key** from **Settings → API**.

### 3. Configure Google OAuth

1. Go to [console.cloud.google.com](https://console.cloud.google.com).
2. Create a new project (or use existing).
3. Enable **Google+ API** (or "Google Identity").
4. Create **OAuth 2.0 Credentials** → Web Application.
5. Add these **Authorized redirect URIs**:
   ```
   https://<your-supabase-project>.supabase.co/auth/v1/callback
   ```
6. Copy the **Client ID** and **Client Secret** into Supabase Auth → Google provider settings.

### 4. Environment Variables

Copy `.env.example` to `.env.local` and fill in your values:

```bash
cp .env.example .env.local
```

```env
NEXT_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key_here
```

### 5. Run Locally

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) — you'll be redirected to `/login`.

---

## 📁 Project Structure

```
notes-saver/
├── app/
│   ├── layout.tsx           # Root layout (font, toaster)
│   ├── page.tsx             # Root → redirects to /dashboard
│   ├── globals.css          # Global styles + dark mode
│   ├── login/
│   │   └── page.tsx         # Login page (Google OAuth)
│   ├── dashboard/
│   │   └── page.tsx         # Notes dashboard (server component)
│   ├── auth/
│   │   └── callback/
│   │       └── route.ts     # OAuth callback handler
│   └── api/
│       └── notes/
│           ├── route.ts     # GET (list) + POST (create)
│           └── [id]/
│               └── route.ts # PUT (update) + DELETE
├── components/
│   ├── Navbar.tsx
│   ├── NoteCard.tsx
│   ├── NoteModal.tsx
│   ├── SearchBar.tsx
│   ├── MarkdownPreview.tsx
│   └── DashboardClient.tsx
├── hooks/
│   ├── useNotes.ts          # CRUD + search + auto-save
│   └── useDarkMode.ts
├── lib/
│   ├── types.ts
│   └── supabase/
│       ├── client.ts        # Browser client
│       └── server.ts        # Server client (cookies)
├── supabase/
│   └── schema.sql           # Table + RLS + triggers
├── middleware.ts            # Auth guard
├── tailwind.config.ts
├── .env.example
└── .env.local               # ← Your real keys (never commit!)
```

---

## 🌐 Deploy to Vercel

1. Push to GitHub.
2. Import the repo in [vercel.com](https://vercel.com).
3. Add environment variables (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`) in Vercel project settings.
4. Add your Vercel production URL as an allowed redirect URI in **both** Supabase Auth settings and Google Cloud Console:
   ```
   https://your-app.vercel.app/auth/callback
   ```
5. Deploy!

---

## 🔒 Security

- **Row Level Security (RLS)** is enabled on the `notes` table — each user can only query, modify, and delete their own rows.
- **Middleware** validates the Supabase session on every request server-side.
- **API Routes** re-validate the user on every call.
- **Input sanitization** — titles and content are trimmed; empty notes are rejected.
- Environment secrets are never exposed to the client (anon key is safe to expose; sensitive admin key is never used).

---

## 🛠 Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | Next.js 14 (App Router) |
| Styling | Tailwind CSS + @tailwindcss/typography |
| Auth | Supabase Auth (Google OAuth) |
| Database | Supabase PostgreSQL |
| Markdown | react-markdown + remark-gfm |
| Icons | lucide-react |
| Toasts | react-hot-toast |
| Dates | date-fns |
| Deployment | Vercel |
