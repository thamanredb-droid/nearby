/** App boot + routing. */

import { store } from "./store.js";
import { PlacesProvider } from "./places.js";
import { AIHelper } from "./ai.js";
import { renderLanding } from "./landing.js";
import { BrowseView } from "./browse.js";
import { renderActivity, renderAccount } from "./views.js";
import { handleReturnFromCheckout } from "./membership.js";
import { toast } from "./ui.js";

const root = document.getElementById("root");
const provider = new PlacesProvider();
const ai = new AIHelper(provider);

let view = null; // active view with optional destroy()

const ctx = {
  provider,
  ai,
  pendingOpenId: null,
  go(route) {
    const next = `#/${route}`;
    if (location.hash === next) route_();
    else location.hash = next;
  }
};

function cleanup() {
  view?.destroy?.();
  view = null;
  root.replaceChildren();
  document.body.classList.remove("is-app");
}

function route_() {
  const path = (location.hash.replace(/^#\/?/, "") || "landing").split("?")[0];
  const signedIn = !!store.state.user;

  if (!signedIn && path !== "landing") { ctx.go("landing"); return; }
  if (signedIn && path === "landing") { ctx.go("browse"); return; }

  if (path === "landing") {
    cleanup();
    renderLanding(root, ctx);
    window.scrollTo({ top: 0 });
    return;
  }

  // App routes share the dark shell.
  if (path === "browse") {
    if (view instanceof BrowseView) return;
    cleanup();
    document.body.classList.add("is-app");
    view = new BrowseView(root, ctx);
    view.mount();
    return;
  }

  if (path === "activity" || path === "account") {
    cleanup();
    document.body.classList.add("is-app");
    const node = document.createElement("div");
    root.append(node);
    if (path === "activity") renderActivity(node, ctx);
    else renderAccount(node, ctx);
    window.scrollTo({ top: 0 });
    return;
  }

  ctx.go(signedIn ? "browse" : "landing");
}

window.addEventListener("hashchange", route_);

// Auth hand-off from a hosted checkout.
handleReturnFromCheckout();

// Errors should never leave a blank page.
window.addEventListener("error", (e) => {
  console.error(e.error || e.message);
});

if (!location.hash) location.hash = store.state.user ? "#/browse" : "#/landing";
route_();
