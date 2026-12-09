# Nearby

**Everything near you — shops, salons, restaurants, clinics, anything — on one map, with an AI concierge that tells you which one to pick.**

A complete, static web app: landing page, Google/Apple sign-in, a precise-location map with every category of place, detail pages, your lookup history, and a $10/month membership that unlocks the AI helper (with voice).

It runs with **zero API keys** — demo sign-in, a built-in canvas map, 46 seeded sample listings and an on-device AI engine. Add keys to switch each piece to the real service.

- **Live site:** https://thamanredb-droid.github.io/nearby/
- **Source:** https://github.com/thamanredb-droid/nearby

---

## What's in the box

| | |
|---|---|
| **Landing page** | Sells the app before login: hero, features, how it works, AI pitch, pricing, FAQ. |
| **Auth** | Continue with Google / Apple. First sign-in fills name, email and avatar into the profile. Demo account picker works with no keys. |
| **Browse** | Pick a location (device GPS or any area), see every category nearby on a map and a distance-sorted list, filter by category or "open now", search. |
| **Detail view** | Ratings, price level, hours, address, phone, directions, highlights, similar places. |
| **History** | Every place opened and question asked, under the profile icon. |
| **AI helper** | Top-right beside the profile avatar. Opens as a panel beside the map and stays with you as you browse. Answers from the places around you, highlights its picks, reads answers aloud. |
| **Voice** | Off by default. Turn it on in the AI panel (mic icon) or in Account → Preferences. Uses the browser's speech recognition. |
| **Membership** | Browsing is free forever. The AI is locked behind a $10/month membership: locked panel → upgrade screen → demo checkout → unlocked. |
| **No backend** | Pure static HTML/CSS/JS (ES modules, no build step). Profile, history and membership live in `localStorage`. |

---

## Run it locally

```bash
npx serve .          # or: python3 -m http.server 8080
```

Open `http://localhost:8080`. Click **Get started** → pick a demo account → browse. Click **Nearby AI** → upgrade → pay with the pre-filled demo card (`4242 4242 4242 4242`) → the AI unlocks.

That's the entire setup. No keys, no server, no build.

---

## Where to paste each key

Everything lives in **one file: [`js/config.js`](js/config.js)**.

```js
export const CONFIG = {
  googleMapsApiKey: "",   // ← Google Maps + Places
  googleClientId: "",     // ← Sign in with Google
  appleClientId: "",      // ← Sign in with Apple
  appleRedirectUri: "",   // ← e.g. https://you.github.io/nearby/
  ai: {
    apiKey: "",           // ← any OpenAI-compatible key
    endpoint: "https://api.openai.com/v1/chat/completions",
    model: "gpt-4o-mini"
  },
  payments: {
    provider: "demo",     // "demo" | "hosted"
    checkoutUrl: "",      // ← Stripe Payment Link / hosted checkout
    stripePublishableKey: "",
    priceId: ""
  }
};
```

| Key | What it turns on | What happens without it |
|---|---|---|
| `googleMapsApiKey` | Real Google map tiles, pan/zoom, Google markers, **live places** from the Places API (New), and Google Places autocomplete in the location picker | Built-in canvas map that still plots every result at its true coordinates; seeded sample listings; preset area picker |
| `googleClientId` | The real Google account picker (Google Identity Services) | Demo account picker — same user object, same profile fill |
| `appleClientId` + `appleRedirectUri` | The real Apple ID popup (Sign in with Apple JS) | Demo Apple ID picker |
| `ai.apiKey` | Real model answers from any OpenAI-compatible endpoint, grounded in the nearby places | On-device intent engine answers from the same places data |
| `payments.checkoutUrl` | Sends members to a hosted checkout; returning with `?membership=success` unlocks | Local demo checkout — nothing is charged |

Set `CONFIG.useGooglePlaces = false` if you want Google **map tiles** but want to keep the seeded dataset.

---

## Setup guides

### 1. Google Maps + Places (5 minutes)

