/** Browse — the signed-in app: list, map, detail drawer, location picker. */

import { h, icon, avatarNode, fmtDistance, priceLabel, isOpenNow, hoursLabel, stars, toast, modal, esc } from "./ui.js";
import { CATEGORIES, AREAS } from "./seed.js";
import { CONFIG } from "./config.js";
import { store } from "./store.js";
import { NearbyMap, loadMaps } from "./map.js";
import { AIPanel } from "./chat.js";
import { isMember, openUpgrade, PRICE } from "./membership.js";
import { signIn } from "./auth.js";

export class BrowseView {
  constructor(node, ctx) {
    this.node = node;
    this.ctx = ctx;
    this.items = [];
    this.pool = [];
    this.selectedId = null;
    this.query = "";
    this.sort = "distance";
    this.openNow = false;
    this.loading = true;
    this.aiOpen = false;
    this.mobilePane = "list";
  }

  async mount() {
    this.renderShell();
    // Paint immediately with skeletons; ask for location in the background so a
    // browser permission prompt never leaves the user staring at a blank screen.
    this.renderListHead();
    this.renderChips();
    this.renderListbar();
    this.loading = true;
    this.renderList();
    this.ai = new AIPanel(this.aiNode, {
      ai: this.ctx.ai,
      provider: this.ctx.provider,
      getContext: () => this.items.length ? this.items : this.pool,
      getCenter: () => store.state.center,
      openPlace: (id) => this.openDetail(id),
      onClose: () => this.toggleAI(false),
      onAnswer: (ids) => this.highlightFromAI(ids),
      logAsk: (text) => store.addHistory({ type: "ask", text })
    });
    if (store.state.aiOpen) this.toggleAI(true);

    if (!store.state.center) {
      const geo = this.requestPrecise(true);
      await Promise.race([geo, new Promise((r) => setTimeout(r, 2400))]);
      if (!store.state.center) {
        store.update({ center: { ...CONFIG.defaultCenter } });
        this.renderLocationLabel();
      }
      geo.then((ok) => { if (ok && !this.destroyed) this.refresh(); });
    }
    await this.refresh();
    if (this.ctx.pendingOpenId) {
      const id = this.ctx.pendingOpenId;
      this.ctx.pendingOpenId = null;
      this.openDetail(id);
    }
  }

  destroy() {
    this.destroyed = true;
    document.removeEventListener("click", this.closeMenu);
    document.removeEventListener("nearby:membership", this.onMembership);
    this.map?.destroy?.();
    window.removeEventListener("resize", this.onResize);
  }

  /* ── Shell ──────────────────────────────────────────────────────────── */

