/** Landing page — the sell before login. */

import { h, icon, logo, toast } from "./ui.js";
import { CATEGORIES } from "./seed.js";
import { signIn } from "./auth.js";
import { CONFIG } from "./config.js";
import { PRICE } from "./membership.js";

export function renderLanding(node, ctx) {
  const start = (provider = "google") => signIn(provider, { onDone: () => ctx.go("browse") });

  const nav = h("header.land-nav",
    h("div.land-nav__inner",
      logo(),
      h("nav.land-nav__links",
        h("a", { href: "#features" }, "Features"),
        h("a", { href: "#how" }, "How it works"),
        h("a", { href: "#pricing" }, "Pricing")
      ),
      h("div.land-nav__actions",
        h("button.btn.btn--ghost", { onclick: () => start("google") }, "Sign in"),
        h("button.btn.btn--primary", { onclick: () => start("google") }, "Get started", h("span", { html: icon("arrow") }))
      )
    )
  );

  const mapDots = [
    [22, 38, "restaurant"], [33, 62, "cafe"], [48, 30, "salon"], [58, 70, "gym"],
    [67, 44, "clinic"], [76, 58, "bookstore"], [40, 78, "bakery"], [72, 26, "bar"], [52, 55, "spa"]
  ].map(([x, y, c], i) => h("span.mock-pin", {
    style: { left: `${x}%`, top: `${y}%`, "--pin": CATEGORIES[c].color, animationDelay: `${i * 0.18}s` },
    title: CATEGORIES[c].label
  }));

  const hero = h("section.hero",
    h("div.hero__glow.hero__glow--a"),
    h("div.hero__glow.hero__glow--b"),
    h("div.hero__inner",
      h("div.hero__copy",
        h("span.eyebrow", {}, h("span.dot"), "Local discovery, with an AI that knows the street"),
        h("h1", {}, "Everything near you.", h("br"), h("em", {}, "Finally in one place.")),
        h("p.hero__sub", {}, "Shops, salons, restaurants, clinics — whatever is around you right now, on one map, with the details that actually matter. Then ask the AI which one to pick."),
        h("div.hero__cta",
          h("button.btn.btn--primary.btn--lg", { onclick: () => start("google") }, "Find what's near me", h("span", { html: icon("arrow") })),
          h("a.btn.btn--ghost.btn--lg", { href: "#how" }, "See how it works")
        ),
        h("div.hero__trust",
          h("span", {}, h("i", { html: icon("check") }), "Browse free, no card"),
          h("span", {}, h("i", { html: icon("check") }), "Google & Apple sign-in"),
          h("span", {}, h("i", { html: icon("check") }), "Precise, live location")
        )
      ),
      h("div.hero__visual",
        h("div.mock",
          h("div.mock__map",
            h("div.mock__maphead", {},
              h("span.mock__search", { html: icon("search") }, h("span", {}, "Coffee, salons, anything…")),
              h("span.mock__loc", {}, h("span", { html: icon("pin") }), "Indiranagar")
            ),
            h("div.mock__mapbody", {}, ...mapDots,
              h("div.mock__you", {}, h("span")),
              h("div.mock__tiles")
            ),
            h("div.mock__place",
              h("div.mock__place-thumb", {}, "☕"),
              h("div", {},
                h("b", {}, "Dyu Art Cafe"),
                h("span", {}, "★ 4.6 · 2,841 · 450 m"),
                h("small", {}, "Open now · Breakfast, coffee, wifi")
              )
            )
          ),
          h("div.mock__ai",
            h("div.mock__ai-head", {}, h("span.ai-orb", { html: icon("sparkle") }), "Nearby AI"),
            h("p", {}, "Two good options within 600 m. Dyu is quieter for work; Third Wave has the better flat white."),
            h("div.mock__ai-chip", {}, "Ask about anything nearby…"),
          ),
          h("div.mock__badge", {}, h("b", {}, "38"), " places near you")
        )
      )
    )
  );

  const ticker = h("div.ticker",
    h("div.ticker__track", {},
      ...[...Object.values(CATEGORIES), ...Object.values(CATEGORIES)].map((c) =>
        h("span.ticker__item", {}, h("em", {}, c.icon), c.label)
      )
    )
  );

  const features = [
    ["pin", "Any category, one map", "Not a restaurant finder. Salons, chemists, tailors, dentists, hardware shops — every listing within your radius, sorted by what is actually close."],
    ["clock", "Open now, not 'probably'", "Live opening hours on every card, so you never walk to a closed door again."],
    ["sparkle", "An AI that reads the street", "Tell it the situation — dinner for two, a haircut before 6, medicine at midnight — and it picks two or three real options with the reasoning."],
    ["mic", "Voice, when your hands are full", "Turn voice on and just talk. It answers out loud if you want it to."],
    ["history", "Everything you looked at", "Your profile keeps a quiet record of places you opened and questions you asked, so you can find that salon again."],
    ["pin2", "Precise, not 'nearby-ish'", "Browser location plus Google Maps places you within metres, and you can drop the pin anywhere else in a tap."]
  ];

  const featureSection = h("section.section#features",
    h("div.section__head",
      h("span.eyebrow", {}, "What it does"),
      h("h2", {}, "Built for the question you actually ask: ",
        h("em", {}, "\u201cwhat's good around here?\u201d")),
      h("p", {}, "Every listing in your radius, with ratings, hours, distance and the one line that tells you if it is your kind of place.")
    ),
    h("div.featuregrid", {}, features.map(([ic, title, body], i) =>
      h("article.feature", { style: { animationDelay: `${i * 60}ms` } },
        h("span.feature__icon", { html: ic === "pin2" ? icon("sliders") : icon(ic) }),
        h("h3", {}, title),
        h("p", {}, body)
      )
    ))
  );

  const how = h("section.section.section--tight#how",
    h("div.section__head",
      h("span.eyebrow", {}, "How it works"),
      h("h2", {}, "Three taps to something good.")
    ),
    h("div.steps", {},
      [["01", "Sign in, profile done", "Google or Apple. Your name and email fill the profile — nothing to type."],
       ["02", "Pick your spot", "Allow precise location, or choose an area. The map recentres and the list rebuilds around you."],
       ["03", "Browse, or ask", "Scroll everything nearby. Or open the AI and describe the moment you are in."]]
      .map(([n, t, d]) => h("div.step", {}, h("span.step__n", {}, n), h("h3", {}, t), h("p", {}, d)))
    )
  );

  const aiSection = h("section.section.ai-split",
    h("div.ai-split__copy",
      h("span.eyebrow", {}, "Membership · $", String(PRICE), " / month"),
      h("h2", {}, "The AI is the good part."),
      h("p", {}, "Browsing is free, forever. The concierge is for members: it reads every listing around you — not one category — and answers like someone who lives there."),
      h("ul.checklist", {},
        h("li", {}, h("span", { html: icon("check") }), h("div", {}, h("b", {}, "Ask in your own words"), h("span", {}, "\u201cCheap lunch, ten minutes' walk, not another dosa place.\u201d"))),
        h("li", {}, h("span", { html: icon("check") }), h("div", {}, h("b", {}, "Voice in and out"), h("span", {}, "Talk while you walk; have it read the answer back."))),
        h("li", {}, h("span", { html: icon("check") }), h("div", {}, h("b", {}, "Plans, not lists"), h("span", {}, "Dinner, then a bar, then a chemist open late — in one route."))),
        h("li", {}, h("span", { html: icon("check") }), h("div", {}, h("b", {}, "It stays with you"), h("span", {}, "The panel follows you from place to place as you browse.")))
      ),
      h("button.btn.btn--primary.btn--lg", { onclick: () => start("google") }, `Start for $${PRICE}/mo`, h("span", { html: icon("arrow") }))
    ),
    h("div.ai-split__visual",
      h("div.chatmock",
        h("div.chatmock__head", {}, h("span.ai-orb", { html: icon("sparkle") }), h("b", {}, "Nearby AI"), h("span.chatmock__voice", { html: icon("mic") })),
        h("div.chatmock__body",
          h("div.cm.cm--user", {}, "somewhere for dinner tonight, not too loud, under $30 for two"),
          h("div.cm.cm--ai", {}, "Three that fit. Toit is the loud one — skip it tonight. ",
            h("b", {}, "Green Theory"), " is a garden table, all vegetarian, about $22 for two, 1.2 km away and open till 10.",
            h("div.cm__cards", {},
              h("div.cm__card", {}, h("span", {}, "🌿"), h("div", {}, h("b", {}, "Green Theory"), h("small", {}, "★ 4.3 · 1.2 km · $$"))),
              h("div.cm__card", {}, h("span", {}, "🍽️"), h("div", {}, h("b", {}, "Sora & Smoke"), h("small", {}, "★ 4.5 · 900 m · $$$"))),
              h("div.cm__card", {}, h("span", {}, "🥗"), h("div", {}, h("b", {}, "The Green Bowl"), h("small", {}, "★ 4.2 · 600 m · $$")))
            )
          ),
          h("div.cm.cm--typing", {}, h("i"), h("i"), h("i"))
        ),
        h("div.chatmock__compose", {}, h("span", {}, "Ask about anything nearby…"), h("span.chatmock__send", { html: icon("send") }))
      )
    )
  );

  const pricing = h("section.section#pricing",
    h("div.section__head",
      h("span.eyebrow", {}, "Pricing"),
      h("h2", {}, "Free to look. Pay only for the brain.")
    ),
    h("div.pricegrid",
      h("article.price",
        h("h3", {}, "Browse"),
        h("div.price__num", {}, "$0", h("small", {}, " forever")),
        h("p", {}, "Everything nearby, mapped and detailed."),
        h("ul", {},
          h("li", {}, h("span", { html: icon("check") }), "Every category in your radius"),
          h("li", {}, h("span", { html: icon("check") }), "Ratings, hours, distance, contact"),
          h("li", {}, h("span", { html: icon("check") }), "Full place detail pages"),
          h("li", {}, h("span", { html: icon("check") }), "Lookup history in your profile")
        ),
        h("button.btn.btn--ghost.btn--block", { onclick: () => start("google") }, "Browse free")
      ),
      h("article.price.price--featured",
        h("span.price__flag", {}, "Membership"),
        h("h3", {}, "Nearby AI"),
        h("div.price__num", {}, `$${PRICE}`, h("small", {}, "/ month")),
        h("p", {}, "The concierge, on top of everything free."),
        h("ul", {},
          h("li", {}, h("span", { html: icon("check") }), "Unlimited AI questions"),
          h("li", {}, h("span", { html: icon("check") }), "Voice input and read-aloud answers"),
          h("li", {}, h("span", { html: icon("check") }), "Multi-stop plans around you"),
          h("li", {}, h("span", { html: icon("check") }), "Every ask saved to history")
        ),
        h("button.btn.btn--primary.btn--block", { onclick: () => start("google") }, `Start membership — $${PRICE}/mo`),
        h("p.fineprint", {}, "Cancel anytime. No card needed in demo mode.")
      )
    )
  );

  const faqs = [
    ["Do I need to pay to use the app?", "No. Browsing every place around you is free and always will be. The $10/month membership only unlocks the AI helper."],
    ["How precise is the location?", "You allow browser location, which is typically accurate to a few metres, and every result is measured from that point. You can also drop the pin on any neighbourhood manually."],
    ["What data do you keep?", "In this build, everything — your profile, history and membership — stays in your browser's local storage. Nothing is sent to a server."],
    ["Does the AI work without an API key?", "Yes. Without a key it answers from the same local places data, on-device. Add a key in js/config.js and the same panel calls a live model instead."]
  ];

  const faq = h("section.section.section--tight",
    h("div.section__head", h("span.eyebrow", {}, "Questions"), h("h2", {}, "The short answers.")),
    h("div.faq", {}, faqs.map(([q, a]) =>
      h("details.faq__item", {},
        h("summary", {}, q, h("span", { html: icon("chevron") })),
        h("p", {}, a)
      )
    ))
  );

  const ctaBand = h("section.ctaband",
    h("div.ctaband__inner",
      h("h2", {}, "There is something good within walking distance."),
      h("p", {}, "Sign in and find it in under a minute."),
      h("div.ctaband__btns",
        h("button.btn.btn--primary.btn--lg", { onclick: () => start("google") }, h("span", { html: icon("google") }), "Continue with Google"),
        h("button.btn.btn--ghost.btn--lg", { onclick: () => start("apple") }, h("span", { html: icon("apple") }), "Continue with Apple")
      )
    )
  );

  const footer = h("footer.land-footer",
    h("div.land-footer__inner",
      h("div", {}, logo(), h("p", {}, "Local discovery, with an AI that knows the street.")),
      h("div.footer__cols",
        h("div", {}, h("b", {}, "Product"), h("a", { href: "#features" }, "Features"), h("a", { href: "#pricing" }, "Pricing"), h("a", { href: "#how" }, "How it works")),
        h("div", {}, h("b", {}, "Build"), h("span", {}, "Static · GitHub Pages"), h("span", {}, "Google Maps ready"), h("span", {}, "Bring your own AI key"))
      ),
      h("div.footer__note", {},
        h("span", {}, `© ${new Date().getFullYear()} Nearby. Demo build.`),
        h("span", {}, CONFIG.googleMapsApiKey || CONFIG.ai.apiKey ? "" : "Runs fully without API keys.")
      )
    )
  );

  node.replaceChildren(h("div.land", {}, nav, hero, ticker, featureSection, how, aiSection, pricing, faq, ctaBand, footer));

  // Smooth-scroll for in-page anchors.
  node.querySelectorAll('a[href^="#"]').forEach((a) => {
    a.addEventListener("click", (e) => {
      const id = a.getAttribute("href").slice(1);
      const target = document.getElementById(id);
      if (target) { e.preventDefault(); target.scrollIntoView({ behavior: "smooth", block: "start" }); }
    });
  });

  // Reveal on scroll.
  const revealTargets = node.querySelectorAll(".feature, .step, .section__head, .price, .chatmock");
  const io = new IntersectionObserver((entries) => {
    entries.forEach((en) => en.isIntersecting && en.target.classList.add("in"));
  }, { threshold: 0.05, rootMargin: "0px 0px -6% 0px" });
  revealTargets.forEach((el) => io.observe(el));
  // Safety net: never leave content invisible if the observer misses.
  setTimeout(() => revealTargets.forEach((el) => el.classList.add("in")), 3200);
}
