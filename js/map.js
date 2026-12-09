/**
 * Map — Google Maps when a key is set, otherwise a self-contained canvas map
 * that plots every result at its true coordinates. Both expose the same API:
 *   const map = new NearbyMap(node); map.render({center, places, selectedId, onSelect});
 */

import { CONFIG } from "./config.js";
import { CATEGORIES } from "./seed.js";
import { h } from "./ui.js";

export class NearbyMap {
  constructor(node, opts = {}) {
    this.node = node;
    this.onSelect = opts.onSelect || (() => {});
    this.google = null;
    this.markers = new Map();
    this.places = [];
    this.center = null;
    this.selectedId = null;
    this.mode = CONFIG.googleMapsApiKey ? "google" : "demo";
    if (this.mode === "google") this.initGoogle();
    else this.initCanvas();
  }

  /* ── Google Maps ────────────────────────────────────────────────────── */

  async initGoogle() {
    try {
      await loadMaps();
      this.mapNode = h("div.map-canvas");
      this.node.append(this.mapNode);
      this.google = new window.google.maps.Map(this.mapNode, {
        center: CONFIG.defaultCenter,
        zoom: 14,
        disableDefaultUI: true,
        zoomControl: true,
        clickableIcons: false,
        styles: DARK_STYLE,
        backgroundColor: "#0b0d12"
      });
      this.badge = h("div.map-badge", {}, "Google Maps");
      this.node.append(this.badge);
      if (this.pending) this.render(this.pending);
    } catch (err) {
      console.warn("[nearby] Google Maps failed, using demo map", err);
      this.mode = "demo";
      this.initCanvas();
      if (this.pending) this.render(this.pending);
    }
  }

  /* ── Canvas fallback ────────────────────────────────────────────────── */

  initCanvas() {
    this.canvas = h("canvas.map-canvas");
    this.wrap = h("div.map-wrap", {}, this.canvas);
    this.node.append(this.wrap);
    this.node.append(h("div.map-badge", {}, "Demo map · add a Maps key"));
    this.overlay = h("div.map-overlay");
    this.node.append(this.overlay);

    this.resize = () => this.draw();
    window.addEventListener("resize", this.resize);
    this.canvas.addEventListener("click", (e) => this.handleClick(e));
    this.canvas.addEventListener("mousemove", (e) => this.handleHover(e));
    requestAnimationFrame(() => this.draw());
  }

  handleClick(e) {
    const hit = this.hitTest(e);
    if (hit) this.onSelect(hit.id);
  }

  handleHover(e) {
    const hit = this.hitTest(e);
    this.canvas.style.cursor = hit ? "pointer" : "grab";
    if (hit && hit.id !== this.hoverId) {
      this.hoverId = hit.id;
      this.draw();
      this.showTip(hit, e);
    } else if (!hit) {
      this.hoverId = null;
      this.hideTip();
      this.draw();
    }
  }

  showTip(place, e) {
    if (!this.overlay) return;
    this.overlay.replaceChildren(
      h("div.map-tip", {},
        h("b", {}, place.name),
        h("span", {}, `${place.rating?.toFixed?.(1) || "—"}★ · ${place.area || ""}`)
      )
    );
    const rect = this.node.getBoundingClientRect();
    this.overlay.style.left = `${e.clientX - rect.left + 14}px`;
    this.overlay.style.top = `${e.clientY - rect.top - 12}px`;
    this.overlay.style.opacity = "1";
  }

  hideTip() { if (this.overlay) this.overlay.style.opacity = "0"; }

  hitTest(e) {
    const rect = this.canvas.getBoundingClientRect();
    const x = e.clientX - rect.left, y = e.clientY - rect.top;
    return (this.pins || []).find((p) => (p.x - x) ** 2 + (p.y - y) ** 2 < 15 ** 2) || null;
  }

  project(lat, lng, w, h) {
    const { bounds } = this;
    if (!bounds) return { x: w / 2, y: h / 2 };
    const { minLat, maxLat, minLng, maxLng } = bounds;
    return {
      x: ((lng - minLng) / (maxLng - minLng || 1)) * w,
      y: ((maxLat - lat) / (maxLat - minLat || 1)) * h
    };
  }

