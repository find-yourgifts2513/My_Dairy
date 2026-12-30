# 2027 Year in Pixels — Digital Journal

A full-stack, multi-user **2027 Year in Pixels** digital journal built with **React (Vite)**, **Tailwind CSS**, **Lucide Icons**, **Node.js / Express**, and **MongoDB (Mongoose)**.

## Features

- **Multi-user Authentication (JWT + bcrypt)**: Private accounts stored in MongoDB with unique usernames and shareable friend invite codes.
- **Privacy-First Friend Circle & Share Snapshot**:
  - Add friends by username or invite code and browse each other's public 2027 grids (e.g. Mood, Study, Sleep, No-Spend).
  - Generate a unique shareable link (`/share/:token`) or download a crisp **PNG snapshot** of your public pixel grids (daily text notes hidden by default).
  - **Strict Privacy Rule**: The Period & Cycle Tracker is created with `isPrivate: true` by default and is **never** included on friend views, public share links, or PNG snapshots unless you explicitly unlock privacy on the tracker **and** select it inside the Share Snapshot dialog.
- **First-Login 5-Step Theme & Conditional Onboarding Quiz**:
  1. **About You** (gender: Female, Male, Non-binary / Other, Prefer not to say)
  2. **Aesthetic Vibe** (Cozy Cottagecore, Minimalist Sage, Cyberpunk Neon, Pastel Kawaii, Dark Academia, Retro Y2K)
  3. **Journal Paper Texture** (Dotted Grid, Lined Notebook, Blank Kraft Paper, Clean Digital Glass)
  4. **2027 Trackers** (Mood & Emotions, Study/Productivity, Sleep & Habits, No-Spend — plus optional **Period & Cycle Tracker** shown conditionally when Female is selected in Q1, and always available as a manual toggle in Settings)
  5. **Charms & Stickers Style** (Cute Vinyl Stickers, Minimalist Ink Stamps, Retro Pixel Badges)
- **Accurate 2027 Calendar Grid**: 12 columns (Jan–Dec) × 31 rows (Days 1–31) with invalid 2027 dates (`Feb 29–31`, `Apr 31`, `Jun 31`, `Sep 31`, `Nov 31`) automatically disabled and rejected by the API.
- **Period & Cycle Tracker (when enabled)**:
  - Pre-configured colour key: Heavy Flow, Medium Flow, Light/Spotting, PMS/Cramps, Ovulation/High Energy, Symptom-Free.
  - Quick-tag symptom chips inside the day modal: Cramps, Headache, Bloating, Cravings, Fatigue, Mood Swings.
  - Cycle Summary Card computing average cycle length, last period start date, and logged cycle stats.
- **Interactive Day Entry Modal**: Pick a pixel colour, write a One-Line Highlight, toggle symptoms (on Period tracker), and decorate with die-cut stickers/charms (including heating pad, tea mug, sparkles, flowers, stars, coffee, pets, and wellness icons).
- **2027 Analytics & Customizable Bingo**: Live streaks, completion percentages, colour breakdowns, monthly activity, and a customizable 5×5 **2027 Bingo** goal card.

---

## Folder Structure

```
My_Dairy/
├── package.json              # Convenience scripts to install & run client + server
├── server/
│   ├── .env.example          # Copy to server/.env and fill in MONGODB_URI & JWT_SECRET
│   └── src/
│       ├── index.js          # Express entry point & MongoDB connection
│       ├── config/defaults.js# Default trackers, palettes, symptoms & bingo tiles
│       ├── models/           # User, Tracker, PixelEntry, BingoCard Mongoose schemas
│       ├── middleware/auth.js# JWT authentication middleware
│       ├── utils/            # 2027 calendar validator, invite codes, privacy helpers
│       └── routes/           # auth, onboarding, trackers, entries, bingo, friends, share
└── client/
    ├── index.html
    ├── vite.config.js        # Proxies /api to http://localhost:5000
    └── src/
        ├── constants/        # Themes, 2027 calendar, stickers, tracker defaults
        ├── api/client.js     # Fetch client with JWT header
        ├── context/          # AuthContext
        ├── utils/            # Analytics & native HTML5 Canvas PNG Snapshot exporter
        └── components/       # Auth, Onboarding, Grid, Modal, Cycle, Analytics, Bingo, Friends, Share, Settings
```

---

## Connecting MongoDB Atlas (Step by Step)

