/**
 * Arcade Radio live Now Playing API (Cloudflare Worker)
 *
 * Secrets to set in the Worker:
 *   SPOTIFY_CLIENT_ID
 *   SPOTIFY_REFRESH_TOKEN
 *
 * Optional:
 *   ALLOW_ORIGIN  (default *)
 */
export default {
  async fetch(request, env) {
    const origin = env.ALLOW_ORIGIN || "*";
    if (request.method === "OPTIONS") {
      return new Response(null, {
        headers: corsHeaders(origin),
      });
    }

    try {
      const token = await refreshAccessToken(env);
      const np = await fetch("https://api.spotify.com/v1/me/player/currently-playing", {
        headers: { Authorization: `Bearer ${token}` },
      });

      const fetchedAt = new Date().toISOString();
      if (np.status === 204) {
        return json(
          {
            is_playing: false,
            progress_ms: 0,
            fetched_at: fetchedAt,
            track: null,
            message: "DJ is idle — nothing currently playing on Spotify.",
            live: true,
          },
          origin
        );
      }

      if (!np.ok) {
        const body = await np.text();
        return json(
          {
            is_playing: false,
            progress_ms: 0,
            fetched_at: fetchedAt,
            track: null,
            message: `Spotify API error ${np.status}: ${body.slice(0, 200)}`,
            live: true,
          },
          origin,
          502
        );
      }

      const raw = await np.json();
      const item = raw.item || {};
      const images = (item.album && item.album.images) || [];
      const payload = {
        is_playing: Boolean(raw.is_playing),
        progress_ms: raw.progress_ms || 0,
        fetched_at: fetchedAt,
        track: item.id
          ? {
              id: item.id,
              name: item.name,
              artists: (item.artists || []).map((a) => a.name),
              image: images[0] ? images[0].url : null,
              external_url: (item.external_urls && item.external_urls.spotify) || null,
              uri: item.uri,
            }
          : null,
        message: item.id ? null : "No track metadata returned.",
        live: true,
      };
      return json(payload, origin);
    } catch (err) {
      return json(
        {
          is_playing: false,
          progress_ms: 0,
          fetched_at: new Date().toISOString(),
          track: null,
          message: String(err && err.message ? err.message : err),
          live: true,
        },
        origin,
        500
      );
    }
  },
};

function corsHeaders(origin) {
  return {
    "Access-Control-Allow-Origin": origin,
    "Access-Control-Allow-Methods": "GET, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    "Cache-Control": "no-store",
  };
}

function json(data, origin, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      ...corsHeaders(origin),
    },
  });
}

async function refreshAccessToken(env) {
  if (!env.SPOTIFY_CLIENT_ID || !env.SPOTIFY_REFRESH_TOKEN) {
    throw new Error("Missing SPOTIFY_CLIENT_ID or SPOTIFY_REFRESH_TOKEN worker secrets");
  }
  const body = new URLSearchParams({
    grant_type: "refresh_token",
    refresh_token: env.SPOTIFY_REFRESH_TOKEN,
    client_id: env.SPOTIFY_CLIENT_ID,
  });
  const res = await fetch("https://accounts.spotify.com/api/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body,
  });
  const data = await res.json();
  if (!res.ok || !data.access_token) {
    throw new Error(data.error_description || data.error || "Token refresh failed");
  }
  return data.access_token;
}
