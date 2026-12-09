/**
 * AI panel — the helper that sits beside browsing and follows you between places.
 * Renders either the chat (members) or the locked upgrade state (non-members).
 * Voice: SpeechRecognition for input, speechSynthesis for reading answers back.
 */

import { h, icon, toast } from "./ui.js";
import { isMember, openUpgrade, PRICE } from "./membership.js";
import { CATEGORIES } from "./seed.js";
import { store } from "./store.js";

const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;

export class AIPanel {
  constructor(node, ctx) {
    this.node = node;
    this.ctx = ctx; // {ai, provider, getContext, openPlace, onClose, getCenter}
    this.messages = [];
    this.busy = false;
    this.listening = false;
    this.mounted = false;
    this.recognition = null;

    document.addEventListener("nearby:membership", () => {
      if (this.mounted) this.renderState();
    });
  }

  mount() {
    this.mounted = true;
    this.node.classList.add("ai-panel--open");
    this.renderState();
    if (!this.messages.length) {
      this.messages.push({
        role: "assistant",
        text: `Hi — I'm your local concierge. I can see every place around you, not just one category. Ask me for the best coffee, a salon that's open now, medicine at this hour, or a plan for your evening.`,
        placeIds: [],
        suggestions: ["Best coffee near me", "Dinner for tonight", "Open right now", "Plan my evening"]
      });
      this.renderMessages();
    }
    setTimeout(() => this.input?.focus(), 250);
  }

  unmount() {
    this.mounted = false;
    this.node.classList.remove("ai-panel--open");
    this.stopVoice();
  }

  renderState() {
    if (isMember()) this.renderChat();
    else this.renderLocked();
  }

  /* ── Locked state ───────────────────────────────────────────────────── */

  renderLocked() {
    this.node.replaceChildren(
      this.header(),
      h("div.ai-locked",
        h("div.ai-locked__orb", { html: icon("sparkle") }),
        h("h3", {}, "The AI helper is a member feature"),
        h("p", {}, "Browsing every shop, salon and clinic nearby is free. The AI — recommendations, plans, voice, your question history — comes with membership."),
        h("div.ai-locked__price", {}, h("b", {}, `$${PRICE}`), h("span", {}, "/ month")),
        h("button.btn.btn--primary.btn--block.btn--lg", {
          onclick: () => openUpgrade({ reason: "Unlock the AI helper to ask about anything around you." })
        }, "Unlock the AI helper"),
        h("ul.ai-locked__points", {},
          h("li", {}, h("span", { html: icon("check") }), "Ask in plain language, get 2–3 real options"),
          h("li", {}, h("span", { html: icon("check") }), "Voice in, voice out while you walk"),
          h("li", {}, h("span", { html: icon("check") }), "Plans that mix categories in one route")
        )
      )
    );
  }

  header() {
    return h("div.ai-head",
      h("div.ai-head__id", {},
        h("span.ai-orb", { html: icon("sparkle") }),
        h("div", {}, h("b", {}, "Nearby AI"), h("small", {}, this.ctx.getCenter()?.label || "your area"))
      ),
      h("div.ai-head__actions",
        h("button.iconbtn" + (store.state.voice ? ".is-on" : ""), {
          title: store.state.voice ? "Voice input is on" : "Turn on voice input",
          "aria-label": "Toggle voice input",
          html: icon("mic"),
          onclick: (e) => this.toggleVoice(e.currentTarget)
        }),
        h("button.iconbtn", { "aria-label": "Close AI panel", html: icon("close"), onclick: () => this.ctx.onClose() })
      )
    );
  }

  /* ── Chat state ─────────────────────────────────────────────────────── */

