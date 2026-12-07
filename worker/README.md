# WhoseMyTG Cloud (Cloudflare Worker)

Lets the extension work without users pasting a key. The Worker keeps your AI keys as encrypted
secrets and forwards requests: Groq first (fast), NVIDIA as automatic backup. It only answers your
extension, picks the models itself, and caps request and response size. Nothing is stored or logged by this code.

## One-time setup (about 10 minutes, free)

1. Install Node.js (nodejs.org) if you don't have it.
2. In a terminal, from this `worker` folder:
   ```bash
   npx wrangler login
   ```
   A browser opens: sign up / log in to Cloudflare (free plan) and click Allow.
3. Add your keys as secrets (paste each when asked; never saved in any file). Groq is the fast one; NVIDIA is the backup:
   ```bash
   npx wrangler secret put GROQ_API_KEY
   ```
   ```bash
   npx wrangler secret put NVIDIA_API_KEY
   ```
4. Find your extension's ID: open `chrome://extensions`, turn on Developer mode, copy the ID under WhoseMyTG.
   In `wrangler.toml`, replace `REPLACE_WITH_EXTENSION_ID` with it. Once the store gives the item its own ID,
   add that too, comma-separated:
   `ALLOWED_ORIGINS = "chrome-extension://localid,chrome-extension://storeid"`
5. Deploy:
   ```bash
   npx wrangler deploy
   ```
   It prints your address, like `https://whosemytg-cloud.YOURNAME.workers.dev`.
6. Point the extension at it (from the repo root), then reload the extension:
   ```bash
   python3 scripts/set-cloud-url.py https://whosemytg-cloud.YOURNAME.workers.dev
   ```
   "WhoseMyTG Cloud" now appears first in Settings and is the default. No key needed.

## Good to know
- Everyone shares your NVIDIA key's rate limit. If it gets busy, users can still switch to their own key in Settings.
- NVIDIA's free key is meant for trying models. For real traffic, move to a paid NVIDIA plan: just replace the secret (step 3) and redeploy.
- To change your key later: repeat step 3. To shut it off: `npx wrangler delete`.

## Changing models
Add a Text variable `GROQ_MODEL` or `NVIDIA_MODEL` in Settings > Variables and Secrets, then Deploy. No extension release needed.
