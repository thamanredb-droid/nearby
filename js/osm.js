/**
 * OpenStreetMap provider — real places, no API key.
 *
 * Data comes from the Overpass API (OpenStreetMap, ODbL) and is queried live
 * in the browser for whatever point the user picks. Several public Overpass
 * endpoints are tried in turn because they are volunteer-run and occasionally
 * overloaded; if every endpoint fails the app falls back to its demo data so
 * the screen is never empty.
 *
 * Attribution is required by the ODbL: keep the "© OpenStreetMap contributors"
 * line visible wherever these results are shown.
 */

const ENDPOINTS = [
  "https://overpass-api.de/api/interpreter",
  "https://overpass.kumi.systems/api/interpreter",
  "https://maps.mail.ru/osm/tools/overpass/api/interpreter",
  "https://overpass.osm.ch/api/interpreter"
];

/* OSM tags → the app's category vocabulary. Order matters: the first match wins. */
const TAG_RULES = [
  [{ amenity: ["restaurant", "fast_food", "food_court"] }, "restaurant"],
  [{ amenity: ["cafe", "ice_cream"] }, "cafe"],
  [{ shop: ["bakery", "pastry", "confectionery"] }, "bakery"],
  [{ amenity: ["bar", "pub", "biergarten", "nightclub"] }, "bar"],
  [{ shop: ["hairdresser", "beauty"], amenity: ["spa"] }, "salon"],
  [{ leisure: ["spa"], shop: ["massage"] }, "spa"],
  [{ leisure: ["fitness_centre", "sports_centre"], amenity: ["gym"] }, "gym"],
  [{ leisure: ["yoga"], amenity: ["yoga"], shop: ["yoga"] }, "yoga"],
  [{ amenity: ["clinic", "doctors", "hospital", "health_post"] }, "clinic"],
  [{ amenity: ["dentist"], shop: ["dental"] }, "dentist"],
  [{ amenity: ["pharmacy", "chemist"] }, "pharmacy"],
  [{ shop: ["supermarket", "convenience", "greengrocer", "butcher", "general", "grocery"] }, "grocery"],
  [{ shop: ["books", "stationery", "newsagent"] }, "bookstore"],
  [{ shop: ["electronics", "mobile_phone", "computer", "appliance"] }, "electronics"],
  [{ shop: ["laundry", "dry_cleaning"], amenity: ["laundry"] }, "laundry"],
  [{ shop: ["florist", "garden_centre"] }, "florist"],
  [{ shop: ["tailor", "clothes", "fabric"] }, "tailor"],
  [{ shop: ["pet", "pet_grooming"], amenity: ["veterinary"] }, "petcare"],
  [{ shop: ["optician", "eyewear"] }, "optician"],
  [{ shop: ["hardware", "doityourself", "paint", "trade"] }, "hardware"]
];

const QUERY_TAGS =
  '["amenity"~"^(restaurant|fast_food|food_court|cafe|ice_cream|bar|pub|biergarten|nightclub|spa|gym|yoga|clinic|doctors|hospital|health_post|dentist|pharmacy|chemist|laundry|veterinary)$"]' +
  '["shop"~"^(bakery|pastry|confectionery|hairdresser|beauty|massage|yoga|dental|supermarket|convenience|greengrocer|butcher|general|grocery|books|stationery|newsagent|electronics|mobile_phone|computer|appliance|laundry|dry_cleaning|florist|garden_centre|tailor|clothes|fabric|pet|pet_grooming|optician|eyewear|hardware|doityourself|paint|trade)$"]' +
  '["leisure"~"^(fitness_centre|sports_centre|spa|yoga)$"]';

const TIMEOUT_MS = 9000;
const TOTAL_BUDGET_MS = 20000;
const CACHE_TTL_MS = 10 * 60 * 1000;
const cache = new Map();

function cacheKey(center, radius) {
  return `${center.lat.toFixed(3)},${center.lng.toFixed(3)}@${Math.round(radius)}`;
}

function classify(tags) {
  for (const [rule, category] of TAG_RULES) {
    for (const [key, values] of Object.entries(rule)) {
      if (values.includes(tags[key])) return category;
    }
  }
  return null;
}