  renderChat() {
    if (this.chatEl?.isConnected) return;
    this.node.replaceChildren(this.header());
    this.log = h("div.ai-log");
    this.node.append(this.log);

    this.chips = h("div.ai-chips");
    this.node.append(this.chips);

    this.micBtn = h("button.iconbtn.ai-mic" + (store.state.voice ? ".is-on" : ""), {
      html: icon("mic"), "aria-label": "Speak your question", title: "Speak your question",
      onclick: () => this.startVoice()
    });
    this.input = h("textarea.ai-input", { rows: 1, placeholder: "Ask about anything nearby…", "aria-label": "Ask the AI" });
    this.input.addEventListener("input", () => this.autosize());
    this.input.addEventListener("keydown", (e) => {
      if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); this.send(this.input.value); }
    });
    this.sendBtn = h("button.iconbtn.ai-send", { html: icon("send"), "aria-label": "Send", onclick: () => this.send(this.input.value) });

    this.chatEl = h("div.ai-compose", {}, this.input, this.micBtn, this.sendBtn);
    this.node.append(this.chatEl);

    this.micBtn.style.display = store.state.voice ? "" : "none";
    this.renderMessages();
  }

  autosize() {
    this.input.style.height = "auto";
    this.input.style.height = Math.min(120, this.input.scrollHeight) + "px";
  }

  renderMessages() {
    if (!this.log) return;
    this.log.replaceChildren(...this.messages.map((m) => this.messageNode(m)));
    this.log.scrollTop = this.log.scrollHeight;
    this.renderChips();
  }

  renderChips() {
    if (!this.chips) return;
    const last = [...this.messages].reverse().find((m) => m.role === "assistant");
    const items = last?.suggestions?.length ? last.suggestions : ["Best coffee near me", "Open right now", "Plan my evening"];
    this.chips.replaceChildren(...items.slice(0, 3).map((s) =>
      h("button.chip", { onclick: () => this.send(s) }, s)
    ));
  }

  messageNode(m) {
    if (m.role === "user") {
      return h("div.msg.msg--user", {}, h("div.msg__bubble", {}, m.text));
    }
    const places = (m.placeIds || []).map((id) => this.ctx.provider.getSync?.(id)).filter(Boolean);
    const bubble = h("div.msg__bubble.msg__bubble--ai");
    const parts = String(m.text).split(/\n{2,}/);
    for (const part of parts) {
      bubble.append(h("p", {}, ...part.split("\n").map((line, i) => [i ? h("br") : null, line])));
    }
    const wrap = h("div.msg.msg--ai",
      h("div.msg__avatar", { html: icon("sparkle") }),
      h("div.msg__body", {},
        bubble,
        places.length ? h("div.msg__places", {}, places.map((p) => this.placeChip(p))) : null,
        h("div.msg__tools", {},
          h("button.mini", { html: icon("mic"), onclick: (e) => this.speak(m.text, e.currentTarget) }, "Read aloud")
        )
      )
    );
    return wrap;
  }

  placeChip(p) {
    const meta = CATEGORIES[p.category] || { icon: "📍", color: "#888", label: p.category };
    return h("button.msg-place", { onclick: () => this.ctx.openPlace(p.id) },
      h("span.msg-place__icon", { style: { color: meta.color } }, meta.icon),
      h("span.msg-place__txt", {}, h("b", {}, p.name), h("small", {}, `${p.rating?.toFixed?.(1) || "—"}★ · ${p.category}`)),
      h("span.msg-place__go", { html: icon("chevron") })
    );
  }

  async send(text) {
    text = String(text || "").trim();
    if (!text || this.busy) return;
    if (!isMember()) { openUpgrade({ reason: "The AI helper is part of membership." }); return; }

    if (this.input) { this.input.value = ""; this.autosize(); }
    this.messages.push({ role: "user", text });
    this.renderMessages();
    this.setBusy(true);

    const typing = h("div.msg.msg--ai.msg--typing", {},
      h("div.msg__avatar", { html: icon("sparkle") }),
      h("div.msg__body", {}, h("div.typing", {}, h("i"), h("i"), h("i")))
    );
    this.log.append(typing);
    this.log.scrollTop = this.log.scrollHeight;

    try {
      const ctxPlaces = this.ctx.getContext();
      const center = this.ctx.getCenter();
      const res = await this.ctx.ai.ask({
        question: text,
        contextPlaces: ctxPlaces,
        center,
        history: this.messages.slice(-6)
      });
      typing.remove();
      this.messages.push({ role: "assistant", text: res.text, placeIds: res.placeIds, suggestions: res.suggestions });
      this.renderMessages();
      // Ground the answer: highlight its picks on the map + list.
      this.ctx.onAnswer?.(res.placeIds || []);
      if (store.state.voice) this.speak(res.text);
      this.ctx.logAsk?.(text);
    } catch (err) {
      typing.remove();
      this.messages.push({ role: "assistant", text: "Something went wrong reaching the AI. Try again in a moment.", placeIds: [] });
      this.renderMessages();
    } finally {
      this.setBusy(false);
    }
  }

  setBusy(b) {
    this.busy = b;
    if (this.sendBtn) this.sendBtn.disabled = b;
    if (this.chatEl) this.chatEl.classList.toggle("is-busy", b);
  }

  /* ── Voice ──────────────────────────────────────────────────────────── */

  toggleVoice(btn) {
    if (!SpeechRec) { toast("This browser does not support voice input. Chrome and Edge do.", "warn"); return; }
    store.update({ voice: !store.state.voice });
    btn?.classList.toggle("is-on", store.state.voice);
    if (this.micBtn) this.micBtn.style.display = store.state.voice ? "" : "none";
    toast(store.state.voice ? "Voice input on — tap the mic to speak." : "Voice input off.", "info");
  }

  startVoice() {
    if (!SpeechRec) { toast("Voice input is not supported in this browser.", "warn"); return; }
    if (this.listening) { this.stopVoice(); return; }
    try {
      this.recognition = new SpeechRec();
      this.recognition.lang = navigator.language || "en-US";
      this.recognition.interimResults = true;
      this.recognition.continuous = false;
      this.recognition.onstart = () => {
        this.listening = true;
        this.micBtn?.classList.add("is-listening");
        this.input.placeholder = "Listening… speak now";
        toast("Listening…", "info");
      };
      this.recognition.onresult = (e) => {
        let interim = "", final = "";
        for (let i = e.resultIndex; i < e.results.length; i++) {
          const t = e.results[i][0].transcript;
          if (e.results[i].isFinal) final += t; else interim += t;
        }
        this.input.value = final || interim;
        if (final) this.pendingFinal = final;
      };
      this.recognition.onerror = (e) => {
        this.listening = false;
        this.micBtn?.classList.remove("is-listening");
        this.input.placeholder = "Ask about anything nearby…";
        if (e.error !== "aborted" && e.error !== "no-speech") toast(`Voice input: ${e.error}`, "warn");
      };
      this.recognition.onend = () => {
        this.listening = false;
        this.micBtn?.classList.remove("is-listening");
        this.input.placeholder = "Ask about anything nearby…";
        const text = (this.pendingFinal || this.input.value || "").trim();
        this.pendingFinal = "";
        if (text) this.send(text);
      };
      this.recognition.start();
    } catch (err) {
      toast("Could not start voice input.", "warn");
    }
  }

  stopVoice() {
    try { this.recognition?.abort(); } catch {}
    this.listening = false;
    this.micBtn?.classList.remove("is-listening");
  }

  speak(text, btn) {
    if (!("speechSynthesis" in window)) { toast("This browser cannot read text aloud.", "warn"); return; }
    if (window.speechSynthesis.speaking) { window.speechSynthesis.cancel(); btn?.classList.remove("is-on"); return; }
    const clean = String(text).replace(/\n+/g, ". ").replace(/[★•]/g, "");
    const u = new SpeechSynthesisUtterance(clean);
    u.rate = 1.02;
    u.onstart = () => btn?.classList.add("is-on");
    u.onend = () => btn?.classList.remove("is-on");
    window.speechSynthesis.speak(u);
  }
}