  draw() {
    if (!this.canvas) return;
    const dpr = window.devicePixelRatio || 1;
    const rect = this.wrap.getBoundingClientRect();
    const w = Math.max(1, rect.width), hh = Math.max(1, rect.height);
    this.canvas.width = w * dpr;
    this.canvas.height = hh * dpr;
    this.canvas.style.width = `${w}px`;
    this.canvas.style.height = `${hh}px`;
    const ctx = this.canvas.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const W = w, H = hh;

    // bounds — always include the whole search radius so the ring reads correctly
    const pts = [...this.places];
    if (this.center) pts.push(this.center);
    if (pts.length) {
      const lats = pts.map((p) => p.lat), lngs = pts.map((p) => p.lng);
      let minLat = Math.min(...lats), maxLat = Math.max(...lats);
      let minLng = Math.min(...lngs), maxLng = Math.max(...lngs);
      if (this.center && this.radius) {
        const dLat = this.radius / 111320;
        const dLng = this.radius / (111320 * Math.cos((this.center.lat * Math.PI) / 180));
        minLat = Math.min(minLat, this.center.lat - dLat);
        maxLat = Math.max(maxLat, this.center.lat + dLat);
        minLng = Math.min(minLng, this.center.lng - dLng);
        maxLng = Math.max(maxLng, this.center.lng + dLng);
      }
      const padLat = Math.max(0.002, (maxLat - minLat) * 0.12);
      const padLng = Math.max(0.002, (maxLng - minLng) * 0.12);
      this.bounds = { minLat: minLat - padLat, maxLat: maxLat + padLat, minLng: minLng - padLng, maxLng: maxLng + padLng };
    }

    // background
    ctx.fillStyle = "#0c0e14";
    ctx.fillRect(0, 0, W, H);

    // city blocks
    const cell = 78;
    ctx.save();
    ctx.strokeStyle = "rgba(255,255,255,.045)";
    ctx.lineWidth = 1;
    for (let x = -cell; x < W + cell; x += cell) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x + H * 0.25, H); ctx.stroke();
    }
    for (let y = 0; y < H + cell; y += cell) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y - 12); ctx.stroke();
    }
    ctx.restore();

    // park blobs
    const rnd = mulberry(W + H);
    for (let i = 0; i < 4; i++) {
      const cx = rnd() * W, cy = rnd() * H, r = 40 + rnd() * 90;
      ctx.fillStyle = "rgba(34,211,167,.055)";
      ctx.beginPath();
      ctx.ellipse(cx, cy, r, r * (0.5 + rnd() * 0.4), rnd() * Math.PI, 0, Math.PI * 2);
      ctx.fill();
    }

    // a river
    ctx.strokeStyle = "rgba(90,140,255,.10)";
    ctx.lineWidth = 22;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(-40, H * 0.72);
    ctx.bezierCurveTo(W * 0.22, H * 0.55, W * 0.42, H * 0.95, W * 0.66, H * 0.68);
    ctx.bezierCurveTo(W * 0.85, H * 0.45, W * 0.9, H * 0.6, W + 40, H * 0.42);
    ctx.stroke();

    // main roads
    ctx.strokeStyle = "rgba(255,255,255,.07)";
    ctx.lineWidth = 8;
    ctx.beginPath(); ctx.moveTo(0, H * 0.36); ctx.lineTo(W, H * 0.28); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(W * 0.33, 0); ctx.lineTo(W * 0.42, H); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(W * 0.72, 0); ctx.lineTo(W * 0.6, H); ctx.stroke();
    ctx.strokeStyle = "rgba(255,255,255,.035)";
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(0, H * 0.8); ctx.lineTo(W, H * 0.86); ctx.stroke();

    // radius ring around center
    if (this.center && this.bounds) {
      const c = this.project(this.center.lat, this.center.lng, W, H);
      const latRad = (this.center.lat * Math.PI) / 180;
      const radiusM = this.radius || 3000;
      const edge = this.project(this.center.lat, this.center.lng + radiusM / (111320 * Math.cos(latRad)), W, H);
      const r = Math.abs(edge.x - c.x);
      if (r > 10 && r < Math.max(W, H) * 2) {
        ctx.strokeStyle = "rgba(124,92,255,.22)";
        ctx.lineWidth = 1.5;
        ctx.setLineDash([5, 6]);
        ctx.beginPath(); ctx.arc(c.x, c.y, r, 0, Math.PI * 2); ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = "rgba(124,92,255,.05)";
        ctx.fill();
      }
    }

    // pins
    this.pins = [];
    for (const p of this.places) {
      const { x, y } = this.project(p.lat, p.lng, W, H);
      if (x < -20 || x > W + 20 || y < -20 || y > H + 20) continue;
      this.pins.push({ ...p, x, y });
    }

    for (const p of this.pins) {
      const meta = CATEGORIES[p.category] || { color: "#fff" };
      const selected = p.id === (this.selectedId || this.hoverId);
      const r = selected ? 10 : 6.5;

      if (selected) {
        ctx.fillStyle = hexA(meta.color, 0.18);
        ctx.beginPath(); ctx.arc(p.x, p.y, 22, 0, Math.PI * 2); ctx.fill();
      }
      ctx.fillStyle = "rgba(0,0,0,.55)";
      ctx.beginPath(); ctx.arc(p.x + 0.5, p.y + 1.5, r + 1.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = meta.color;
      ctx.beginPath(); ctx.arc(p.x, p.y, r, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "rgba(10,11,15,.9)";
      ctx.lineWidth = 2;
      ctx.stroke();

      if (selected) {
        ctx.font = "600 12px ui-sans-serif, system-ui, sans-serif";
        const label = p.name.length > 24 ? p.name.slice(0, 22) + "…" : p.name;
        const tw = ctx.measureText(label).width;
        const bx = Math.min(W - tw - 20, Math.max(6, p.x + 16));
        const by = Math.max(6, p.y - 30);
        ctx.fillStyle = "rgba(16,18,26,.95)";
        roundRect(ctx, bx, by, tw + 16, 24, 7);
        ctx.fill();
        ctx.strokeStyle = "rgba(255,255,255,.1)";
        ctx.lineWidth = 1;
        roundRect(ctx, bx, by, tw + 16, 24, 7);
        ctx.stroke();
        ctx.fillStyle = "#f2f4f8";
        ctx.fillText(label, bx + 8, by + 16);
      }
    }

    // center dot
    if (this.center && this.bounds) {
      const c = this.project(this.center.lat, this.center.lng, W, H);
      ctx.fillStyle = "rgba(124,92,255,.9)";
      ctx.beginPath(); ctx.arc(c.x, c.y, 5, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "rgba(124,92,255,.35)";
      ctx.lineWidth = 8; ctx.stroke();
      ctx.strokeStyle = "rgba(255,255,255,.9)";
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(c.x, c.y, 5, 0, Math.PI * 2); ctx.stroke();
    }

    // vignette
    const g = ctx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.2, W / 2, H / 2, Math.max(W, H) * 0.75);
    g.addColorStop(0, "rgba(0,0,0,0)");
    g.addColorStop(1, "rgba(0,0,0,.45)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
  }

  /* ── Shared API ─────────────────────────────────────────────────────── */

  render({ center, places, selectedId, radius }) {
    this.center = center;
    this.places = places || [];
    this.selectedId = selectedId;
    this.pending = { center, places, selectedId, radius };
    this.radius = radius || 3000;

    if (this.mode === "google" && this.google) {
      this.google.setCenter({ lat: center.lat, lng: center.lng });
      const keep = new Set();
      for (const p of this.places) {
        keep.add(p.id);
        let marker = this.markers.get(p.id);
        const color = CATEGORIES[p.category]?.color || "#ffffff";
        if (!marker) {
          marker = new window.google.maps.Marker({
            position: { lat: p.lat, lng: p.lng },
            map: this.google,
            title: p.name,
            icon: { path: window.google.maps.SymbolPath.CIRCLE, scale: 7, fillColor: color, fillOpacity: 1, strokeColor: "#0b0d12", strokeWeight: 2 }
          });
          marker.addListener("click", () => this.onSelect(p.id));
          this.markers.set(p.id, marker);
        } else {
          marker.setPosition({ lat: p.lat, lng: p.lng });
        }
        marker.setIcon({ path: window.google.maps.SymbolPath.CIRCLE, scale: p.id === selectedId ? 11 : 7, fillColor: color, fillOpacity: 1, strokeColor: p.id === selectedId ? "#fff" : "#0b0d12", strokeWeight: p.id === selectedId ? 3 : 2 });
        marker.setZIndex(p.id === selectedId ? 999 : 1);
      }
      for (const [id, marker] of this.markers) {
        if (!keep.has(id)) { marker.setMap(null); this.markers.delete(id); }
      }
      return;
    }
    this.draw();
  }
}

/* ── helpers ──────────────────────────────────────────────────────────── */

export function loadMaps() {
  return new Promise((resolve, reject) => {
    if (window.google?.maps) return resolve();
    const s = document.createElement("script");
    s.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(CONFIG.googleMapsApiKey)}&v=weekly&libraries=marker,places`;
    s.async = true;
    s.onload = resolve;
    s.onerror = () => reject(new Error("Google Maps failed to load"));
    document.head.append(s);
  });
}

function mulberry(a) {
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function hexA(hex, a) {
  const n = parseInt(hex.replace("#", ""), 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
}

const DARK_STYLE = [
  { elementType: "geometry", stylers: [{ color: "#0e1016" }] },
  { elementType: "labels.text.stroke", stylers: [{ color: "#0e1016" }] },
  { elementType: "labels.text.fill", stylers: [{ color: "#8b93a7" }] },
  { featureType: "poi", elementType: "geometry", stylers: [{ color: "#151922" }] },
  { featureType: "poi", elementType: "labels.text.fill", stylers: [{ color: "#6b7488" }] },
  { featureType: "road", elementType: "geometry", stylers: [{ color: "#1b1f2a" }] },
  { featureType: "road", elementType: "geometry.stroke", stylers: [{ color: "#11141c" }] },
  { featureType: "road.highway", elementType: "geometry", stylers: [{ color: "#252b39" }] },
  { featureType: "transit", elementType: "geometry", stylers: [{ color: "#171b25" }] },
  { featureType: "water", elementType: "geometry", stylers: [{ color: "#0a1a2b" }] },
  { featureType: "administrative", elementType: "geometry", stylers: [{ color: "#1f2431" }] }
];
