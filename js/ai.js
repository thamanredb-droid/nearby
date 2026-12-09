/**
 * The AI helper.
 *
 * One interface (`ask`), two brains:
 *   - local: a deterministic intent engine over the places data. No key, no
 *     network, instant. This is what runs by default and in the demo.
 *   - remote: any OpenAI-compatible chat endpoint. Set CONFIG.ai.apiKey in
 *     js/config.js and the same `ask` call routes there, with the nearby
 *     places passed as grounding context. Falls back to local on any error.
 */

import { CONFIG } from "./config.js";
import { CATEGORIES } from "./seed.js";
import { fmtDistance, isOpenNow, hoursLabel } from "./ui.js";

const CATEGORY_ALIASES = {
  restaurant: ["restaurant", "eat", "food", "dinner", "lunch", "breakfast", "meal", "dine", "biryani", "dosa", "pizza", "thali", "hungry"],
  cafe: ["cafe", "coffee", "chai", "latte", "espresso", "workspace", "laptop", "filter"],
  bakery: ["bakery", "bread", "cake", "croissant", "pastry", "sourdough"],
  bar: ["bar", "drink", "beer", "cocktail", "pub", "night out", "drinks"],
  salon: ["salon", "haircut", "hair", "barber", "grooming", "facial", "nails", "beauty"],
  spa: ["spa", "massage", "ayurveda", "steam", "relax"],
  gym: ["gym", "workout", "fitness", "weights", "training", "exercise"],
  yoga: ["yoga", "pilates", "meditation", "stretch", "breathwork"],
  clinic: ["clinic", "doctor", "physician", "sick", "fever", "checkup", "gp", "health"],
  dentist: ["dentist", "teeth", "tooth", "dental", "braces", "cavity"],
  pharmacy: ["pharmacy", "medicine", "chemist", "drugstore", "tablets", "prescription"],
  grocery: ["grocery", "groceries", "vegetables", "supermarket", "milk", "essentials", "store"],
  bookstore: ["book", "books", "bookstore", "reading", "novel", "stationery"],
  electronics: ["electronics", "phone", "sim", "charger", "repair", "gadget", "laptop repair"],
  laundry: ["laundry", "wash", "dry clean", "ironing", "clothes"],
  florist: ["flower", "flowers", "bouquet", "gift", "florist"],
  tailor: ["tailor", "stitch", "alteration", "fitting", "blouse"],
  petcare: ["pet", "vet", "dog", "cat", "grooming for dogs", "vaccination"],
  optician: ["glasses", "optician", "eye test", "lens", "spectacles", "contacts"],
  hardware: ["hardware", "tools", "plumbing", "screw", "key cutting", "repair shop"]
};

const SUGGESTIONS = [
  "Best coffee near me",
  "Somewhere for dinner tonight",
  "Cheap lunch under 10 minutes away",
  "A salon open now",
  "Where can I get medicine?",
  "Plan my Saturday morning"
];

export class AIHelper {
  constructor(provider) {
    this.provider = provider;
  }

  /**
   * @param {object} opts
   * @param {string} opts.question
   * @param {Array} opts.contextPlaces  nearby places, already distance-decorated
   * @param {{lat:number,lng:number,label:string}} opts.center
   * @param {Array<{role:string,text:string}>} opts.history
   * @returns {Promise<{text:string, placeIds:string[], suggestions:string[]}>}
   */
  async ask({ question, contextPlaces, center, history = [] }) {
    if (CONFIG.ai.apiKey) {
      try {
        return await this.remoteAsk({ question, contextPlaces, center, history });
      } catch (err) {
        console.warn("[nearby] remote AI failed, using local engine:", err);
        const local = this.localAsk({ question, contextPlaces, center });
        local.text += "\n\nThe live model could not be reached, so this answer comes from the built-in local helper.";
        return local;
      }
    }
    return this.localAsk({ question, contextPlaces, center });
  }

  /* ── Remote (OpenAI-compatible) ─────────────────────────────────────── */

