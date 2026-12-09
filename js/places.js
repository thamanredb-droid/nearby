/**
 * Places provider.
 *
 * One interface, two implementations:
 *   - demo (default): curated seed data + deterministic synthetic data for any
 *     other coordinate, so the app is never empty.
 *   - real: Google Places API (New) — `searchNearby`. Drop your key into
 *     js/config.js and flip `useGooglePlaces`. See README for the mapping.
 */

import { SEED_PLACES, CATEGORIES, SYNTH_POOLS } from "./seed.js";
import { haversine, isOpenNow } from "./ui.js";
import { CONFIG } from "./config.js";
import { searchOSM } from "./osm.js";

const BLR = { lat: 12.9716, lng: 77.5946, label: "Bengaluru, India" };
const SYNTH_RADIUS = 26000; // a curated set is "nearby" within this distance

let googlePlacesPromise = null;

/* ────────────────────────────────────────────────────────────────────────── */
/* Deterministic pseudo-random generator, seeded by coordinates.              */
/* ────────────────────────────────────────────────────────────────────────── */

function seededRandom(seed) {
  let s = 0;
  for (let i = 0; i < seed.length; i++) s = (s * 31 + seed.charCodeAt(i)) >>> 0;
  return function () {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

const STREETS = ["Main Road", "Market Street", "5th Cross", "Station Road", "Hill Road", "Lake View Road", "Park Lane", "Old Post Office Road", "Temple Street", "Mill Road"];
const HIGHLIGHT_POOL = ["Friendly staff", "Good for groups", "Card accepted", "Parking nearby", "Wheelchair access", "Locally owned"];
const CATS = Object.keys(CATEGORIES);

function synthPlaces(center, label, count = 30) {
  const rnd = seededRandom(`${center.lat.toFixed(2)},${center.lng.toFixed(2)}`);
  const out = [];
  const usedNames = new Set();

  for (let i = 0; i < count; i++) {
    const cat = CATS[i % CATS.length];
    const pool = SYNTH_POOLS[cat] || ["Local Place"];
    let name = pool[Math.floor(rnd() * pool.length)];
    if (usedNames.has(name)) name += ` ${["II", "& Co", "Express", "Corner"][i % 4]}`;
    usedNames.add(name);

    // Distribute points in a disc so results look like a neighbourhood.
    const angle = rnd() * Math.PI * 2;
    const dist = 120 + Math.sqrt(rnd()) * 2400;
    const lat = center.lat + (dist * Math.cos(angle)) / 111320;
    const lng = center.lng + (dist * Math.sin(angle)) / (111320 * Math.cos((center.lat * Math.PI) / 180));
    const open = [8, 9, 10, 11, 12][Math.floor(rnd() * 5)];
    const close = open + 9 + Math.floor(rnd() * 4);

    out.push({
      id: `synth-${center.lat.toFixed(2)}-${center.lng.toFixed(2)}-${i}`,
      name,
      category: cat,
      rating: Math.round((3.7 + rnd() * 1.2) * 10) / 10,
      reviews: 30 + Math.floor(rnd() * 900),
      priceLevel: 1 + Math.floor(rnd() * 3),
      lat, lng, area: label,
      address: `${Math.floor(rnd() * 120) + 1}, ${STREETS[Math.floor(rnd() * STREETS.length)]}, ${label}`,
      phone: "+1 555 0100",
      hours: { open, close: Math.min(24, close) },
      openDays: "Mon–Sun",
      tags: [],
      veg: cat === "cafe" || cat === "bakery" ? true : null,
      about: `A neighbourhood ${CATEGORIES[cat].label.toLowerCase().replace(/s$/, "")} in ${label}. Sample listing — real data comes from the Places API.`,
      highlights: HIGHLIGHT_POOL.slice(Math.floor(rnd() * 2), Math.floor(rnd() * 2) + 3),
      sample: true
    });
  }
  return out;
}

/* ────────────────────────────────────────────────────────────────────────── */
/* Public provider                                                            */
/* ────────────────────────────────────────────────────────────────────────── */

export class PlacesProvider {
  constructor() {
    this.demoIndex = new Map(SEED_PLACES.map((p) => [p.id, p]));
    this.registry = new Map(this.demoIndex);
    for (const p of SEED_PLACES) p.sample = true;
  }

  /** Synchronous lookup for anything already fetched this session. */
  getSync(id) {
    return this.registry.get(id) || this.demoIndex.get(id) || null;
  }

  /** All raw records available without Google (used by AI + search). */
  raw() {
    return SEED_PLACES;
  }

  /**
   * Nearby search. Returns records decorated with `distance` (metres).
   * @param {{lat:number,lng:number,label?:string}} center
   * @param {{radius?:number, category?:string, query?:string, openNow?:boolean}} opts
   */
  async search(center, opts = {}) {
    let radius = opts.radius ?? CONFIG.defaultRadiusMeters;
    let pool;

    this.live = false;

    if (CONFIG.googleMapsApiKey && CONFIG.useGooglePlaces) {
      pool = await this.googleSearch(center, opts);
      this.live = true;
      this.source = "google";
    } else if (CONFIG.useOpenData !== false) {
      // Real OpenStreetMap data, straight from the browser — no key.
      // The query radius is capped so public Overpass servers stay fast.
      radius = Math.min(radius, CONFIG.osmMaxRadiusMeters || 3000);
      const live = await searchOSM(center, radius);
      if (live) {
        pool = live.places;
        this.live = true;
        this.source = "openstreetmap";
      } else {
        pool = this.demoSearch(center, opts);
        this.source = "demo";
      }
    } else {
      pool = this.demoSearch(center, opts);
      this.source = "demo";
    }

    let items = pool.map((p) => ({ ...p, distance: haversine(center, p) }));

    // Keep the search radius honest. If the area is sparse, keep the nearest
    // few anyway so the screen is never empty (flagged to the UI as expanded).
    const inside = items.filter((p) => p.distance <= radius);
    if (inside.length >= 6) items = inside;
    else items = items.sort((a, b) => a.distance - b.distance).slice(0, 10);

    if (opts.category && opts.category !== "all") items = items.filter((p) => p.category === opts.category);

    if (opts.query) {
      const q = opts.query.toLowerCase().trim();
      const words = q.split(/\s+/).filter(Boolean);
      items = items.filter((p) => {
        const hay = [p.name, p.category, p.about, ...(p.tags || []), ...(p.highlights || []), p.address].join(" ").toLowerCase();
        return words.every((w) => hay.includes(w)) || p.name.toLowerCase().includes(q);
      });
    }

    if (opts.openNow) items = items.filter((p) => isOpenNow(p.hours));

    items.sort((a, b) => a.distance - b.distance);
    for (const p of items) this.registry.set(p.id, p);
    return { items, radius, total: items.length };
  }

  demoSearch(center, opts) {
    const nearBengaluru = haversine(center, BLR) < SYNTH_RADIUS;
    let pool = nearBengaluru ? SEED_PLACES : synthPlaces(center, opts.label || "your area");
    // Within Bengaluru but away from the curated cluster (Whitefield etc.):
    // top up with synthetic listings so the map still feels alive.
    if (nearBengaluru) {
      const within5k = SEED_PLACES.filter((p) => haversine(center, p) < 5000).length;
      if (within5k < 12) pool = [...pool, ...synthPlaces(center, opts.label || "your area", 14)];
    }
    return pool;
  }

  async googleSearch(center, opts) {
    const google = await loadGooglePlaces();
    const { Place, SearchNearbyRankPreference } = google.maps.places;

    const request = {
      locationRestriction: { center: { lat: center.lat, lng: center.lng }, radius: opts.radius ?? CONFIG.defaultRadiusMeters },
      maxResultCount: 20,
      rankPreference: SearchNearbyRankPreference.DISTANCE,
      fields: ["id", "displayName", "formattedAddress", "location", "rating", "userRatingCount", "priceLevel", "regularOpeningHours", "internationalPhoneNumber", "types", "editorialSummary", "photos"]
    };
    if (opts.category && opts.category !== "all") request.includedTypes = [opts.category];

    const { places } = await Place.searchNearby(request);
    return (places || []).map(mapGooglePlace);
  }

  /** Fetch one place by id (works for both providers). */
  async get(id, known = []) {
    const mem = known.find((p) => p.id === id);
    if (mem) return mem;
    if (this.demoIndex.has(id)) return this.demoIndex.get(id);
    if (id.startsWith("synth-")) return this.synthById(id) || null;
    return null;
  }

  synthById(id) {
    const [, lat, lng] = id.split("-");
    const center = { lat: Number(lat), lng: Number(lng) };
    return synthPlaces(center, "your area", 40).find((p) => p.id === id) || null;
  }
}

/* ────────────────────────────────────────────────────────────────────────── */
/* Google Places loader + type mapping                                       */
/* ────────────────────────────────────────────────────────────────────────── */

function loadGooglePlaces() {
  if (googlePlacesPromise) return googlePlacesPromise;
  googlePlacesPromise = new Promise((resolve, reject) => {
    if (window.google?.maps?.places?.Place) return resolve(window.google.maps);
    const s = document.createElement("script");
    s.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(CONFIG.googleMapsApiKey)}&v=weekly&libraries=places,marker`;
    s.async = true;
    s.onload = () => resolve(window.google.maps);
    s.onerror = () => reject(new Error("Google Maps failed to load"));
    document.head.append(s);
  });
  return googlePlacesPromise;
}

/** Map Google's primary types onto our category vocabulary. */
const GOOGLE_TYPE_MAP = {
  restaurant: "restaurant", meal_takeaway: "restaurant", meal_delivery: "restaurant",
  cafe: "cafe", coffee_shop: "cafe", bakery: "bakery",
  bar: "bar", night_club: "bar",
  hair_salon: "salon", beauty_salon: "salon", barber_shop: "salon",
  spa: "spa", massage: "spa",
  gym: "gym", fitness_center: "gym", yoga_studio: "yoga",
  doctor: "clinic", medical_clinic: "clinic", hospital: "clinic",
  dentist: "dentist", dental_clinic: "dentist",
  pharmacy: "pharmacy", drugstore: "pharmacy",
  grocery_store: "grocery", supermarket: "grocery", convenience_store: "grocery",
  book_store: "bookstore",
  electronics_store: "electronics", mobile_phone_store: "electronics",
  laundry: "laundry",
  florist: "florist",
  tailor: "tailor",
  veterinary_care: "petcare", pet_store: "petcare",
  optician: "optician",
  hardware_store: "hardware"
};

function mapGooglePlace(p) {
  const type = (p.types || []).find((t) => GOOGLE_TYPE_MAP[t]);
  const category = GOOGLE_TYPE_MAP[type] || "restaurant";
  const hours = p.regularOpeningHours;
  let open = 9, close = 21;
  if (hours?.periods?.length) {
    const d = hours.periods[0].open;
    open = (d.hour ?? 9) + (d.minute ?? 0) / 60;
    close = (hours.periods[0].close?.hour ?? 21) + (hours.periods[0].close?.minute ?? 0) / 60;
  }
  return {
    id: p.id,
    name: p.displayName?.text || p.displayName || "Unnamed place",
    category,
    rating: p.rating || 0,
    reviews: p.userRatingCount || 0,
    priceLevel: p.priceLevel ? Math.max(1, Math.min(4, p.priceLevel - 1)) : 2,
    lat: p.location?.lat(),
    lng: p.location?.lng(),
    area: p.formattedAddress?.split(",").slice(-3, -2)[0]?.trim() || "",
    address: p.formattedAddress || "",
    phone: p.internationalPhoneNumber || "",
    hours: { open: Math.floor(open), close: Math.ceil(close) },
    openDays: "See listing",
    tags: (p.types || []).slice(0, 4).map((t) => t.replace(/_/g, " ")),
    about: p.editorialSummary?.text || "",
    highlights: [],
    photo: p.photos?.[0]?.getUrl?.({ maxWidth: 800 }) || null,
    real: true
  };
}
