/**
 * Nearby — one config file for every integration.
 *
 * Leave a value empty ("") and the app falls back to its demo mode for that
 * piece. Nothing here needs to be filled in for the app to work end to end:
 * demo sign-in, the local map, the seeded places data and the on-device AI
 * all run with no keys at all. See README.md for exactly what each key turns on.
 */

export const CONFIG = {
  // ── Maps ──────────────────────────────────────────────────────────────
  // Google Maps JavaScript API key (restrict it to your Pages domain).
  // Turns on: real map tiles, pan/zoom, Google markers. Empty -> built-in
  // canvas map that still plots every result at its real coordinates.
  googleMapsApiKey: "",
  // When a Maps key is present, use the Places API (New) for listings too.
  // Set false to keep the seeded dataset while still getting Google map tiles.
  useGooglePlaces: true,

  // ── Real places, no key ───────────────────────────────────────────────
  // With no Google key, listings come live from OpenStreetMap (Overpass API):
  // real shops, salons, cafes and restaurants at their real coordinates.
  // Set false to go back to the seeded demo dataset.
  useOpenData: true,
  // How far (metres) a single live lookup reaches. Wider is slower on the
  // free public servers.
  osmMaxRadiusMeters: 3000,

  // ── Sign in with Google ───────────────────────────────────────────────
  // OAuth 2.0 Web client ID from Google Cloud Console.
  // Turns on: the real Google account picker. Empty -> demo account picker.
  googleClientId: "",

  // ── Sign in with Apple ────────────────────────────────────────────────
  // Services ID configured in Apple Developer (Sign in with Apple for Web).
  // Turns on: the real Apple popup. Empty -> demo Apple account picker.
  appleClientId: "",
  appleRedirectUri: "", // e.g. https://<user>.github.io/nearby/

  // ── AI helper ─────────────────────────────────────────────────────────
  // Any OpenAI-compatible chat-completions endpoint. Turns on: real model
  // answers. Empty key -> answers are generated locally from the places data.
  ai: {
    apiKey: "",
    endpoint: "https://api.openai.com/v1/chat/completions",
    model: "gpt-4o-mini"
  },

  // ── Membership / payments ─────────────────────────────────────────────
  // "demo" runs a local checkout that unlocks instantly (no card is charged).
  // Set checkoutUrl to send members to a real hosted checkout instead; the
  // app reads ?membership=success on return. Or wire Stripe in js/membership.js.
  payments: {
    provider: "demo",
    checkoutUrl: "",
    stripePublishableKey: "",
    priceId: ""
  },

  // ── App defaults ──────────────────────────────────────────────────────
  membershipPriceUsd: 10,
  membershipTrialDays: 0,
  defaultCenter: { lat: 12.9716, lng: 77.5946, label: "Bengaluru, India" },
  defaultRadiusMeters: 5000,
  maxRadiusMeters: 8000,
  currency: "USD"
};