/** "Mo-Su 09:00-22:00" / "24/7" / "Mo-Fr 08:00-18:00; Sa 09:00-13:00" → {open, close} */
function parseHours(raw) {
  if (!raw) return null;
  if (/24\/7/.test(raw)) return { open: 0, close: 24 };
  const matches = [...raw.matchAll(/(\d{1,2}):(\d{2})\s*-\s*(\d{1,2}):(\d{2})/g)];
  if (!matches.length) return null;
  const zoom = (h, m) => Number(h) + Number(m) / 60;
  let minOpen = Infinity, maxClose = -Infinity;
  for (const m of matches) {
    minOpen = Math.min(minOpen, zoom(m[1], m[2]));
    maxClose = Math.max(maxClose, zoom(m[3], m[4]));
  }
  if (!Number.isFinite(minOpen) || !Number.isFinite(maxClose)) return null;
  return { open: Math.round(minOpen * 10) / 10, close: Math.round(maxClose * 10) / 10 };
}

function addressOf(tags) {
  const parts = [
    [tags["addr:housenumber"], tags["addr:street"]].filter(Boolean).join(" "),
    tags["addr:suburb"] || tags["addr:neighbourhood"],
    tags["addr:city"] || tags["addr:town"] || tags["addr:village"]
  ].filter(Boolean);
  return parts.join(", ");
}

function toPlace(el) {
  const tags = el.tags || {};
  const category = classify(tags);
  if (!category) return null;

  const name = tags.name || tags["name:en"];
  if (!name) return null; // unnamed points are noise in a listing app

  const lat = el.lat ?? el.center?.lat;
  const lng = el.lon ?? el.center?.lon;
  if (typeof lat !== "number" || typeof lng !== "number") return null;

  const cuisine = tags.cuisine ? tags.cuisine.split(";").map((c) => c.replace(/_/g, " ")).join(", ") : "";
  const description = tags.description || "";

  return {
    id: `osm-${el.type}-${el.id}`,
    name,
    category,
    rating: null,          // OSM has no ratings; the UI says "New on the map"
    reviews: 0,
    priceLevel: null,
    lat,
    lng,
    area: tags["addr:suburb"] || tags["addr:city"] || "",
    address: addressOf(tags),
    phone: tags.phone || tags["contact:phone"] || "",
    website: tags.website || tags["contact:website"] || "",
    hours: parseHours(tags.opening_hours),
    openDays: tags.opening_hours && /24\/7/.test(tags.opening_hours) ? "Every day" : (tags.opening_hours || ""),
    tags: [tags.amenity, tags.shop, tags.leisure, tags.cuisine].filter(Boolean),
    veg: tags["diet:vegetarian"] === "yes" ? true : null,
    about: description || (cuisine ? `Serves ${cuisine}.` : ""),
    highlights: [
      tags.wheelchair === "yes" ? "Wheelchair access" : null,
      tags["payment:cards"] === "yes" || tags["payment:credit_cards"] === "yes" ? "Card accepted" : null,
      tags.outdoor_seating === "yes" ? "Outdoor seating" : null,
      tags.delivery === "yes" ? "Delivery" : null
    ].filter(Boolean),
    photo: null,
    real: true,
    source: "OpenStreetMap"
  };
}

async function query(endpoint, body, radius, center) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const res = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ data: body }),
      signal: controller.signal
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const json = await res.json();
    if (!Array.isArray(json.elements)) throw new Error("unexpected response");
    return json.elements;
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Real nearby places from OpenStreetMap.
 * @param {{lat:number,lng:number}} center
 * @param {number} radius metres
 * @returns {Promise<{places: object[], endpoint: string}|null>} null when every endpoint failed
 */
export async function searchOSM(center, radius) {
  const key = cacheKey(center, radius);
  const hit = cache.get(key);
  if (hit && Date.now() - hit.at < CACHE_TTL_MS) return hit.value;

  const q = `[out:json][timeout:20];nwr(around:${Math.round(radius)},${center.lat.toFixed(5)},${center.lng.toFixed(5)})${QUERY_TAGS};out center 250;`;

  const started = Date.now();
  for (const endpoint of ENDPOINTS) {
    if (Date.now() - started > TOTAL_BUDGET_MS) break;
    try {
      const elements = await query(endpoint, q, radius, center);
      const places = elements.map(toPlace).filter(Boolean);
      if (!places.length) continue; // empty means the mirror is stale — try the next one
      const value = { places, endpoint };
      cache.set(key, { at: Date.now(), value });
      return value;
    } catch (err) {
      console.warn(`[osm] ${endpoint} failed:`, err.message);
    }
  }
  return null;
}

export const OSM_ATTRIBUTION = "© OpenStreetMap contributors";
