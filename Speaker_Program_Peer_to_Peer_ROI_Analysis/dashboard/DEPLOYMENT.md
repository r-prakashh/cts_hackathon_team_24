# Deploying to AWS Amplify Hosting

This app is a fully static SPA (React + Vite, `HashRouter`), so there's no
server-side routing config needed — Amplify just needs to build `dashboard/`
and serve the resulting `dist/` folder.

## One-time setup

1. **Push this repo to a git provider Amplify supports** (GitHub, GitLab,
   Bitbucket, or CodeCommit). From the project root:

   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git branch -M main
   git remote add origin <your-repo-url>
   git push -u origin main
   ```

2. **Create the Amplify app**
   - AWS Console → **Amplify** → **New app** → **Host web app**
   - Connect your git provider, authorize AWS Amplify, select this repo and
     the `main` branch
   - Amplify will detect `amplify.yml` at the repo root, which is already
     configured for this monorepo layout (`appRoot: dashboard`) — no manual
     build-settings editing needed
   - Click **Save and deploy**

3. **Wait for the build** — Provision → Build → Deploy → Verify. First build
   typically takes 1–3 minutes (`npm ci` + `tsc -b && vite build`).

4. Amplify gives you a `https://main.<app-id>.amplifyapp.com` URL — open it
   and confirm the dashboard loads.

## Custom domain (optional)

Amplify Hosting → your app → **Domain management** → **Add domain**. Point
your DNS at the CNAME/records Amplify shows you; Amplify provisions and
renews the TLS certificate automatically.

## Updating the deployed site

Every `git push` to `main` triggers a new Amplify build automatically — no
manual redeploy step.

### If the underlying ROI data changes

The dashboard reads only from the committed JSON in `dashboard/src/data/`;
Amplify's build does **not** re-run the Python data pipeline. When the
source CSVs or the S3 `did_roi_summary_*.csv` / `did_roi_results_*.csv`
files change:

```bash
cd dashboard
python scripts/precompute.py   # requires pandas + numpy locally
git add src/data/*.json
git commit -m "Refresh ROI data"
git push
```

That push triggers a new Amplify build with the refreshed numbers baked in.

## Environment notes

- No environment variables or secrets are needed for the build — the app is
  100% static and makes zero runtime network calls.
- `scripts/precompute.py` fetches from a **public, unsigned** S3 prefix at
  build time (locally, not in Amplify) — see `S3_BUCKET`/`S3_PREFIX` at the
  top of that script.
