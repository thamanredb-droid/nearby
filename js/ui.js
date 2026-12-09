/** Tiny DOM helpers, formatting and shared UI primitives. */

export const $ = (sel, root = document) => root.querySelector(sel);
export const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

/** Hyperscript: h('div.card', {onclick}, child...) */
export function h(tag, props, ...children) {
  const parts = tag.split(".");
  const name = parts.shift() || "div";
  let id = "";
  const classes = [];
  for (const part of parts) {
    if (!part) continue;
    const hash = part.indexOf("#");
    if (hash === 0) { id = part.slice(1); continue; }
    if (hash > 0) { classes.push(part.slice(0, hash)); id = part.slice(hash + 1); continue; }
    classes.push(part);
  }
  const el = document.createElement(name);
  if (id) el.id = id;
  if (classes.length) el.className = classes.join(" ");
  if (props && (typeof props !== "object" || props instanceof Node || Array.isArray(props))) {
    children.unshift(props);
    props = null;
  }
  for (const [k, v] of Object.entries(props || {})) {
    if (v === null || v === undefined || v === false) continue;
    if (k === "class") el.className = [el.className, v].filter(Boolean).join(" ");
    else if (k === "html") el.innerHTML = v;
    else if (k === "text") el.textContent = v;
    else if (k === "style" && typeof v === "object") {
      for (const [prop, val] of Object.entries(v)) {
        if (prop.startsWith("--")) el.style.setProperty(prop, val);
        else el.style[prop] = val;
      }
    }
    else if (k.startsWith("on") && typeof v === "function") el.addEventListener(k.slice(2).toLowerCase(), v);
    else if (k === "dataset") Object.assign(el.dataset, v);
    else el.setAttribute(k, v === true ? "" : v);
  }
  for (const c of children.flat(4)) {
    if (c === null || c === undefined || c === false) continue;
    if (c instanceof Node) el.append(c);
    else if (typeof c === "object" && (c.html || c.text)) {
      if (c.html) {
        const span = document.createElement("span");
        span.innerHTML = c.html;
        el.append(span);
      } else el.append(document.createTextNode(c.text));
    } else el.append(document.createTextNode(String(c)));
  }
  return el;
}

export function esc(s = "") {
  return String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

export function haversine(a, b) {
  const R = 6371000, toRad = (d) => (d * Math.PI) / 180;
  const dLat = toRad(b.lat - a.lat), dLng = toRad(b.lng - a.lng);
  const s = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(s));
}

export function fmtDistance(m) {
  if (m == null) return "";
  if (m < 1000) return `${Math.max(10, Math.round(m / 10) * 10)} m`;
  return `${(m / 1000).toFixed(m < 10000 ? 1 : 0)} km`;
}

export function priceLabel(level) {
  if (!level) return "";
  return "$".repeat(Math.max(1, Math.min(4, level)));
}

export function isOpenNow(hours) {
  if (!hours) return null;
  const now = new Date();
  const mins = now.getHours() * 60 + now.getMinutes();
  const open = hours.open * 60, close = hours.close * 60;
  if (hours.close === 24) return mins >= open || mins < 60 ? true : mins >= open;
  return mins >= open && mins < close;
}

export function hoursLabel(hours) {
  if (!hours) return "";
  const fmt = (hh) => {
    const h24 = hh % 24;
    const suffix = h24 >= 12 ? "pm" : "am";
    const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
    return `${h12}${suffix}`;
  };
  if (hours.open === 0 && hours.close === 24) return "Open 24 hours";
  return `${fmt(hours.open)} – ${fmt(hours.close)}`;
}

export function timeAgo(ts) {
  const s = Math.floor((Date.now() - ts) / 1000);
  if (s < 60) return "just now";
  const m = Math.floor(s / 60);
  if (m < 60) return `${m} min ago`;
  const hr = Math.floor(m / 60);
  if (hr < 24) return `${hr} hr ago`;
  const d = Math.floor(hr / 24);
  if (d < 7) return `${d} d ago`;
  return new Date(ts).toLocaleDateString(undefined, { month: "short", day: "numeric" });
}

