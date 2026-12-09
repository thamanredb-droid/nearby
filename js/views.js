/** Activity and Account views — the profile side of the app. */

import { h, icon, avatarNode, timeAgo, toast, modal, esc } from "./ui.js";
import { store } from "./store.js";
import { CATEGORIES } from "./seed.js";
import { isMember, openUpgrade, cancelMembership, PRICE } from "./membership.js";
import { CONFIG } from "./config.js";

function pageHeader(ctx, title, subtitle, right) {
  return h("header.pagehead",
    h("button.iconbtn", { "aria-label": "Back to browsing", html: icon("back"), onclick: () => ctx.go("browse") }),
    h("div.pagehead__title", {}, h("h1", {}, title), subtitle ? h("p", {}, subtitle) : null),
    h("div.pagehead__right", {}, right || avatarNode(store.state.user, 34))
  );
}

/* ── Activity ─────────────────────────────────────────────────────────── */

export function renderActivity(node, ctx) {
  const hist = store.state.history;
  const views = hist.filter((e) => e.type === "view");
  const asks = hist.filter((e) => e.type === "ask");

  const clearBtn = h("button.btn.btn--ghost.btn--sm", {
    onclick: () => {
      if (!hist.length) return;
      const m = modal({
        title: "Clear your activity?",
        body: h("div", {},
          h("p", {}, "This removes every place you opened and every question you asked from this browser. It cannot be undone."),
          h("div.row-end", {},
            h("button.btn.btn--ghost", { onclick: () => m.close() }, "Keep it"),
            h("button.btn.btn--danger", { onclick: () => { store.clearHistory(); m.close(); renderActivity(node, ctx); toast("Activity cleared.", "info"); } }, "Clear everything")
          )
        )
      });
    }
  }, h("span", { html: icon("history") }), "Clear");

  const listItem = (e) => {
    if (e.type === "view") {
      const meta = CATEGORIES[e.category] || { icon: "📍", color: "#888", label: "" };
      return h("button.actrow", {
        onclick: () => { ctx.pendingOpenId = e.id; ctx.go("browse"); }
      },
        h("span.actrow__ico", { style: { color: meta.color } }, meta.icon),
        h("span.actrow__txt", {}, h("b", {}, e.name || "Place"), h("small", {}, `${meta.label.replace(/s$/, "") || "Place"} · opened ${timeAgo(e.at)}`)),
        h("span.actrow__go", { html: icon("chevron") })
      );
    }
    return h("div.actrow.actrow--ask",
      h("span.actrow__ico.actrow__ico--ai", { html: icon("sparkle") }),
      h("span.actrow__txt", {}, h("b", {}, "You asked the AI"), h("small", {}, `“${e.text}” · ${timeAgo(e.at)}`)),
      isMember() ? null : h("span.badge.badge--soft", {}, "locked")
    );
  };

  node.replaceChildren(
    h("div.page",
      pageHeader(ctx, "Your activity", `${views.length} place${views.length === 1 ? "" : "s"} opened · ${asks.length} AI question${asks.length === 1 ? "" : "s"}`, clearBtn),
      h("div.page__body",
        hist.length ? h("div.actlist", {}, hist.map(listItem)) : h("div.empty.empty--lg",
          h("span.empty__ico", { html: icon("history") }),
          h("h3", {}, "Nothing here yet"),
          h("p", {}, "Open a place or ask the AI something and it will show up here — your own quiet record of the neighbourhood."),
          h("button.btn.btn--primary", { onclick: () => ctx.go("browse") }, "Start browsing")
        )
      )
    )
  );
}

/* ── Account ──────────────────────────────────────────────────────────── */

