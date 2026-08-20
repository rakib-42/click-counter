# Google 33 • Click Journey

A Vercel-ready React/Vite website with:

- 34 Google-related app names from your supplied list
- Exactly 2 clicks per app
- A popup after every click: "you click two times yay 🎉"
- Automatic move to the next app after click 2
- Per-user click history stored in Supabase
- Login with email/password
- Clear All History button
- Responsive dark glassmorphism UI
- App grid, progress bar, stats, current/upcoming/completed states
- Supabase Row Level Security so each user can only see/delete their own history

## 1. Create the database

1. Create a Supabase project.
2. Open SQL Editor.
3. Paste and run `supabase/schema.sql`.

## 2. Create exactly two accounts

In Supabase Dashboard → Authentication → Users:

1. Create user #1 with email/password.
2. Create user #2 with email/password.
3. Disable public email signups in Authentication settings.

Do NOT put the passwords in this project.

## 3. Run locally

```bash
npm install
```

Copy `.env.example` to `.env.local` and add:

```env
VITE_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
VITE_SUPABASE_ANON_KEY=YOUR_SUPABASE_ANON_KEY
```

Then:

```bash
npm run dev
```

## 4. Deploy to Vercel

Push this folder to GitHub, then import the repository into Vercel.

Build command:

```bash
npm run build
```

Output directory:

```text
dist
```

Add these Vercel Environment Variables:

- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY`

Then redeploy.

## Security note

The browser never receives a master password. Supabase Auth handles passwords, and database RLS ensures users can only access their own click history. To keep access restricted to two people, keep public signups disabled and create only the two accounts yourself.

## App list

The supplied list is included as:
Gmail, Google Chrome, Google, Google Meet, Google Play Books, Google Drive,
Google Docs, Google Sheets, Google Slides, Google One, Google Keep,
Google Calendar, Google Tasks, Google Play Console, Google Gemini, Google TV,
Google Assistant, Google Earth, Google News, Google Photos, Google NotebookLM,
Google Messages, Google Fit, Google Authenticator, Google Analytics, Google Cloud,
Google Translate, Google Family Link, Google Classroom, YouTube Music, Google Maps,
Google Fitbit, Google Ads, Google Home.

The list contains 34 names (not 33), so the UI uses all 34 supplied names.
