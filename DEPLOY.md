# Deploy Kickstart to the web (Render)

Kickstart is a **Node.js app** (React UI + Express API). Render runs the server and gives you a public HTTPS URL.

## Prerequisites

- GitHub account
- [Render](https://render.com) account (free tier works for pilots)
- [Gemini API key](https://aistudio.google.com/apikey) for AI-generated plans

## Step 1 — Push code to GitHub

From the project folder:

```bash
export NVM_DIR="$HOME/.nvm" && . "$NVM_DIR/nvm.sh"
cd /Users/amalsurendran/Documents/kickstart
```

1. On GitHub, create a **new empty repository** (e.g. `kickstart`). Do not add a README if you already have one locally.
2. Run (replace `YOUR_USER` and `YOUR_REPO`):

```bash
git remote add origin https://github.com/YOUR_USER/YOUR_REPO.git
git branch -M main
git push -u origin main
```

## Step 2 — Deploy on Render

**Option A — Blueprint (uses `render.yaml` in this repo)**

1. [Render Dashboard](https://dashboard.render.com/) → **New** → **Blueprint**
2. Connect your GitHub account and select the `kickstart` repository
3. Render will detect `render.yaml` and create the web service
4. When prompted, set **GEMINI_API_KEY** (paste your key; never commit it to git)
5. Click **Apply** and wait for the first deploy (build + start, ~3–5 minutes)

**Option B — Manual web service**

1. **New** → **Web Service** → connect the repo
2. Settings:
   - **Runtime:** Node
   - **Build command:** `npm install && npm run build`
   - **Start command:** `npm start`
   - **Environment:** add `NODE_ENV` = `production`, `GEMINI_API_KEY` = your key
3. Create service and wait for deploy

## Step 3 — Verify

1. Open the URL Render shows (e.g. `https://kickstart-xxxx.onrender.com`)
2. Enter a task → confirm a plan loads (AI or fallback)
3. Run a short timer and finish the flow
4. Check AI is connected: open `https://your-app.onrender.com/api/health` — `geminiConfigured` must be `true`
5. If you see "Offline blueprint" or `isFallback: true`, add or fix `GEMINI_API_KEY` under **Environment** and redeploy

### Fix: "AI coach busy" / offline fallback on production

This almost always means **`GEMINI_API_KEY` is missing or invalid** on Render (not high demand).

1. Render Dashboard → your **kickstart** service → **Environment**
2. Add or update: `GEMINI_API_KEY` = your key from [Google AI Studio](https://aistudio.google.com/apikey)
3. **Save** (triggers redeploy)
4. After deploy, visit `/api/health` — expect `{"ok":true,"geminiConfigured":true,...}`
5. Generate a new plan — response should **not** include `"isFallback": true`

## Step 4 — Share with users

Send the Render URL. Optional later: add a custom domain under **Settings → Custom Domains** in Render.

## Redeploy after changes

```bash
git add .
git commit -m "Your change description"
git push
```

Render rebuilds automatically on each push to `main`.

## Notes for product

- **History** is stored in each user’s browser (`localStorage`), not on your server.
- **API costs** bill to the Google Cloud project tied to `GEMINI_API_KEY`.
- **Free tier** on Render may spin down after inactivity; first visit after idle can take ~30s to wake up.
