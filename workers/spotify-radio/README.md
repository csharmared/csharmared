# Arcade Radio — live Now Playing worker

GitHub Actions can only update about every 1–2 minutes. This Cloudflare Worker answers live Spotify Now Playing in seconds.

## Deploy (about 2 minutes)

1. Go to [Cloudflare Workers](https://workers.cloudflare.com/) → sign up / log in (free).
2. **Create Worker** → edit code → delete the template → paste everything from `worker.js`.
3. **Deploy**.
4. Worker → **Settings → Variables** → add secrets:
   - `SPOTIFY_CLIENT_ID` = your Spotify Client ID  
   - `SPOTIFY_REFRESH_TOKEN` = same refresh token you put in GitHub Actions secrets  
5. Copy the worker URL (like `https://spotify-radio.YOUR_SUBDOMAIN.workers.dev`).
6. Put that URL into `games/spotify-config.js` as `SPOTIFY_LIVE_URL`, commit/push.

The radio page will then poll Spotify every 5 seconds through this worker.
