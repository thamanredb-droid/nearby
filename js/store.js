/**
 * Store — app state + localStorage persistence.
 * Small enough to keep as one object; every write goes through save().
 */

const KEY = "nearby.state.v1";

const DEFAULT_STATE = {
  user: null,            // {name,email,picture,provider,createdAt}
  membership: { active: false, since: null, plan: null },
  history: [],           // {type:'view'|'ask', id?, name?, text?, at}
  center: null,          // {lat,lng,label,accuracy?}
  radius: 5000,
  category: "all",
  lastQuery: "",
  aiOpen: false,
  voice: false,
  onboarded: false
};

function read() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return structuredClone(DEFAULT_STATE);
    const parsed = JSON.parse(raw);
    return { ...structuredClone(DEFAULT_STATE), ...parsed, membership: { ...DEFAULT_STATE.membership, ...(parsed.membership || {}) } };
  } catch {
    return structuredClone(DEFAULT_STATE);
  }
}

export const store = {
  state: read(),
  listeners: new Set(),

  save() {
    try {
      localStorage.setItem(KEY, JSON.stringify(this.state));
    } catch { /* private mode / quota — keep in memory */ }
    this.listeners.forEach((fn) => fn(this.state));
  },

  on(fn) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  },

  update(patch) {
    Object.assign(this.state, patch);
    this.save();
  },

  addHistory(entry) {
    const last = this.state.history[0];
    if (last && last.type === entry.type && last.id === entry.id && Date.now() - last.at < 60000) return;
    this.state.history.unshift({ ...entry, at: Date.now() });
    this.state.history = this.state.history.slice(0, 120);
    this.save();
  },

  clearHistory() {
    this.state.history = [];
    this.save();
  },

  signIn(user) {
    this.state.user = { ...user, createdAt: this.state.user?.createdAt || Date.now() };
    this.save();
  },

  signOut() {
    this.state.user = null;
    this.state.aiOpen = false;
    this.save();
  },

  setMembership(active, plan = null) {
    this.state.membership = active ? { active: true, since: this.state.membership.since || Date.now(), plan } : { active: false, since: null, plan: null };
    this.save();
  }
};

/** Demo accounts used by the demo sign-in picker. */
export const DEMO_ACCOUNTS = [
  { name: "Thaman B", email: "thaman.b@gmail.com", provider: "google", picture: "" },
  { name: "Priya Nair", email: "priya.nair@gmail.com", provider: "google", picture: "" },
  { name: "Alex Turner", email: "alex.turner@icloud.com", provider: "apple", picture: "" }
];