1. Go to [https://www.mongodb.com/atlas](https://www.mongodb.com/atlas) and create a free account (or sign in).
2. Create a new **M0 Free** cluster in the region closest to you.
3. Under **Security → Database Access**, click **Add New Database User**:
   - Choose **Password** authentication.
   - Save the username and a strong password (avoid special URL characters like `@`, `:`, `/`, `#`, or URL-encode them).
   - Grant **Read and write to any database**.
4. Under **Security → Network Access**, click **Add IP Address**:
   - Click **Add Current IP Address** (or `0.0.0.0/0` for development only).
5. Click **Database → Connect → Drivers**, choose **Node.js**, and copy the connection string.
6. Copy `server/.env.example` to `server/.env`:
   ```bash
   cp server/.env.example server/.env
   ```
   On Windows PowerShell:
   ```powershell
   Copy-Item server\.env.example server\.env
   ```
7. Paste your connection string into `MONGODB_URI` (replacing `<username>`, `<password>`, and cluster host) and add `/year_in_pixels_2027` before `?retryWrites=true`.
8. Generate a strong `JWT_SECRET`:
   ```bash
   node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
   ```
   Paste the output into `JWT_SECRET` inside `server/.env`.

> **Local MongoDB option**: If you have MongoDB Community Server running locally, you can set `MONGODB_URI=mongodb://127.0.0.1:27017/year_in_pixels_2027`.

---

## Running Locally

From the project root (`My_Dairy`):

```bash
# 1. Install root, server, and client dependencies
npm run install:all

# 2. Configure server/.env (see MongoDB Atlas section above)

# 3. Run both backend (http://localhost:5000) and frontend (http://localhost:5173)
npm run dev
```

Or run them in separate terminals:

```bash
# Terminal 1 (API Server)
cd server
npm install
npm run dev

# Terminal 2 (Vite React Client)
cd client
npm install
npm run dev
```

Open `http://localhost:5173` in your browser.

## Production Deployment

The Vite development proxy only forwards `/api` requests while running locally. When the frontend and API are deployed separately, configure the frontend build with:

```text
VITE_API_URL=https://your-api-service.onrender.com
```

For Vercel, add `VITE_API_URL` under the project’s environment variables and redeploy so the value is included in the frontend build. On the API service, set `CLIENT_URL` to the frontend’s exact origin (for example, `https://your-app.vercel.app`) and configure `MONGODB_URI` and `JWT_SECRET`.

---

## API Overview

| Group | Method & Path | Description |
| --- | --- | --- |
| Auth | `POST /api/auth/register` | Create account (returns JWT + user) |
| Auth | `POST /api/auth/login` | Log in (returns JWT + user) |
| Auth | `GET /api/auth/me` | Current user + onboarding status |
| Onboarding | `PUT /api/onboarding/complete` | Save 5-step quiz & provision trackers |
| Onboarding | `PUT /api/onboarding/preferences` | Update theme, texture, sticker style, gender |
| Onboarding | `POST /api/onboarding/reset` | Re-trigger onboarding quiz |
| Trackers | `GET /api/trackers` | List all user trackers |
| Trackers | `POST /api/trackers/toggle-period` | Manually enable/disable Period & Cycle Tracker |
| Trackers | `PUT /api/trackers/:id` | Update tracker name/enabled/colorKey |
| Trackers | `PUT /api/trackers/:id/privacy` | Toggle `isPrivate` (requires explicit confirm to unlock Period tracker) |
| Entries | `GET /api/entries?trackerId=&year=2027` | Get entries for a tracker |
| Entries | `PUT /api/entries` | Upsert a 2027 day entry (validates 2027 calendar dates) |
| Entries | `DELETE /api/entries/:id` | Delete a day entry |
| Entries | `GET /api/entries/analytics?trackerId=&year=2027` | Streaks, breakdowns, monthly stats & cycle summary |
| Bingo | `GET /api/bingo?year=2027` | Get or initialize 2027 5×5 Bingo card |
| Bingo | `PUT /api/bingo` | Save edited Bingo title/cells |
| Friends | `GET /api/friends` | List connected friends |
| Friends | `POST /api/friends/add` | Add friend by username or invite code |
| Friends | `DELETE /api/friends/:friendId` | Remove a friend |
| Friends | `GET /api/friends/:friendId/grids` | View friend's **public** grids (private trackers excluded, notes hidden by default) |
| Share | `GET /api/share/settings` | Get share link & privacy settings |
| Share | `PUT /api/share/settings` | Update shared trackers, note visibility & explicit Period unlock |
| Share | `POST /api/share/regenerate` | Rotate public share token |
| Share | `GET /api/share/public/:token` | Public read-only view of shared pixel grids |