  async remoteAsk({ question, contextPlaces, center, history }) {
    const compact = contextPlaces.slice(0, 40).map((p) => ({
      id: p.id, name: p.name, category: p.category, rating: p.rating, reviews: p.reviews,
      price: p.priceLevel, distance_m: Math.round(p.distance || 0), open_now: isOpenNow(p.hours),
      hours: hoursLabel(p.hours), address: p.address, tags: p.tags, about: p.about
    }));

    const system = [
      "You are Nearby's local concierge, a friendly expert on the neighbourhood around the user.",
      "Answer in at most 90 words, plain text, no markdown, no bullet lists longer than 3 items.",
      "Only recommend places from the provided list. Be specific about distance, rating and whether it is open now.",
      "If nothing fits, say so plainly and suggest the closest alternative from the list.",
      "Return strict JSON: {\"answer\": \"...\", \"placeIds\": [\"id\", ...]} with 1-3 ids."
    ].join(" ");

    const payload = {
      model: CONFIG.ai.model,
      temperature: 0.6,
      messages: [
        { role: "system", content: system },
        { role: "user", content: `User is near ${center.label} (${center.lat.toFixed(4)}, ${center.lng.toFixed(4)}). Nearby places JSON:\n${JSON.stringify(compact)}\n\nConversation so far:\n${history.slice(-4).map((m) => `${m.role}: ${m.text}`).join("\n")}\n\nQuestion: ${question}` }
      ],
      response_format: { type: "json_object" }
    };

    const res = await fetch(CONFIG.ai.endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${CONFIG.ai.apiKey}` },
      body: JSON.stringify(payload)
    });
    if (!res.ok) throw new Error(`AI endpoint returned ${res.status}`);
    const data = await res.json();
    const raw = data.choices?.[0]?.message?.content || "{}";
    const parsed = JSON.parse(raw);
    return {
      text: parsed.answer || "I could not find a good answer to that.",
      placeIds: (parsed.placeIds || []).filter((id) => contextPlaces.some((p) => p.id === id)),
      suggestions: this.followUps(question, contextPlaces)
    };
  }

  /* ── Local intent engine ────────────────────────────────────────────── */

  localAsk({ question, contextPlaces, center }) {
    const q = question.toLowerCase().trim();
    const pool = contextPlaces.length ? contextPlaces : this.provider.raw();

    if (!q) return { text: "Ask me anything about what is around you.", placeIds: [], suggestions: SUGGESTIONS };

    // Small talk / meta
    if (/^(hi|hey|hello|yo|namaste|good (morning|evening|afternoon))\b/.test(q)) {
      return {
        text: `Hi. I am your local concierge — I can see ${contextPlaces.length} places around ${center.label}. Tell me what you need and I will pick the best few: coffee, dinner, a haircut, a dentist, medicine at midnight, anything.`,
        placeIds: [],
        suggestions: SUGGESTIONS.slice(0, 4)
      };
    }
    if (/(what can you do|who are you|how do you work|help me)/.test(q)) {
      return {
        text: "I read the places around you — every category, not just restaurants — then answer in plain language: the best rated, the closest, what is open right now, what fits a budget or a plan. Ask \"dinner for two under $30\", \"salon open now\" or \"where do I get my phone fixed\". I can also talk through a plan for your evening.",
        placeIds: [],
        suggestions: SUGGESTIONS
      };
    }
    if (/(where am i|my location|what area)/.test(q)) {
      return { text: `You are centred on ${center.label} (${center.lat.toFixed(3)}, ${center.lng.toFixed(3)}). Everything I show is measured from there.`, placeIds: [], suggestions: SUGGESTIONS.slice(0, 3) };
    }

    // Named place question: "is Dyu Art Cafe good?"
    const named = pool
      .map((p) => ({ p, hit: q.includes(p.name.toLowerCase()) }))
      .filter((x) => x.hit)
      .sort((a, b) => b.p.name.length - a.p.name.length)[0];
    if (named) {
      const p = named.p;
      const open = isOpenNow(p.hours);
      return {
        text: `${p.name} is ${p.rating.toFixed(1)}★ from ${p.reviews.toLocaleString()} reviews, ${fmtDistance(p.distance)} away in ${p.area}. ${p.about} It is ${open ? "open now" : "closed right now"} (${hoursLabel(p.hours)}).`,
        placeIds: [p.id],
        suggestions: [`Other ${CATEGORIES[p.category]?.label.toLowerCase() || "places"} nearby`, "What else is good around here?"]
      };
    }

    // Category
    let category = null, catScore = 0;
    for (const [cat, words] of Object.entries(CATEGORY_ALIASES)) {
      const score = words.reduce((s, w) => (q.includes(w) ? s + w.length : s), 0);
      if (score > catScore) { catScore = score; category = cat; }
    }

    const wantsOpen = /(open now|open right now|right now|still open|this late|tonight at)/.test(q);
    const wantsClose = /(close|closest|nearest|walking|near me|nearby|around me)/.test(q);
    const wantsBest = /(best|top|highest|great|recommend|good|amazing)/.test(q);
    const wantsCheap = /(cheap|budget|affordable|inexpensive|under|less than|\$)/.test(q);
    const wantsVeg = /(veg|vegetarian|vegan)/.test(q);
    const wantsLate = /(late|midnight|night|24)/.test(q);
    const wantsPlan = /(plan|itinerary|evening|day out|date night|weekend)/.test(q);

    // Budget extraction, e.g. "under 500" / "under $30"
    const budget = q.match(/under\s*\$?\s*(\d+)/);

    let candidates = [...pool];

    if (category) candidates = candidates.filter((p) => p.category === category);
    if (wantsVeg) candidates = candidates.filter((p) => p.veg);
    if (wantsOpen) candidates = candidates.filter((p) => isOpenNow(p.hours));
    if (wantsLate) candidates = candidates.filter((p) => p.hours && p.hours.close >= 23);

    if (!candidates.length && category) candidates = pool.filter((p) => p.category === category);
    if (!candidates.length) candidates = [...pool];

    // Ranking
    const rank = (p) => {
      let score = 0;
      if (wantsBest) score += p.rating * 10;
      if (wantsClose) score += Math.max(0, 60 - (p.distance || 0) / 100);
      if (wantsCheap) score += Math.max(0, 40 - p.priceLevel * 10);
      if (wantsOpen && isOpenNow(p.hours)) score += 12;
      if (!wantsBest && !wantsClose) score += Math.max(0, 40 - (p.distance || 0) / 150) + p.rating * 3;
      return score;
    };
    candidates.sort((a, b) => rank(b) - rank(a));

    const picks = candidates.slice(0, 3);
    const catLabel = category ? CATEGORIES[category].label.toLowerCase() : "places";

    if (!picks.length) {
      return {
        text: category
          ? `I do not see a ${catLabel.replace(/s$/, "")} within your radius right now. Widen the radius in the location bar, or tell me a category and I will look again.`
          : "Nothing matched that. Try a category (coffee, salon, dentist), a plan, or a place name.",
        placeIds: [],
        suggestions: SUGGESTIONS.slice(0, 4)
      };
    }

    let intro;
    if (wantsPlan) {
      intro = `Here is a simple plan around ${center.label} — start close and work outward:`;
    } else if (wantsCheap) {
      intro = `Cheapest good ${catLabel} near ${center.label}:`;
    } else if (wantsOpen) {
      intro = `Open right now, closest first:`;
    } else if (wantsBest) {
      intro = `The best ${catLabel} within reach of ${center.label}:`;
    } else {
      intro = `Here is what I would pick for ${catLabel === "places" ? "you" : catLabel} around ${center.label}:`;
    }

    const lines = picks.map((p, i) => {
      const bits = [`${p.rating.toFixed(1)}★ (${p.reviews.toLocaleString()})`, fmtDistance(p.distance), isOpenNow(p.hours) ? "open now" : `opens ${hoursLabel(p.hours).split("–")[0].trim()}`];
      return `${i + 1}. ${p.name} — ${bits.join(" · ")}. ${(p.highlights?.[0] ? p.highlights[0] + "." : "")}`;
    });

    let tip = "";
    if (budget) {
      const limit = Number(budget[1]);
      const fits = picks.filter((p) => p.priceLevel * 8 <= limit);
      tip = fits.length ? `\nAll three sit comfortably under ${limit}.` : "";
    } else if (picks[0].category === "salon" || picks[0].category === "clinic" || picks[0].category === "dentist") {
      tip = "\nFor these, call ahead — the first place books out on weekends.";
    } else if (picks[0].category === "restaurant" || picks[0].category === "bar") {
      tip = "\nIf you want a table, going before 7pm usually skips the wait.";
    }

    return {
      text: `${intro}\n\n${lines.join("\n")}${tip}`,
      placeIds: picks.map((p) => p.id),
      suggestions: this.followUps(question, picks)
    };
  }

  followUps(question, places) {
    const cat = places[0]?.category;
    const out = [];
    if (cat) out.push(`Which of these is open now?`);
    out.push("What is the closest option?");
    if (!/cheap|budget/.test(question.toLowerCase())) out.push("Something cheaper?");
    out.push("Plan my evening from here");
    return out.slice(0, 3);
  }
}