export function initials(name = "") {
  return name.trim().split(/\s+/).slice(0, 2).map((w) => w[0]).join("").toUpperCase() || "?";
}

const AVATAR_GRADIENTS = [
  "linear-gradient(135deg,#7c5cff,#22d3a7)",
  "linear-gradient(135deg,#ff7a45,#ff3d7f)",
  "linear-gradient(135deg,#4dd4c6,#7aa2ff)",
  "linear-gradient(135deg,#ffb020,#ff5c9e)"
];

export function avatarNode(user, size = 34) {
  const seed = [...(user.email || user.name || "x")].reduce((a, c) => a + c.charCodeAt(0), 0);
  const el = h("span.avatar", { style: { width: `${size}px`, height: `${size}px`, fontSize: `${Math.round(size * 0.38)}px` } });
  if (user.picture) {
    el.style.backgroundImage = `url("${user.picture}")`;
    el.classList.add("avatar--img");
  } else {
    el.style.background = AVATAR_GRADIENTS[seed % AVATAR_GRADIENTS.length];
    el.textContent = initials(user.name);
  }
  return el;
}

export function stars(rating) {
  if (rating == null) return h("span.stars.stars--new", { title: "No ratings on OpenStreetMap yet" }, "New on the map");
  return h("span.stars", { title: `${rating} out of 5` }, "★", h("b", {}, rating.toFixed(1)));
}

export function toast(message, kind = "info") {
  let host = $(".toasts");
  if (!host) {
    host = h("div.toasts");
    document.body.append(host);
  }
  const t = h("div.toast." + kind, message);
  host.append(t);
  setTimeout(() => t.classList.add("toast--out"), 3200);
  setTimeout(() => t.remove(), 3700);
}

/** A dialog with body node(s); returns {close, root}. Handles Esc + backdrop click. */
export function modal({ title, subtitle, body, wide = false, onClose, className = "" }) {
  const root = h("div.modal-backdrop");
  const panel = h("div.modal" + (wide ? ".modal--wide" : "") + (className ? "." + className : ""));
  const close = () => {
    root.classList.add("modal-backdrop--out");
    setTimeout(() => root.remove(), 180);
    document.removeEventListener("keydown", onKey);
    onClose?.();
  };
  const onKey = (e) => e.key === "Escape" && close();
  document.addEventListener("keydown", onKey);
  root.addEventListener("mousedown", (e) => { if (e.target === root) close(); });

  const header = h("div.modal__head",
    h("div", {}, title ? h("h3", {}, title) : null, subtitle ? h("p", {}, subtitle) : null),
    h("button.iconbtn", { "aria-label": "Close", onclick: close, html: icon("close") })
  );
  panel.append(header);
  const content = h("div.modal__body");
  for (const c of [body].flat()) if (c) content.append(c);
  panel.append(content);
  root.append(panel);
  document.body.append(root);
  requestAnimationFrame(() => root.classList.add("modal-backdrop--in"));
  return { close, root, panel };
}