export function renderAccount(node, ctx) {
  const user = store.state.user;
  const member = isMember();
  const since = store.state.membership.since;

  const membershipCard = member
    ? h("section.setcard.setcard--member",
      h("div.setcard__head",
        h("span.setcard__ico.setcard__ico--ai", { html: icon("sparkle") }),
        h("div", {}, h("h2", {}, "Nearby AI member"), h("p", {}, `$${PRICE} / month · active since ${new Date(since).toLocaleDateString(undefined, { month: "long", day: "numeric", year: "numeric" })}`))
      ),
      h("div.memberrow",
        h("span.pill.pill--open", {}, "Active"),
        h("span.memberrow__hint", {}, "AI helper, voice and plans are unlocked."),
        h("button.btn.btn--ghost.btn--sm", {
          onclick: () => {
            const m = modal({
              title: "Cancel membership?",
              body: h("div", {},
                h("p", {}, "You will keep browsing every place for free. The AI helper locks again immediately in this demo."),
                h("div.row-end", {},
                  h("button.btn.btn--ghost", { onclick: () => m.close() }, "Keep membership"),
                  h("button.btn.btn--danger", { onclick: () => { cancelMembership(); m.close(); renderAccount(node, ctx); } }, "Cancel membership")
                )
              )
            });
          }
        }, "Cancel membership")
      )
    )
    : h("section.setcard",
      h("div.setcard__head",
        h("span.setcard__ico", { html: icon("lock") }),
        h("div", {}, h("h2", {}, "Browsing — free"), h("p", {}, "Every place nearby, mapped and detailed. No card, no limits."))
      ),
      h("div.upgraderow",
        h("div", {}, h("b", {}, `Unlock Nearby AI — $${PRICE}/mo`), h("span", {}, "Unlimited questions, voice, and plans that mix categories.")),
        h("button.btn.btn--primary.btn--sm", { onclick: () => openUpgrade({ reason: "Unlock the AI helper." }) }, "Upgrade")
      ),
      CONFIG.payments.provider === "demo" ? h("p.fineprint", {}, "Demo mode: checkout unlocks instantly without charging anything.") : null
    );

  const voiceToggle = h("button.switch" + (store.state.voice ? ".is-on" : ""), {
    role: "switch", "aria-checked": String(!!store.state.voice), "aria-label": "Voice input",
    onclick: (e) => {
      store.update({ voice: !store.state.voice });
      e.currentTarget.classList.toggle("is-on", store.state.voice);
      e.currentTarget.setAttribute("aria-checked", String(store.state.voice));
      toast(store.state.voice ? "Voice input on. Open the AI panel and tap the mic." : "Voice input off.", "info");
    }
  }, h("span.switch__knob"));

  const body = h("div.page",
    pageHeader(ctx, "Account", "Signed in and stored in this browser only"),
    h("div.page__body.page__body--narrow",
      h("section.profilecard",
        avatarNode(user, 64),
        h("div.profilecard__id", {}, h("h2", {}, user.name), h("p", {}, user.email),
          h("span.provider", {}, user.provider === "google" ? "Signed in with Google" : "Signed in with Apple")),
        h("span.pill.pill--soft", {}, member ? "AI member" : "Free browse")
      ),
      membershipCard,
      h("section.setcard",
        h("h2", {}, "Preferences"),
        h("div.setrow", {},
          h("div", {}, h("b", {}, "Voice input"), h("span", {}, "Show the mic in the AI panel and let you speak questions.")),
          voiceToggle
        ),
        h("div.setrow", {},
          h("div", {}, h("b", {}, "Location"), h("span", {}, store.state.center?.label || "Not set")),
          h("button.btn.btn--ghost.btn--sm", { onclick: () => ctx.go("browse") }, "Change")
        )
      ),
      h("section.setcard",
        h("h2", {}, "Data"),
        h("div.setrow", {},
          h("div", {}, h("b", {}, "Your history"), h("span", {}, `${store.state.history.length} entries, stored on this device`)),
          h("button.btn.btn--ghost.btn--sm", { onclick: () => ctx.go("activity") }, "View")
        )
      ),
      h("button.btn.btn--ghost.btn--block", {
        onclick: () => { store.signOut(); toast("Signed out.", "info"); ctx.go("landing"); }
      }, h("span", { html: icon("logout") }), "Sign out"),
      h("p.fineprint", {}, "This build has no backend: profile, history and membership live in localStorage. Real auth and billing hooks are documented in the README.")
    )
  );

  node.replaceChildren(body);
}