  renderShell() {
    const user = store.state.user;
    this.locBtn = h("button.locpill", { onclick: () => this.openLocation() },
      h("span.locpill__icon", { html: icon("pin") }),
      h("span.locpill__txt", {}, this.centerLabel() || "Set your location"),
      h("span.locpill__chev", { html: icon("chevron") })
    );

    this.searchInput = h("input.search__input", {
      type: "search",
      placeholder: "Search shops, salons, food, anything…",
      value: this.query,
      "aria-label": "Search nearby places"
    });
    let t;
    this.searchInput.addEventListener("input", () => {
      clearTimeout(t);
      t = setTimeout(() => { this.query = this.searchInput.value; this.applyFilters(); }, 160);
    });

    this.aiBtn = h("button.ai-btn", { onclick: () => this.toggleAI() },
      h("span.ai-btn__orb", { html: icon("sparkle") }),
      h("span.ai-btn__label", {}, "Nearby AI"),
      isMember() ? null : h("span.ai-btn__lock", { html: icon("lock") })
    );

    this.profileBtn = h("button.profilebtn", { onclick: (e) => this.toggleMenu(e) },
      avatarNode(user, 34),
      h("span.profilebtn__name", {}, user.name.split(" ")[0]),
      h("span.profilebtn__chev", { html: icon("chevron") })
    );

    this.topbar = h("header.topbar",
      h("div.topbar__brand", {}, h("a.logo", { href: "#/browse", onclick: (e) => { e.preventDefault(); this.ctx.go("browse"); } },
        h("span.logo__mark", { html: '<svg viewBox="0 0 32 32" fill="none"><path d="M16 29s9.5-7.6 9.5-15A9.5 9.5 0 1 0 6.5 14c0 7.4 9.5 15 9.5 15z" fill="url(#nbg2)"/><circle cx="16" cy="13.6" r="3.6" fill="#0a0b0f"/><defs><linearGradient id="nbg2" x1="6" y1="4" x2="26" y2="29"><stop stop-color="#8b6bff"/><stop offset="1" stop-color="#22d3a7"/></linearGradient></defs></svg>' }),
        h("span.logo__word", {}, "Nearby")
      )),
      this.locBtn,
      h("div.search", {}, h("span.search__icon", { html: icon("search") }), this.searchInput),
      h("div.topbar__right", {}, this.aiBtn, this.profileBtn)
    );

    this.menu = h("div.profilemenu");
    this.menu.addEventListener("click", (e) => e.stopPropagation());

    this.listEl = h("div.results");
    this.listHead = h("div.list-head");
    this.chipRow = h("div.chips");
    this.listBar = h("div.listbar");
    this.attrEl = h("p.attrib", {}, "Live places from OpenStreetMap · © OpenStreetMap contributors");
    this.sidebar = h("aside.sidebar", this.listHead, this.chipRow, this.listBar, this.listEl, this.attrEl);

    this.mapNode = h("div.maparea");
    this.aiNode = h("aside.ai-panel");

    this.paneToggle = h("div.panetoggle",
      h("button.is-on", { onclick: (e) => this.setPane("list", e.currentTarget) }, "List"),
      h("button", { onclick: (e) => this.setPane("map", e.currentTarget) }, "Map")
    );

    this.body = h("div.app-body", this.sidebar, this.mapNode, this.aiNode, this.paneToggle);
    this.node.replaceChildren(h("div.screen", this.topbar, this.menu, this.body));

    document.addEventListener("click", this.closeMenu = () => this.menu.classList.remove("is-open"));
    document.addEventListener("nearby:membership", this.onMembership = () => this.updateAIBtn());
    this.onResize = () => this.map?.draw?.();
    window.addEventListener("resize", this.onResize);
  }

  updateAIBtn() {
    if (!this.aiBtn) return;
    this.aiBtn.replaceChildren(...[
      h("span.ai-btn__orb", { html: icon("sparkle") }),
      h("span.ai-btn__label", {}, "Nearby AI"),
      isMember() ? null : h("span.ai-btn__lock", { html: icon("lock") })
    ].filter(Boolean));
  }

  centerLabel() {
    return store.state.center?.label;
  }

  /* ── Location ───────────────────────────────────────────────────────── */

  async ensureLocation() {
    if (!store.state.center) {
      const ok = await this.requestPrecise(true);
      if (!ok) {
        // Never pretend the default city is where the person is.
        store.update({ center: { ...CONFIG.defaultCenter }, centerIsDefault: true });
        this.renderLocationLabel();
      }
    } else {
      this.renderLocationLabel();
    }
  }

  locationBanner() {
    const c = store.state.center;
    const isDefault = store.state.centerIsDefault ||
      (c && !c.accuracy && c.label === CONFIG.defaultCenter.label);
    if (!isDefault) return null;
    return h("button.locbanner", {
      onclick: async () => {
        const ok = await this.requestPrecise();
        if (ok) { store.update({ centerIsDefault: false }); this.refresh(); }
        else this.openLocation();
      }
    }, h("span", { html: icon("pin") }), "You're seeing Bengaluru — tap to use your real location");
  }

  renderLocationLabel() {
    const c = store.state.center;
    if (this.locBtn) this.locBtn.querySelector(".locpill__txt").textContent = c?.label || "Set your location";
  }