const ICONS = {
  close: '<path d="M6 6l12 12M18 6L6 18"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/>',
  pin: '<path d="M12 21s7-5.5 7-11a7 7 0 1 0-14 0c0 5.5 7 11 7 11z"/><circle cx="12" cy="10" r="2.6"/>',
  sparkle: '<path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z"/><path d="M18.5 15.5l.8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8z"/>',
  mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>',
  chevron: '<path d="M9 6l6 6-6 6"/>',
  check: '<path d="M4 12.5l5 5L20 6.5"/>',
  lock: '<rect x="4" y="10" width="16" height="10" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>',
  star: '<path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8-4.3-4.1 5.9-.9z"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  phone: '<path d="M5 4h3l2 5-2.5 1.5a12 12 0 0 0 6 6L15 14l5 2v3a2 2 0 0 1-2.2 2A17 17 0 0 1 3 6.2 2 2 0 0 1 5 4z"/>',
  arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  back: '<path d="M19 12H5M11 18l-6-6 6-6"/>',
  history: '<path d="M3 12a9 9 0 1 0 3-6.7"/><path d="M3 4v5h5"/><path d="M12 7v5l4 2"/>',
  logout: '<path d="M14 4h4a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-4"/><path d="M9 8l-4 4 4 4M5 12h9"/>',
  sliders: '<path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h10M18 18h2"/><circle cx="16" cy="6" r="2"/><circle cx="10" cy="12" r="2"/><circle cx="16" cy="18" r="2"/>',
  send: '<path d="M4 12l16-8-6 16-3-6-7-2z"/>',
  google: '<path d="M21 12.2c0-.7-.1-1.4-.2-2H12v3.9h5.1a4.4 4.4 0 0 1-1.9 2.9v2.4h3.1c1.8-1.7 2.7-4.2 2.7-7.2z" fill="#4285F4"/><path d="M12 21.5c2.5 0 4.6-.8 6.3-2.2l-3.1-2.4c-.9.6-2 .9-3.2.9-2.5 0-4.6-1.7-5.3-3.9H3.5v2.5A9.5 9.5 0 0 0 12 21.5z" fill="#34A853"/><path d="M6.7 13.9a5.7 5.7 0 0 1 0-3.8V7.6H3.5a9.5 9.5 0 0 0 0 8.8z" fill="#FBBC05"/><path d="M12 6.2c1.4 0 2.6.5 3.6 1.4l2.7-2.7A9.5 9.5 0 0 0 3.5 7.6l3.2 2.5c.7-2.2 2.8-3.9 5.3-3.9z" fill="#EA4335"/>',
  apple: '<path d="M16.4 12.7c0-2.3 1.9-3.4 2-3.5-1.1-1.6-2.8-1.8-3.4-1.8-1.4-.1-2.8.9-3.5.9-.7 0-1.8-.8-3-.8-1.6 0-3 .9-3.8 2.3-1.6 2.8-.4 6.9 1.2 9.1.9 1.2 1.9 2.5 3.2 2.4 1.3-.1 1.8-.8 3.3-.8 1.5 0 2 .8 3.3.8 1.4 0 2.3-1.2 3.1-2.4.6-.9.9-1.8 1.1-2.6-2.4-1-2.5-4.1-2.5-3.6zM14.6 5.3c.7-.8 1.2-1.9 1-3-1 0-2.2.7-2.9 1.5-.6.7-1.2 1.9-1 3 1.1.1 2.2-.6 2.9-1.5z"/>'
};

export function icon(name, cls = "") {
  if (name === "google" || name === "apple") return `<svg class="icon ${cls}" viewBox="0 0 24 24" aria-hidden="true">${ICONS[name]}</svg>`;
  return `<svg class="icon ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name] || ""}</svg>`;
}

export function logo(large = false) {
  return h("a.logo", { href: "#/", "aria-label": "Nearby home" },
    h("span.logo__mark", { html: `<svg viewBox="0 0 32 32" fill="none"><path d="M16 29s9.5-7.6 9.5-15A9.5 9.5 0 1 0 6.5 14c0 7.4 9.5 15 9.5 15z" fill="url(#nbg)"/><circle cx="16" cy="13.6" r="3.6" fill="#0a0b0f"/><defs><linearGradient id="nbg" x1="6" y1="4" x2="26" y2="29"><stop stop-color="#8b6bff"/><stop offset="1" stop-color="#22d3a7"/></linearGradient></defs></svg>` }),
    h("span.logo__word" + (large ? ".logo__word--lg" : ""), {}, "Nearby")
  );
}
