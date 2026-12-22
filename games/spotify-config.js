// Spotify Arcade Radio config (public Client ID is OK for PKCE / embeds)
window.SPOTIFY_CLIENT_ID = "ae9483c57bf44eb2994f55cc4ec99c13";

// LIVE feed URL from Cloudflare Worker (updates every few seconds).
// Deploy workers/spotify-radio/worker.js then paste your workers.dev URL here.
// Example: "https://spotify-radio.yourname.workers.dev"
window.SPOTIFY_LIVE_URL = "";

// Optional: public playlist used as the always-on radio station embed
// Example: from https://open.spotify.com/playlist/37i9dQZF1DXcBWIGoYBM5M → use the ID at the end
window.SPOTIFY_RADIO_PLAYLIST_ID = "";

// Display name on the radio booth
window.SPOTIFY_DJ_NAME = "csharmared";