  requestPrecise({ silent = false } = {}) {
    return new Promise((resolve) => {
      if (!navigator.geolocation) {
        if (!silent) toast("This browser cannot share location.", "warn");
        return resolve(false);
      }
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const { latitude: lat, longitude: lng, accuracy } = pos.coords;
          const nearest = nearestArea(lat, lng);
          const label = nearest && distanceTo(lat, lng, nearest) < 30000
            ? `${nearest.label.split(",")[0]} · precise`
            : `Your location (${lat.toFixed(3)}, ${lng.toFixed(3)})`;
          store.update({ center: { lat, lng, label, accuracy: Math.round(accuracy) } });
          this.renderLocationLabel();
          if (!silent) toast(`Location set — accurate to about ${Math.round(accuracy)} m.`, "success");
          resolve(true);
        },
        (err) => {
          if (!silent) toast(err.code === 1 ? "Location permission denied. Pick an area instead." : "Could not get your location. Pick an area instead.", "warn");
          resolve(false);
        },
        { enableHighAccuracy: true, timeout: 12000, maximumAge: 30000 }
      );
    });
  }

  openLocation() {
    const c = store.state.center;
    const status = h("div.locs__status", {},
      c ? h("span.dot-live") : null,
      c
        ? h("span", {}, `Current: ${c.label}`, c.accuracy ? h("small", {}, ` · ±${c.accuracy} m`) : null)
        : h("span", {}, "No location set yet")
    );

    const preciseBtn = h("button.btn.btn--primary.btn--block", {
      onclick: async () => {
        preciseBtn.disabled = true;
        preciseBtn.textContent = "Locating…";
        const ok = await this.requestPrecise();
        preciseBtn.disabled = false;
        preciseBtn.replaceChildren(h("span", { html: icon("pin") }), "Use my precise location");
        if (ok) { m.close(); this.refresh(); }
      }
    }, h("span", { html: icon("pin") }), "Use my precise location");

    const searchInput = h("input.input", { placeholder: "Search an area or city…" });
    const areaList = h("div.arealist");

    const renderAreas = () => {
      const q = searchInput.value.toLowerCase().trim();
      const list = AREAS.filter((a) => !q || a.label.toLowerCase().includes(q));
      areaList.replaceChildren(...(list.length ? list : [{ label: "No match — try another area", disabled: true }]).map((a) =>
        h("button.arearow", {
          disabled: a.disabled,
          onclick: () => {
            store.update({ center: { lat: a.lat, lng: a.lng, label: a.label } });
            this.renderLocationLabel();
            m.close();
            this.refresh();
            toast(`Location set to ${a.label}.`, "success");
          }
        }, h("span", { html: icon("pin") }), h("span", {}, a.label))
      ));
    };
    searchInput.addEventListener("input", renderAreas);
    renderAreas();

    // With a Maps key, the area box becomes a real Google Places search.
    if (CONFIG.googleMapsApiKey) {
      loadMaps()
        .then((maps) => {
          if (!maps?.places?.Autocomplete) return;
          const ac = new maps.places.Autocomplete(searchInput, {
            fields: ["formatted_address", "name", "geometry"],
            types: ["geocode", "establishment"]
          });
          ac.addListener("place_changed", () => {
            const place = ac.getPlace();
            const loc = place.geometry?.location;
            if (!loc) return;
            store.update({
              center: { lat: loc.lat(), lng: loc.lng(), label: place.formatted_address || place.name || "Selected place" }
            });
            this.renderLocationLabel();
            m.close();
            this.refresh();
            toast("Location set.", "success");
          });
        })
        .catch(() => { /* stays on the built-in area list */ });
    }

    const radiusVal = h("b", {}, `${(store.state.radius / 1000).toFixed(1)} km`);
    const slider = h("input.range", {
      type: "range", min: 500, max: CONFIG.maxRadiusMeters, step: 500, value: store.state.radius
    });
    slider.addEventListener("input", () => {
      radiusVal.textContent = `${(Number(slider.value) / 1000).toFixed(1)} km`;
      store.update({ radius: Number(slider.value) });
    });
    slider.addEventListener("change", () => this.refresh());

    const body = h("div.locs",
      status,
      preciseBtn,
      h("p.locs__hint", {}, "Precise location uses your device GPS and is never sent anywhere — it stays in this browser."),
      h("div.or", {}, h("span", {}, "or pick an area")),
      h("div.search", { style: { marginBottom: "10px" } }, h("span.search__icon", { html: icon("search") }), searchInput),
      areaList,
      h("p.locs__hint", {}, "This demo ships with detailed sample data around Bengaluru; other areas are generated so the app still works anywhere. Add a Google Places key to use live listings."),
      h("div.radiusrow", {}, h("label", {}, "Search radius ", radiusVal), slider)
    );

    const m = modal({ title: "Where are you?", subtitle: "Everything is measured from this point", body });
  }

  /* ── Data ───────────────────────────────────────────────────────────── */

  async refresh() {
    this.loading = true;
    this.renderList();
    this.renderChips();
    this.renderListbar();
    try {
      const res = await this.ctx.provider.search(store.state.center, { radius: store.state.radius });
      this.pool = res.items;
      this.effRadius = res.radius || store.state.radius;
      this.updateAttribution();
    } catch (err) {
      console.error(err);
      this.pool = [];
      toast("Could not load places. Check your connection.", "warn");
    }
    this.loading = false;
    this.applyFilters();
  }

  updateAttribution() {
    if (!this.attrEl) return;
    const src = this.ctx.provider.source;
    this.attrEl.textContent = src === "openstreetmap"
      ? "Live places from OpenStreetMap · © OpenStreetMap contributors"
      : src === "google"
        ? "Places from Google"
        : "Sample places — live OpenStreetMap data unavailable right now";
  }

  applyFilters() {
    let items = [...this.pool];
    if (store.state.category !== "all") items = items.filter((p) => p.category === store.state.category);
    if (this.query) {
      const words = this.query.toLowerCase().split(/\s+/).filter(Boolean);
      items = items.filter((p) => {
        const hay = [p.name, p.category, p.area, p.address, p.about, ...(p.tags || []), ...(p.highlights || [])].join(" ").toLowerCase();
        return words.every((w) => hay.includes(w));
      });
    }
    if (this.openNow) items = items.filter((p) => isOpenNow(p.hours));
    items.sort((a, b) => this.sort === "rating"
      ? ((b.rating ?? -1) - (a.rating ?? -1)) || (a.distance - b.distance)
      : a.distance - b.distance);
    this.items = items;
    this.renderList();
    this.renderListHead();
    this.renderMap();
  }

  highlightFromAI(ids) {
    if (!ids?.length) return;
    this.selectedId = ids[0];
    this.renderList();
    this.renderMap();
    requestAnimationFrame(() => {
      this.listEl.querySelector(`[data-id="${cssEscape(ids[0])}"]`)?.scrollIntoView({ behavior: "smooth", block: "center" });
    });
  }

  /* ── List ───────────────────────────────────────────────────────────── */

  renderListHead() {
    const c = store.state.center;
    this.listHead.replaceChildren(...[
      this.locationBanner(),
      h("div", {},
        h("h1", {}, store.state.category === "all" ? "Near you" : CATEGORIES[store.state.category].label),
        h("p", {}, this.loading ? "Loading places…" : `${this.items.length} place${this.items.length === 1 ? "" : "s"} · within ${((this.effRadius || store.state.radius) / 1000).toFixed(1)} km of ${shortLabel(c?.label)}`)
      ),
      h("button.iconbtn", { title: "Location and radius", "aria-label": "Location and radius", html: icon("sliders"), onclick: () => this.openLocation() })
    ].filter(Boolean));
  }

  renderChips() {
    const cats = ["all", ...Object.keys(CATEGORIES)];
    this.chipRow.replaceChildren(...cats.map((c) => {
      const meta = CATEGORIES[c];
      const on = store.state.category === c;
      return h("button.chip" + (on ? ".is-on" : ""), {
        onclick: () => {
          store.update({ category: c });
          this.renderChips();
          this.applyFilters();
        }
      }, meta ? h("span.chip__ico", {}, meta.icon) : null, meta ? meta.label : "Everything");
    }));
  }

  renderListbar() {
    const openToggle = h("button.toggle" + (this.openNow ? ".is-on" : ""), {
      onclick: (e) => { this.openNow = !this.openNow; e.currentTarget.classList.toggle("is-on", this.openNow); this.applyFilters(); }
    }, h("span.toggle__dot"), "Open now");

    const sortSel = h("select.select", {
      onchange: (e) => { this.sort = e.target.value; this.applyFilters(); }
    }, h("option", { value: "distance" }, "Nearest first"), h("option", { value: "rating" }, "Top rated"));

    this.listBar.replaceChildren(openToggle, sortSel);
  }

  renderList() {
    if (this.loading) {
      this.listEl.replaceChildren(...Array.from({ length: 6 }, () => h("div.skeleton-card",
        h("div.skeleton.skeleton--thumb"), h("div.skeleton-lines", {}, h("div.skeleton"), h("div.skeleton"), h("div.skeleton.skeleton--short"))
      )));
      return;
    }
    if (!this.items.length) {
      this.listEl.replaceChildren(h("div.empty",
        h("span.empty__ico", { html: icon("search") }),
        h("h3", {}, "Nothing in this radius"),
        h("p", {}, this.query ? `No match for “${this.query}”. Try a broader word, or widen the radius.` : "Try widening the radius or picking another category."),
        h("button.btn.btn--ghost", { onclick: () => this.openLocation() }, "Widen radius")
      ));
      return;
    }
    this.listEl.replaceChildren(...this.items.map((p) => this.card(p)));
  }

  card(p) {
    const meta = CATEGORIES[p.category] || { icon: "📍", color: "#888", label: p.category };
    const open = isOpenNow(p.hours);
    return h("article.place-card" + (p.id === this.selectedId ? ".is-selected" : ""), {
      dataset: { id: p.id },
      onclick: () => this.openDetail(p.id)
    },
      h("div.place-card__thumb", { style: { "--c": meta.color } },
        h("span.place-card__emoji", {}, meta.icon),
        h("span.place-card__dist", {}, fmtDistance(p.distance))
      ),
      h("div.place-card__body",
        h("div.place-card__top", {},
          h("h3", {}, p.name),
          h("span.price", {}, priceLabel(p.priceLevel))
        ),
        h("div.place-card__meta", {},
          stars(p.rating),
          p.reviews ? h("span.dotsep", {}, "·") : null,
          p.reviews ? h("span", {}, `${p.reviews.toLocaleString()} reviews`) : null,
          h("span.dotsep", {}, "·"),
          h("span", {}, meta.label.replace(/s$/, ""))
        ),
        h("div.place-card__status", {},
          h("span.pill" + (open ? ".pill--open" : ".pill--closed"), {}, open ? "Open now" : "Closed"),
          h("span", {}, hoursLabel(p.hours)),
          h("span.dotsep", {}, "·"),
          h("span", {}, p.area || "")
        ),
        p.highlights?.length ? h("div.place-card__tags", {}, p.highlights.slice(0, 2).map((t) => h("span.tag", {}, t))) : null
      )
    );
  }

  renderMap() {
    if (!this.map) {
      this.map = new NearbyMap(this.mapNode, { onSelect: (id) => this.openDetail(id) });
    }
    this.map.render({
      center: store.state.center,
      places: this.items,
      selectedId: this.selectedId,
      radius: store.state.radius
    });
  }

  /* ── Detail ─────────────────────────────────────────────────────────── */

  openDetail(id) {
    const p = this.items.find((x) => x.id === id) || this.pool.find((x) => x.id === id) || this.ctx.provider.getSync?.(id);
    if (!p) return;
    this.selectedId = p.id;
    this.renderList();
    this.map?.render({ center: store.state.center, places: this.items, selectedId: p.id, radius: store.state.radius });
    store.addHistory({ type: "view", id: p.id, name: p.name, category: p.category });

    const meta = CATEGORIES[p.category] || { icon: "📍", color: "#888", label: p.category };
    const open = isOpenNow(p.hours);
    const similar = this.pool.filter((x) => x.category === p.category && x.id !== p.id).slice(0, 3);

    const overlay = h("div.drawer-backdrop");
    const close = () => {
      overlay.classList.add("drawer-backdrop--out");
      setTimeout(() => overlay.remove(), 200);
      document.removeEventListener("keydown", onKey);
    };
    const onKey = (e) => e.key === "Escape" && close();
    document.addEventListener("keydown", onKey);
    overlay.addEventListener("mousedown", (e) => { if (e.target === overlay) close(); });

    const askBtn = h("button.btn.btn--primary.btn--block", {
      onclick: () => {
        close();
        this.toggleAI(true);
        if (isMember()) this.ai?.send(`Tell me about ${p.name} — is it worth going?`);
        else openUpgrade({ reason: "Unlock the AI to ask about this place and the ones around it." });
      }
    }, h("span", { html: icon("sparkle") }), "Ask the AI about this");

    const drawer = h("div.drawer",
      h("div.drawer__hero", { style: { "--c": meta.color } },
        h("span.drawer__glyph", {}, meta.icon),
        h("button.iconbtn.drawer__close", { "aria-label": "Close", html: icon("close"), onclick: close }),
        h("div.drawer__herofoot", {},
          h("span.badge", {}, meta.icon + " " + meta.label.replace(/s$/, "")),
          h("span.badge.badge--soft", {}, fmtDistance(p.distance) + " away")
        )
      ),
      h("div.drawer__body",
        h("h2", {}, p.name),
        h("div.drawer__rating", {},
          stars(p.rating),
          p.reviews ? h("span", {}, `${p.reviews.toLocaleString()} reviews`) : null,
          h("span.dotsep", {}, "·"),
          h("span", {}, priceLabel(p.priceLevel)),
          h("span.dotsep", {}, "·"),
          h("span.pill" + (open ? ".pill--open" : ".pill--closed"), {}, open ? "Open now" : "Closed now")
        ),
        p.about ? h("p.drawer__about", {}, p.about) : null,
        h("div.drawer__actions", {},
          h("a.btn.btn--ghost", { href: `https://www.google.com/maps/dir/?api=1&destination=${p.lat},${p.lng}`, target: "_blank", rel: "noopener" },
            h("span", { html: icon("pin") }), "Directions"),
          p.phone ? h("a.btn.btn--ghost", { href: `tel:${p.phone.replace(/\s/g, "")}` },
            h("span", { html: icon("phone") }), "Call") : null
        ),
        p.highlights?.length ? h("div.drawer__tags", {}, p.highlights.map((t) => h("span.tag", {}, t))) : null,
        h("dl.drawer__info",
          h("div", {}, h("dt", {}, h("span", { html: icon("pin") }), "Address"), h("dd", {}, p.address)),
          h("div", {}, h("dt", {}, h("span", { html: icon("clock") }), "Hours"), h("dd", {}, `${hoursLabel(p.hours)} · ${p.openDays || "Mon–Sun"}`)),
          p.phone ? h("div", {}, h("dt", {}, h("span", { html: icon("phone") }), "Phone"), h("dd", {}, h("a", { href: `tel:${p.phone.replace(/\s/g, "")}` }, p.phone))) : null,
          h("div", {}, h("dt", {}, h("span", { html: icon("sliders") }), "Category"), h("dd", {}, meta.label))
        ),
        askBtn,
        h("p.fineprint", {}, "Sample listing for this demo. With a Google Places key, this card is filled from live data.")
      ),
      similar.length ? h("div.drawer__similar",
        h("h4", {}, "More " + meta.label.toLowerCase() + " nearby"),
        ...similar.map((s) => h("button.simrow", { onclick: () => { close(); this.openDetail(s.id); } },
          h("span.simrow__ico", { style: { color: meta.color } }, meta.icon),
          h("span", {}, h("b", {}, s.name), h("small", {}, `${s.rating != null ? s.rating.toFixed(1) + "★" : s.category} · ${fmtDistance(s.distance)}`)),
          h("span", { html: icon("chevron") })
        ))
      ) : null
    );

    overlay.append(drawer);
    document.body.append(overlay);
    requestAnimationFrame(() => overlay.classList.add("drawer-backdrop--in"));
  }

  /* ── AI panel ───────────────────────────────────────────────────────── */

  toggleAI(force) {
    const next = force === undefined ? !this.aiOpen : force;
    if (next && !isMember()) {
      // Show the panel's locked state — that is the upsell surface.
      this.aiOpen = true;
      this.body.classList.add("ai-shown");
      this.aiBtn.classList.add("is-on");
      store.update({ aiOpen: true });
      this.ai?.mount();
      return;
    }
    this.aiOpen = next;
    this.body.classList.toggle("ai-shown", next);
    this.aiBtn.classList.toggle("is-on", next);
    store.update({ aiOpen: next });
    if (next) this.ai.mount();
    else this.ai.unmount();
  }

  /* ── Profile menu ───────────────────────────────────────────────────── */

  toggleMenu(e) {
    e.stopPropagation();
    const user = store.state.user;
    this.menu.replaceChildren(
      h("div.menu-head",
        avatarNode(user, 42),
        h("div", {}, h("b", {}, user.name), h("small", {}, user.email),
          h("span.provider", {}, user.provider === "google" ? "Google account" : "Apple ID"))
      ),
      h("div.menu-sep"),
      h("button.menu-item", { onclick: () => { this.menu.classList.remove("is-open"); this.ctx.go("activity"); } },
        h("span", { html: icon("history") }), "Your activity", h("em", {}, String(store.state.history.length))),
      h("button.menu-item", {
        onclick: () => {
          this.menu.classList.remove("is-open");
          if (isMember()) this.ctx.go("account");
          else openUpgrade({ reason: `Unlock the AI helper for $${PRICE}/month.` });
        }
      }, h("span", { html: icon("sparkle") }), "Membership", h("em", {}, isMember() ? "Active" : "Free")),
      h("button.menu-item", { onclick: () => { this.menu.classList.remove("is-open"); this.ctx.go("account"); } },
        h("span", { html: icon("sliders") }), "Account settings"),
      h("div.menu-sep"),
      h("button.menu-item.menu-item--danger", {
        onclick: () => { store.signOut(); this.menu.classList.remove("is-open"); this.ctx.go("landing"); toast("Signed out.", "info"); }
      }, h("span", { html: icon("logout") }), "Sign out")
    );
    this.menu.classList.add("is-open");
    const r = this.profileBtn.getBoundingClientRect();
    this.menu.style.top = `${r.bottom + 8}px`;
    this.menu.style.right = `${Math.max(12, window.innerWidth - r.right)}px`;
  }

  setPane(pane, btn) {
    this.mobilePane = pane;
    this.body.classList.toggle("pane-map", pane === "map");
    [...this.paneToggle.children].forEach((b) => b.classList.toggle("is-on", b === btn));
    if (pane === "map") setTimeout(() => this.map?.draw?.(), 60);
  }
}

/* ── helpers ──────────────────────────────────────────────────────────── */

function nearestArea(lat, lng) {
  let best = null, bestD = Infinity;
  for (const a of AREAS) {
    const d = distanceTo(lat, lng, a);
    if (d < bestD) { bestD = d; best = a; }
  }
  return best;
}

function distanceTo(lat, lng, a) {
  const R = 6371000, toRad = (d) => (d * Math.PI) / 180;
  const dLat = toRad(a.lat - lat), dLng = toRad(a.lng - lng);
  const s = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(lat)) * Math.cos(toRad(a.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(s));
}

function shortLabel(label = "") {
  return label.split(",")[0].replace(/ · precise$/, "");
}

function cssEscape(s) {
  return window.CSS?.escape ? CSS.escape(s) : s.replace(/["\\]/g, "\\$&");
}
