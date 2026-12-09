/**
 * Auth — Google, Apple, and a demo path that needs no keys.
 *
 * Real flows use the providers' web SDKs, load only when a client ID is set
 * in js/config.js. The demo flow is a local account picker: same resulting
 * user object, same first-login profile fill, no network.
 */

import { CONFIG } from "./config.js";
import { store, DEMO_ACCOUNTS } from "./store.js";
import { h, modal, toast, avatarNode, icon } from "./ui.js";

const GIS_SRC = "https://accounts.google.com/gsi/client";
const APPLE_SRC = "https://appleid.cdn-apple.com/appleauth/appleauth.js";

function loadScript(src) {
  return new Promise((resolve, reject) => {
    if ([...document.scripts].some((s) => s.src === src)) return resolve();
    const s = document.createElement("script");
    s.src = src; s.async = true; s.defer = true;
    s.onload = resolve;
    s.onerror = () => reject(new Error(`Could not load ${src}`));
    document.head.append(s);
  });
}

function decodeJwt(token) {
  const payload = token.split(".")[1];
  const json = decodeURIComponent(atob(payload.replace(/-/g, "+").replace(/_/g, "/")).split("").map((c) => "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2)).join(""));
  return JSON.parse(json);
}

/* ── Sign-in entry point ─────────────────────────────────────────────── */

export async function signIn(provider, { onDone } = {}) {
  const configured = provider === "google" ? CONFIG.googleClientId : CONFIG.appleClientId;

  if (configured) {
    try {
      const user = provider === "google" ? await googleReal() : await appleReal();
      finish(user, onDone);
      return;
    } catch (err) {
      console.warn("[nearby] real sign-in failed, falling back to demo:", err);
      toast("Could not reach the provider — continuing in demo mode.", "warn");
    }
  }
  openDemoSignIn(provider, onDone);
}

function finish(partial, onDone) {
  const provider = partial.provider;
  store.signIn({
    name: partial.name || partial.email.split("@")[0],
    email: partial.email,
    picture: partial.picture || "",
    provider
  });
  const first = !store.state.onboarded;
  store.update({ onboarded: true });
  toast(first ? `Welcome, ${store.state.user.name.split(" ")[0]}. Your profile is ready.` : `Signed in as ${store.state.user.email}`, "success");
  onDone?.();
}

/* ── Google (real) ───────────────────────────────────────────────────── */

async function googleReal() {
  await loadScript(GIS_SRC);
  return new Promise((resolve, reject) => {
    const timeout = setTimeout(() => reject(new Error("Google sign-in timed out")), 90000);
    window.google.accounts.id.initialize({
      client_id: CONFIG.googleClientId,
      callback: (response) => {
        clearTimeout(timeout);
        try {
          const p = decodeJwt(response.credential);
          resolve({ name: p.name, email: p.email, picture: p.picture, provider: "google" });
        } catch (e) { reject(e); }
      },
      auto_select: false,
      cancel_on_tap_outside: true
    });
    // A visible button inside our own surface keeps the flow in-app.
    const host = h("div#gsi-host", { style: { position: "fixed", inset: "0", display: "grid", placeItems: "center", background: "rgba(4,5,9,.72)", zIndex: 9999, backdropFilter: "blur(6px)" } });
    const card = h("div.gsi-card", {},
      h("p", {}, "Continue with Google"),
      h("div", { id: "gsi-btn" }),
      h("button.linkbtn", { onclick: () => { host.remove(); reject(new Error("cancelled")); } }, "Cancel")
    );
    host.append(card);
    document.body.append(host);
    window.google.accounts.id.renderButton(document.getElementById("gsi-btn"), { theme: "filled_black", size: "large", shape: "pill", width: 280 });
  });
}

/* ── Apple (real) ────────────────────────────────────────────────────── */

async function appleReal() {
  await loadScript(APPLE_SRC);
  window.AppleID.auth.init({
    clientId: CONFIG.appleClientId,
    scope: "name email",
    redirectURI: CONFIG.appleRedirectUri || window.location.origin + window.location.pathname,
    usePopup: true
  });
  const res = await window.AppleID.auth.signIn();
  const p = decodeJwt(res.authorization.id_token);
  const name = res.user ? `${res.user.name?.firstName || ""} ${res.user.name?.lastName || ""}`.trim() : "";
  return { name: name || p.email.split("@")[0], email: p.email, picture: "", provider: "apple" };
}

/* ── Demo picker ─────────────────────────────────────────────────────── */

function openDemoSignIn(provider, onDone) {
  const accounts = DEMO_ACCOUNTS.filter((a) => a.provider === provider);
  let chosen = accounts[0] || DEMO_ACCOUNTS[0];

  const accountList = h("div.accountlist");
  const nameInput = h("input.input", { placeholder: "Full name", value: chosen.name, autocomplete: "name" });
  const emailInput = h("input.input", { placeholder: "Email address", value: chosen.email, type: "email", autocomplete: "email" });

  const renderAccounts = () => {
    accountList.replaceChildren(...accounts.map((acc) =>
      h("button.accountrow" + (acc.email === emailInput.value ? ".is-picked" : ""), {
        type: "button",
        onclick: () => {
          chosen = acc;
          emailInput.value = acc.email;
          nameInput.value = acc.name;
          renderAccounts();
        }
      }, avatarNode(acc, 38), h("span", {}, h("b", {}, acc.name), h("small", {}, acc.email)), h("span.tick", { html: icon("check") }))
    ));
  };
  renderAccounts();

  const submit = () => {
    const email = emailInput.value.trim();
    const name = nameInput.value.trim();
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) { toast("Enter a valid email address.", "warn"); emailInput.focus(); return; }
    if (!name) { toast("Enter your name.", "warn"); nameInput.focus(); return; }
    m.close();
    finish({ name, email, picture: chosen?.email === email ? chosen.picture : "", provider }, onDone);
  };

  const body = h("div.signin",
    h("p.signin__lead", {}, provider === "google"
      ? "Pick a demo Google account, or type any name and email. Your profile is filled from it — exactly what the real OAuth hand-off returns."
      : "Pick a demo Apple ID, or type any name and email."),
    accountList,
    h("div.or", {}, h("span", {}, "or use another account")),
    h("div.field", {}, h("label", {}, "Name"), nameInput),
    h("div.field", {}, h("label", {}, "Email"), emailInput),
    h("button.btn.btn--primary.btn--block", { onclick: submit }, `Continue as ${provider === "google" ? "Google" : "Apple"} user`),
    h("p.fineprint", {}, "Demo mode: nothing leaves your browser. Add your ",
      provider === "google" ? "Google OAuth client ID" : "Apple Services ID",
      " in js/config.js to switch this to the real provider.")
  );

  const m = modal({
    title: provider === "google" ? "Sign in with Google" : "Sign in with Apple",
    subtitle: "First sign-in fills your profile automatically",
    body
  });
  setTimeout(() => emailInput.focus(), 100);
  emailInput.addEventListener("keydown", (e) => e.key === "Enter" && submit());
}