1. [Google Cloud Console](https://console.cloud.google.com/) → create a project → **APIs & Services → Library**.
2. Enable **Maps JavaScript API** and **Places API (New)**.
3. **Credentials → Create credentials → API key**.
4. Restrict the key: *HTTP referrers* → `https://<your-user>.github.io/nearby/*` and `http://localhost:8080/*`.
5. Paste it into `CONFIG.googleMapsApiKey`.

The app loads the Maps JS SDK on demand (`js/map.js`) and calls `Place.searchNearby` (`js/places.js`). Results are mapped onto the same internal shape as the seed data, so no UI code changes.

> Places API (New) is a paid API with a monthly free credit. The app requests only the fields it displays.

### 2. Sign in with Google

1. Same project → **APIs & Services → OAuth consent screen** (External, add your email as a test user).
2. **Credentials → Create credentials → OAuth client ID → Web application**.
3. **Authorized JavaScript origins:** `https://<your-user>.github.io` and `http://localhost:8080`. (No redirect URI needed — Google Identity Services returns a JWT credential to the page.)
4. Paste the client ID into `CONFIG.googleClientId`.

`js/auth.js` loads `accounts.google.com/gsi/client`, renders Google's button, decodes the returned ID token and writes name/email/picture to the profile.

### 3. Sign in with Apple

1. [Apple Developer](https://developer.apple.com/account/) → **Certificates, Identifiers & Profiles**.
2. Create an **App ID** and a **Services ID** (e.g. `com.yourname.nearby.web`).
3. Configure the Services ID for **Sign in with Apple for Web**: add your domain and the return URL `https://<your-user>.github.io/nearby/`.
4. Paste the Services ID into `CONFIG.appleClientId` and the return URL into `CONFIG.appleRedirectUri`.

`js/auth.js` loads Apple's JS, calls `AppleID.auth.signIn()` in a popup and decodes the returned `id_token`.

> Both flows fail gracefully: if the SDK can't load or the popup is cancelled, the app falls back to the demo picker and tells the user.

### 4. The AI helper

Point it at any OpenAI-compatible chat-completions endpoint (OpenAI, Groq, Together, OpenRouter, a local Ollama gateway, your own proxy):

```js
ai: { apiKey: "sk-…", endpoint: "https://api.openai.com/v1/chat/completions", model: "gpt-4o-mini" }
```

The client (`js/ai.js`) sends the 40 nearest places as JSON grounding context plus the last turns of conversation, and asks for `{ answer, placeIds }` back. Returned ids become tappable place cards and are highlighted on the map. Any error falls back to the local engine, so the panel never dead-ends.

> A browser-side key is visible to anyone using the site. That's fine for a personal demo; for a public launch route the call through a tiny serverless function instead and point `endpoint` at it.

### 5. Payments

The gate itself is real: `store.state.membership.active` is the only thing that unlocks the AI, and every gated entry point checks it.

**Demo mode (default):** a local checkout form unlocks instantly, nothing is charged, no data leaves the browser.

**Hosted checkout (recommended, no server):**
1. Create a [Stripe Payment Link](https://stripe.com/docs/payment-links) for a $10/month recurring price.
2. Set the link's *after-payment redirect* to `https://<your-user>.github.io/nearby/?membership=success`.
3. Fill in `CONFIG.payments.checkoutUrl`. The app opens it with `client_reference_id` and `return_url` query params, and `handleReturnFromCheckout()` unlocks on return.

**Stripe.js in-app:** set `stripePublishableKey` and replace the marked branch in `startCheckout()` (`js/membership.js`) with `stripe.redirectToCheckout({ lineItems: [{ price, quantity: 1 }], mode: "subscription" })`.

> The return-URL unlock is client-side and therefore spoofable — acceptable for a demo, but a real product must verify the subscription server-side (a webhook + a signed session) before unlocking.

---

## What is real vs demo

| Piece | Demo (no keys) | With keys |
|---|---|---|
| **Places data** | **Real places from OpenStreetMap**, queried live in the browser through the Overpass API at whatever point you pick — no key, no signup. Only if every public Overpass mirror is unreachable does it fall back to the 46 sample listings (the footer line says which you are seeing) | Live Google Places (New) results, mapped into the same shape |
| **Map** | Custom canvas map: real coordinates projected, streets/parks/river drawn, radius ring, clickable pins, hover tooltips | Google Maps JS with a dark style and Google markers |
| **Sign-in** | Account picker with three demo profiles, or type any name/email | Google Identity Services / Apple JS, real JWT, real name/email/picture |
| **AI** | Local intent engine: category, budget, "best", "closest", "open now", named places, plans, voice; answers grounded in local data | Any OpenAI-compatible model, same UI and grounding |
| **Voice** | Web Speech API (works in Chrome/Edge; the mic is hidden where unsupported) | Same |
| **Membership** | Real gate + real state transitions, demo checkout that charges nothing | Hosted Stripe checkout, unlock on return (verify server-side for production) |
| **Storage** | `localStorage` — profile, history, membership | Same (no backend) |

OpenStreetMap places are the real ones on the ground (names, coordinates, addresses, phone and opening hours where mappers recorded them) and carry no star ratings — OSM does not have them, so those cards say "New on the map" rather than inventing a score. OpenStreetMap data is ODbL: keep the "© OpenStreetMap contributors" line visible.

The fallback sample listings are fiction: those names, reviews and phone numbers are invented. The Bengaluru neighbourhoods and coordinates are real so the map behaves correctly.

---

## Live data and your location

Listings come from OpenStreetMap's Overpass API, called directly from the browser — several public mirrors are tried in turn (`js/osm.js`). Nothing is proxied, so there is no server to run and no key to paste; if a network blocks Overpass the app says so in the footer and shows the sample set.

Location is never faked: the app asks the browser for a precise fix on first use, and while it has no fix it labels the screen "You're seeing Bengaluru — tap to use your real location" instead of pretending that is where you are.

## Deploy

The repo is already published with GitHub Pages from the `main` branch root.

To do it yourself:

```bash
git init && git add . && git commit -m "Nearby"
gh repo create nearby --public --source=. --push
gh api -X POST repos/:owner/nearby/pages -f 'source[branch]=main' -f 'source[path]=/'
```

Or in the repo: **Settings → Pages → Source: Deploy from a branch → `main` / `/ (root)`**.

No build step, no Jekyll (`.nojekyll` is included), no environment variables. A custom domain works too — add it under Pages settings and update the OAuth/Maps origins.

---

## Project structure

```
index.html            single entry point
css/app.css           tokens, primitives, landing
css/screen.css        signed-in app: shell, list, map, AI, drawer, modals
js/config.js          ← every key and default lives here
js/app.js             boot + hash router
js/landing.js         landing page
js/browse.js          browse screen, filters, location, detail drawer
js/views.js           activity + account pages
js/chat.js            AI panel, chat, voice
js/map.js             Google Maps or canvas map, one API
js/places.js          places provider (demo + Google Places)
js/seed.js            categories, areas, 46 sample listings
js/ai.js              AI client (remote + local intent engine)
js/auth.js            Google / Apple / demo sign-in
js/membership.js      gate, upgrade screen, checkout
js/store.js           state + localStorage
js/ui.js              DOM helpers, icons, toasts, modal
```

### Swapping a provider

- **Places:** implement `search(center, opts) → { items }` in `js/places.js`; each item needs `id, name, category, rating, reviews, priceLevel, lat, lng, address, hours, phone, about, highlights`.
- **Map:** `NearbyMap` in `js/map.js` exposes `render({center, places, selectedId})` and `onSelect`. The canvas fallback is ~200 lines if you'd rather use Mapbox or Leaflet.
- **AI:** `AIHelper.ask({question, contextPlaces, center, history})` returns `{ text, placeIds, suggestions }`. Point it anywhere.
- **Auth:** `signIn(provider)` in `js/auth.js` must end with `store.signIn({name, email, picture, provider})`.

---

## Privacy

Nothing leaves the browser in the default build: location is used in memory (and saved locally with your permission), history and membership are `localStorage` only, and there is no analytics, no cookies, no server. Adding a Maps key sends coordinates to Google; adding an AI key sends the question and the nearby listings to that provider. Both are documented above so you can decide.

---

## Roadmap ideas

- Server-side membership verification (Stripe webhook + signed session)
- "Directions from here" with a multi-stop route for AI plans
- Saved collections and shareable lists
- Offline mode (service worker + cached listings)
- Real photos via the Places API photo endpoint

---

MIT licensed.
