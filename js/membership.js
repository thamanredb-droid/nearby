/**
 * Membership — the $10/month gate that unlocks the AI helper.
 *
 * Demo mode runs a local checkout: a card form that never leaves the browser
 * and unlocks instantly. Swap in a real provider by either
 *   - setting CONFIG.payments.checkoutUrl (hosted checkout, returns ?membership=success), or
 *   - replacing `startCheckout` with Stripe Checkout / Payment Links.
 * The rest of the app only reads `store.state.membership.active`.
 */

import { CONFIG } from "./config.js";
import { store } from "./store.js";
import { h, modal, toast, icon } from "./ui.js";

export const PRICE = CONFIG.membershipPriceUsd;

export const MEMBER_FEATURES = [
  ["AI concierge, unlimited", "Ask anything about the street you are on — it reads every listing, not just one category."],
  ["Voice in and out", "Talk to it while you walk; have the answer read back."],
  ["Plans, not just lists", "Dinner, a haircut and a pharmacy in one route, in the order that makes sense."],
  ["Saved asks", "Every question and place you looked at stays in your history."]
];

export function isMember() {
  return !!store.state.membership.active;
}

/** Entry point everywhere the AI is gated. */
export function requireMembership({ reason = "The AI helper is part of Nearby membership." } = {}) {
  if (isMember()) return true;
  openUpgrade({ reason });
  return false;
}

export function openUpgrade({ reason }) {
  const body = h("div.upgrade",
    h("div.upgrade__badge", {}, h("span", { html: icon("sparkle") }), "Nearby AI"),
    h("h2.upgrade__price", {}, `$${PRICE}`, h("small", {}, "/ month")),
    h("p.upgrade__reason", {}, reason),
    h("ul.upgrade__list", {}, MEMBER_FEATURES.map(([t, d]) =>
      h("li", {}, h("span.upgrade__check", { html: icon("check") }), h("div", {}, h("b", {}, t), h("span", {}, d)))
    )),
    h("button.btn.btn--primary.btn--block.btn--lg", {
      onclick: () => { m.close(); startCheckout(); }
    }, `Unlock AI — $${PRICE}/mo`),
    h("p.fineprint", {}, "Cancel anytime. Browsing every place nearby stays free forever."),
    CONFIG.payments.provider === "demo"
      ? h("div.demo-note", {}, h("b", {}, "Demo checkout"), " — no card is charged and no data leaves this browser. Set a checkout URL or Stripe key in ", h("code", {}, "js/config.js"), " to take real payments.")
      : null
  );

  const m = modal({ body, className: "modal--upgrade" });
  return m;
}

export function startCheckout() {
  if (CONFIG.payments.checkoutUrl) {
    const url = new URL(CONFIG.payments.checkoutUrl, window.location.href);
    url.searchParams.set("client_reference_id", store.state.user?.email || "guest");
    url.searchParams.set("return_url", window.location.href.split("?")[0] + "?membership=success");
    window.location.href = url.toString();
    return;
  }
  if (CONFIG.payments.stripePublishableKey) {
    // Hook for Stripe: replace this branch with Stripe.js redirectToCheckout.
    // Documented in README — left as a no-op fallback to demo so the app never
    // dead-ends if only a publishable key is present.
    console.info("[nearby] Stripe key present — finish the integration in js/membership.js");
  }
  openDemoCheckout();
}

function openDemoCheckout() {
  const nameInput = h("input.input", { placeholder: "Name on card", value: store.state.user?.name || "", autocomplete: "cc-name" });
  const cardInput = h("input.input.input--mono", { placeholder: "4242 4242 4242 4242", value: "4242 4242 4242 4242", inputmode: "numeric", autocomplete: "cc-number" });
  const expInput = h("input.input.input--mono", { placeholder: "MM / YY", value: "12 / 29", autocomplete: "cc-exp" });
  const cvcInput = h("input.input.input--mono", { placeholder: "CVC", value: "123", inputmode: "numeric", autocomplete: "cc-csc" });
  const payBtn = h("button.btn.btn--primary.btn--block.btn--lg", {}, `Pay $${PRICE} and unlock`);

  const pay = () => {
    payBtn.disabled = true;
    payBtn.textContent = "Processing…";
    setTimeout(() => {
      store.setMembership(true, "monthly");
      m.close();
      toast(`Membership active — AI is unlocked.`, "success");
      document.dispatchEvent(new CustomEvent("nearby:membership", { detail: { active: true } }));
    }, 1400);
  };
  payBtn.addEventListener("click", pay);

  const body = h("div.checkout",
    h("div.checkout__summary", {},
      h("span", {}, "Nearby membership"),
      h("b", {}, `$${PRICE}.00 / month`)
    ),
    h("div.field", {}, h("label", {}, "Name on card"), nameInput),
    h("div.field", {}, h("label", {}, "Card number"), cardInput),
    h("div.grid2", {},
      h("div.field", {}, h("label", {}, "Expiry"), expInput),
      h("div.field", {}, h("label", {}, "CVC"), cvcInput)
    ),
    payBtn,
    h("p.fineprint", {}, h("span", { html: icon("lock") }), " Demo mode: card details are not sent anywhere and nothing is charged.")
  );

  const m = modal({ title: "Checkout", subtitle: "Unlock the AI helper", body });
  setTimeout(() => cardInput.focus(), 120);
}

export function cancelMembership() {
  store.setMembership(false);
  document.dispatchEvent(new CustomEvent("nearby:membership", { detail: { active: false } }));
  toast("Membership cancelled. AI is locked again.", "info");
}

/** Run on boot: handles ?membership=success from a hosted checkout. */
export function handleReturnFromCheckout() {
  const params = new URLSearchParams(window.location.search);
  if (params.get("membership") === "success") {
    store.setMembership(true, "monthly");
    toast("Membership active — AI unlocked.", "success");
    history.replaceState({}, "", window.location.pathname + window.location.hash);
  }
}
