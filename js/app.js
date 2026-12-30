/**
 * GO.Land — Application Router, Bilingual RTL Engine, Calculators & Forms
 */
(function () {
  const CFG = window.GOLAND_CONFIG;
  let lang = CFG.settings.defaultLang || "en";
  let currentRoute = "home";
  let calcScrollBound = false;
  let revealObserver = null;

  const BRAND_HTML = `<span class="latin-brand">GO.Land</span>`;
  const esc = (s) =>
    String(s == null ? "" : s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  const brandify = (s) => esc(s).replace(/GO\.Land/g, BRAND_HTML);

  const OLIVE_SVG = `
    <svg viewBox="0 0 64 20" fill="none" aria-hidden="true">
      <path d="M4 12 C22 10, 42 10, 60 12" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/>
      <ellipse cx="16" cy="7" rx="5.5" ry="2.6" transform="rotate(-24 16 7)" fill="currentColor"/>
      <ellipse cx="28" cy="14.5" rx="5" ry="2.4" transform="rotate(20 28 14.5)" fill="currentColor"/>
      <ellipse cx="38" cy="6.5" rx="5.5" ry="2.6" transform="rotate(-18 38 6.5)" fill="currentColor"/>
      <ellipse cx="50" cy="14" rx="5" ry="2.3" transform="rotate(22 50 14)" fill="currentColor"/>
    </svg>`;

  const ICONS = {
    bowling: `<svg class="photo-placeholder-icon" viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="24" cy="24" r="18"/><circle cx="19" cy="18" r="2" fill="currentColor"/><circle cx="27" cy="17" r="2" fill="currentColor"/><circle cx="23" cy="24" r="2" fill="currentColor"/></svg>`,
    vr: `<svg class="photo-placeholder-icon" viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="6" y="16" width="36" height="18" rx="7"/><path d="M18 34c2-4 4-6 6-6s4 2 6 6"/><circle cx="17" cy="25" r="3"/><circle cx="31" cy="25" r="3"/></svg>`,
    laser: `<svg class="photo-placeholder-icon" viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="24" cy="24" r="12"/><circle cx="24" cy="24" r="4"/><path d="M24 6v6M24 36v6M6 24h6M36 24h6"/></svg>`,
    food: `<svg class="photo-placeholder-icon" viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M10 22c0-7 6-12 14-12s14 5 14 12H10Z"/><path d="M8 27h32"/><path d="M11 32h26a4 4 0 0 1-4 4H15a4 4 0 0 1-4-4Z"/></svg>`,
    lodge: `<svg class="photo-placeholder-icon" viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 24 24 9l18 15"/><path d="M11 22v17h26V22"/><path d="M20 39v-9h8v9"/></svg>`,
  };

  function photoPlaceholder({ tag, sub = "", accent = "amber", circle = false, icon = "lodge" }) {
    return `
      <div class="photo-placeholder accent-${accent} ${circle ? "is-circle" : ""}">
        ${ICONS[icon] || ICONS.lodge}
        <span class="photo-placeholder-tag">${esc(tag)}</span>
        ${sub ? `<span class="photo-placeholder-sub">${esc(sub)}</span>` : ""}
      </div>`;
  }

  function heScaffoldNotice() {
    if (lang !== "he") return "";
    return `<div class="he-scaffold-banner">${brandify(CFG.copy.he.hebrewScaffoldNote)}</div>`;
  }

  function buildNewsletterForm(prefix) {
    const t = CFG.copy[lang].newsletter;
    const months = CFG.months[lang];
    return `
      <form class="lodge-form cols-2 js-preview-form" data-subject="GO.Land List & Birthday Club Sign-up" data-prefix="${prefix}">
        <div class="field-group">
          <label for="${prefix}-name">${esc(t.nameLabel)}</label>
          <input id="${prefix}-name" name="name" type="text" required placeholder="${lang === "he" ? "ישראל ישראלי" : "Your name"}" />
        </div>
        <div class="field-group">
          <label for="${prefix}-email">${esc(t.emailLabel)}</label>
          <input id="${prefix}-email" name="email" type="email" required placeholder="name@example.com" dir="ltr" />
        </div>
        <div class="field-group">
          <label for="${prefix}-phone">${esc(t.phoneLabel)}</label>
          <input id="${prefix}-phone" name="phone" type="tel" placeholder="+972-50-000-0000" dir="ltr" />
        </div>
        <div class="field-group" style="justify-content:center;">
          <label class="checkbox-row">
            <input type="checkbox" name="birthday_club" class="js-club-toggle" data-target="${prefix}-month-wrap" />
            <span>${esc(t.clubLabel)}</span>
          </label>
        </div>
        <div class="field-group span-full" id="${prefix}-month-wrap" style="display:none;">
          <label for="${prefix}-month">${esc(t.monthLabel)}</label>
          <select id="${prefix}-month" name="birthday_month">
            <option value="">${lang === "he" ? "בחרו חודש" : "Select month"}</option>
            ${months.map((m) => `<option value="${esc(m)}">${esc(m)}</option>`).join("")}
          </select>
        </div>
        <div class="span-full" style="display:flex;flex-wrap:wrap;gap:10px;align-items:center;">
          <button class="btn btn-amber" type="submit">${esc(t.submit)}</button>
        </div>
        <p class="form-preview-note span-full">${brandify(CFG.copy[lang].previewNotice)}</p>
        <div class="form-feedback span-full" role="status" aria-live="polite"></div>
      </form>`;
  }

  function renderCalculatorsSection() {
    const t = CFG.copy[lang].home;
    const isHe = lang === "he";
    const cols = CFG.pricing.calculators
      .map((calc, idx) => {
        const title = isHe ? calc.titleHe : calc.titleEn;
        const sub = isHe ? calc.subHe : calc.subEn;
        const note = isHe ? calc.noteHe : calc.noteEn;
        const sum = calc.items.reduce((acc, it) => acc + it.amount, 0);
        const totalLabel = calc.hideTotalSum
          ? (isHe ? calc.customTotalLabelHe : calc.customTotalLabelEn)
          : `₪${sum.toLocaleString()}`;
        return `
          <div class="calc-col" data-calc-idx="${idx}" data-hide-sum="${calc.hideTotalSum ? "1" : "0"}" data-total="${sum}">
            <div class="calc-body" aria-hidden="true">
              <div class="calc-lcd">
                <span class="calc-lcd-tag">${esc(title)}</span>
                <span class="calc-lcd-val">₪0</span>
              </div>
              <div class="calc-keys">
                <span class="calc-key">7</span><span class="calc-key">8</span><span class="calc-key">9</span><span class="calc-key">C</span>
                <span class="calc-key">4</span><span class="calc-key">5</span><span class="calc-key">6</span><span class="calc-key">+</span>
                <span class="calc-key">1</span><span class="calc-key">2</span><span class="calc-key">3</span><span class="calc-key">=</span>
                <span class="calc-key is-total">TOTAL</span>
              </div>
            </div>
            <div class="calc-receipt">
              <div class="receipt-head">
                <strong>${BRAND_HTML}</strong>
                <span>${esc(sub)}</span>
              </div>
              <hr class="receipt-rule" />
              ${calc.items
                .map(
                  (it) => `
                  <div class="receipt-line" data-amt="${it.amount}">
                    <span>${esc(isHe ? it.labelHe : it.labelEn)}</span>
                    <span class="r-price">₪${it.amount.toLocaleString()}</span>
                  </div>`
                )
                .join("")}
              <hr class="receipt-rule" />
              <div class="receipt-total">
                <span>${isHe ? "סה״כ" : "TOTAL"}</span>
                <span class="r-price">${esc(totalLabel)}</span>
              </div>
              <div class="receipt-note">${esc(note)}</div>
            </div>
          </div>`;
      })
      .join("");

    return `
      <section class="calc-track" id="home-calc-track">
        <div class="container calc-sticky">
          <div class="calc-head-row">
            <div>
              <span class="brush-label walnut">${isHe ? "חשבון הלודג׳" : "Lodge Tab"}</span>
              <h2>${esc(t.calcHeading)}</h2>
            </div>
            <div style="display:flex;flex-wrap:wrap;gap:10px;">
              <a class="btn btn-ink" href="#prices">${esc(CFG.copy[lang].seePrices)}</a>
              <button class="btn btn-amber js-book-btn" type="button">${esc(CFG.copy[lang].bookNow)}</button>
            </div>
          </div>
          <div class="calculators-grid">${cols}</div>
        </div>
      </section>`;
  }

  // ── Page Templates ───────────────────────────────────────────────────

  function pageHome() {
    const t = CFG.copy[lang];
    const h = t.home;
    const isHe = lang === "he";
    const banner = CFG.banner[lang];

    return `
      <section class="hero-track" id="hero-track" aria-label="Walk into GO.Land">
        <div class="hero-stage">
          <canvas class="walk-canvas" id="walk-canvas"></canvas>
          <video class="walk-idle-video" id="walk-idle-a" muted playsinline preload="none"></video>
          <video class="walk-idle-video" id="walk-idle-b" muted playsinline preload="none"></video>
          <div class="hero-vignette"></div>

          <div class="standin-pill">${esc(t.standInBadge)}</div>

          <div class="walk-rail" aria-hidden="true">
            <span class="walk-rail-dot is-active"></span>
            <span class="walk-rail-dot"></span>
            <span class="walk-rail-dot"></span>
            <span class="walk-rail-dot"></span>
          </div>

          <div class="walk-caption" id="walk-caption">
            <span class="walk-caption-step" id="wc-step">01 / 04</span>
            <h2 class="walk-caption-title" id="wc-title">Golan Heights, Golden Hour</h2>
            <p class="walk-caption-sub" id="wc-sub"></p>
          </div>

          <div class="scroll-cue" id="scroll-cue">
            <span class="scroll-cue-label">${esc(t.scrollCue)}</span>
            <svg viewBox="0 0 28 14" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M2 2 L14 12 L26 2"/>
            </svg>
          </div>

          <div class="hero-payoff" id="hero-payoff">
            <h1>${BRAND_HTML}</h1>
            <p class="payoff-script">${esc(h.heroPayoff)}</p>
            <div class="hero-payoff-ctas">
              <a class="btn btn-amber btn-primary-mobile" href="#parties">${esc(t.bookParty)}</a>
              <a class="btn btn-ghost" href="#groups">${esc(t.planEvent)}</a>
              <a class="btn btn-ghost" href="#prices">${esc(t.seePrices)}</a>
            </div>
          </div>
        </div>
      </section>

      <div class="lodge-sheet brush-edge-top" id="lodge-sheet">
        <div class="container">
          ${heScaffoldNotice()}

          ${CFG.banner.enabled ? `
            <section class="opening-banner reveal" id="opening-banner">
              <div class="opening-banner-head">
                <span class="brush-label amber">${esc(banner.badge)}</span>
                <h2>${esc(banner.headline)}</h2>
              </div>
              <p>${esc(banner.text)}</p>
              ${buildNewsletterForm("home-nl")}
            </section>` : ""}

          <section class="intro-section">
            <div class="intro-copy reveal">
              <span class="brush-label">${isHe ? "קצרין · רמת הגולן" : "Katzrin · Golan Heights"}</span>
              <h2>${BRAND_HTML}.<br/><span class="script-accent" style="color:var(--pine);font-weight:700;">${esc(t.tagline)}</span></h2>
              <p class="lead">${esc(h.introLead)}</p>
              <p>${esc(h.introBody)}</p>
              <div style="display:flex;flex-wrap:wrap;gap:10px;">
                <a class="btn btn-amber" href="#parties">${esc(t.bookParty)}</a>
                <a class="btn btn-outline-dark" href="#groups">${esc(t.planEvent)}</a>
                <a class="btn btn-outline-dark" href="#prices">${esc(t.seePrices)}</a>
              </div>
            </div>
            <div class="reveal">
              ${photoPlaceholder({
                tag: "[PLACEHOLDER: hero-lodge-gathering.jpg]",
                sub: isHe ? "שולחן חברים ומשפחות, אור חם על עץ ובזלת בגולן" : "Golan golden hour, timber beams & real families laughing",
                accent: "amber",
                icon: "lodge",
              })}
            </div>
          </section>

          <div class="olive-divider">${OLIVE_SVG}</div>

          <section class="section-block" id="pillars">
            <div class="section-header reveal">
              <span class="brush-label walnut">${isHe ? "4 עולמות תחת קורת גג אחת" : "Four Activity Pillars"}</span>
              <h2>${isHe ? "בחרו את הפעילות שלכם" : "Pick a lane."}</h2>
              <p>${esc(h.pillarsIntro)}</p>
            </div>
            <div class="pillars-grid">
              ${h.pillars
                .map(
                  (p) => `
                  <a class="pillar-card reveal" href="#${p.id}">
                    ${photoPlaceholder({
                      tag: p.photo,
                      accent: p.accent,
                      circle: true,
                      icon: p.id === "laser-tag" ? "laser" : p.id === "food-bar" ? "food" : p.id,
                    })}
                    <h3>${esc(p.title)}</h3>
                    <span class="brush-label ${p.accent === "vr" ? "vr" : p.accent === "laser" ? "laser" : p.accent === "pine" ? "" : "amber"}">${esc(p.sub)}</span>
                    <p>${esc(p.copy)}</p>
                    <span class="pillar-link">${isHe ? "לפרטים נוספים ←" : "Explore →"}</span>
                  </a>`
                )
                .join("")}
            </div>
          </section>
        </div>

        <section class="party-band">
          <div class="container">
            <div class="section-header reveal">
              <span class="brush-label amber">${isHe ? "ימי הולדת ובר/בת מצווה" : "Parties & Celebrations"}</span>
              <h2>${esc(h.partyHeading)}</h2>
            </div>
            <div class="party-cards-grid">
              ${h.partyCards
                .map(
                  (c) => `
                  <article class="party-preview-card reveal">
                    <h3>${esc(c.title)}</h3>
                    <p>${esc(c.meta)}</p>
                    <a class="btn btn-amber" style="align-self:flex-start;" href="#parties">${esc(c.cta)}</a>
                  </article>`
                )
                .join("")}
            </div>
          </div>
        </section>

        <div class="container section-block reveal">
          <div class="section-header">
            <span class="brush-label">${isHe ? "שקיפות מלאה" : "Transparent Pricing"}</span>
            <h2>${esc(h.noSurprisesTitle)}</h2>
            <p>${esc(h.noSurprisesText)}</p>
          </div>
          <div class="lodge-table-wrap">
            <table class="lodge-table">
              <thead>
                <tr>
                  <th>${isHe ? "פעילות" : "Activity"}</th>
                  <th>${isHe ? "מחיר / פרטים" : "Price / details"}</th>
                </tr>
              </thead>
              <tbody>
                ${CFG.pricing.homeTable
                  .map(
                    (row) => `
                    <tr>
                      <td>${esc(isHe ? row.activityHe : row.activityEn)}</td>
                      <td class="price-cell">${esc(isHe ? row.detailHe : row.detailEn)}</td>
                    </tr>`
                  )
                  .join("")}
              </tbody>
            </table>
          </div>
        </div>

        ${renderCalculatorsSection()}
      </div>`;
  }

  function subHero({ badge, badgeClass = "", theme = "", title, tagline, copy, stats = [], photoTag, photoSub, accent = "amber", icon = "lodge", ctas = "" }) {
    return `
      <section class="subpage-hero ${theme}">
        <div class="container subpage-hero-grid">
          <div>
            <span class="brush-label ${badgeClass}">${esc(badge)}</span>
            <h1>${brandify(title)}</h1>
            <p class="sub-tagline">${esc(tagline)}</p>
            <p>${brandify(copy)}</p>
            ${stats.length ? `<div class="stat-row">${stats.map((s) => `<span class="stat-chip">${esc(s)}</span>`).join("")}</div>` : ""}
            ${ctas ? `<div style="display:flex;flex-wrap:wrap;gap:10px;margin-top:20px;">${ctas}</div>` : ""}
          </div>
          <div>
            ${photoPlaceholder({ tag: photoTag, sub: photoSub, accent, circle: true, icon })}
          </div>
        </div>
      </section>`;
  }

  function pageBowling() {
    const isHe = lang === "he";
    return `
      <div class="subpage-wrap">
        ${subHero({
          badge: isHe ? "באולינג · 10 מסלולים" : "Bowling · 10 Lanes",
          badgeClass: "amber",
          title: isHe ? "באולינג" : "Bowling",
          tagline: isHe ? "עשרה מסלולים. לכל גיל. כולל נעליים." : "Ten lanes. Every age. Shoes included.",
          copy: isHe
            ? "עשרת המסלולים המודרניים שלנו כוללים ניקוד אלקטרוני, ישיבה נוחה וכדורים לכל גיל ורמה. [טקסט עברי סופי יסופק בהמשך]"
            : "Our ten modern lanes have electronic scoring, comfortable lane seating and balls for every age and skill level, from first-timers to league regulars. Shoe rental is included in every price, and food and drinks come straight to your lane.",
          stats: isHe ? ["10 מסלולים", "כולל נעליים", "אוכל ישירות למסלול"] : ["10 Modern Lanes", "Shoes Included", "Lane-side Food & Drinks"],
          photoTag: "[PLACEHOLDER: bowling-lanes.jpg]",
          photoSub: isHe ? "אור זהוב על עץ, משפחות וחברים צוחקים" : "Warm light on timber lanes & real Golan families",
          accent: "amber",
          icon: "bowling",
          ctas: `<button class="btn btn-amber js-book-btn" type="button">${esc(CFG.copy[lang].bookNow)}</button><a class="btn btn-ghost" href="#prices">${esc(CFG.copy[lang].seePrices)}</a>`,
        })}
        <div class="container subpage-body">
          ${heScaffoldNotice()}
          <div class="info-grid">
            <article class="info-card highlight-amber">
              <span class="brush-label amber">${isHe ? "יום חול" : "Weekday Special"}</span>
              <h3>${isHe ? "3 שעות פאוור פליי!" : "3-Hour Power Play!"}</h3>
              <p>${isHe ? "באולינג ללא הגבלה ימים א׳–ה׳, 13:00–16:00. לא זמין בקיץ ובחופשות בית ספר. [נוסח סופי יסופק]" : "Unlimited bowling Sunday to Thursday, 1:00 to 4:00 PM, for ₪80 per person. Perfect for retirees, parents with little ones, students and anyone who works from home. (Not available during summer or school holidays.)"}</p>
              <span class="price-tag">₪80 / person</span>
            </article>
            <article class="info-card">
              <span class="brush-label">${isHe ? "ליגה" : "Weekly League"}</span>
              <h3>${isHe ? "ליגת הבאולינג" : "Bowling League"}</h3>
              <p>${isHe ? "ימים שני ורביעי, 19:00–22:00. באולינג ליגה ללא הגבלה." : "Mondays and Wednesdays, 7:00 to 10:00 PM. Unlimited league bowling for ₪500 a month."}</p>
              <span class="price-tag">₪500 / month</span>
            </article>
            <article class="info-card highlight-pine">
              <span class="brush-label">${isHe ? "משפחות" : "Summer Fridays"}</span>
              <h3>${isHe ? "באולינג ערב שבת!" : "Erev Shabbat Bowling!"}</h3>
              <p>${isHe ? "שישי קיץ: משפחה בת 4 נפשות מקבלת משחק באולינג, שני המבורגרים ושתי נקניקיות." : "Summer Fridays: a family of four gets one game of bowling, two hamburgers and two hot dogs for ₪250."}</p>
              <span class="price-tag">₪250 / family of 4</span>
            </article>
            <article class="info-card">
              <span class="brush-label walnut">${isHe ? "כרטיסייה" : "Loyalty"}</span>
              <h3>${isHe ? "כרטיסיית 10+1" : "Punch card"}</h3>
              <p>${isHe ? "משחקים 10 משחקים, ה-11 במתנה." : "Punch card: bowl 10 games, the 11th is free."}</p>
              <span class="price-tag">${isHe ? "משחק 11 חינם" : "11th game free"}</span>
            </article>
          </div>
        </div>
      </div>`;
  }

  function pageVR() {
    // STRICT BRIEF COMPLIANCE: No section describing physical room / standing beside one another.
    // No claim that GO.Land is the only VR arena in the Golan or Upper Galilee.
    const isHe = lang === "he";
    return `
      <div class="subpage-wrap">
        ${subHero({
          badge: isHe ? "זירת VR · 6 שחקנים" : "VR Arena · 6 Players",
          badgeClass: "vr",
          theme: "theme-vr",
          title: isHe ? "זירת VR" : "VR Arena",
          tagline: isHe ? "נכנסים לתוך המשחק, ביחד." : "Step inside the game, together.",
          copy: isHe
            ? "זירת ה-VR ל-6 שחקנים מביאה אתכם ואת החברים לעולמות וירטואליים סוחפים למשימות שיתופיות, קרבות ראש בראש והרפתקאות צוות. [טקסט סופי יסופק]"
            : "Our 6-player VR arena brings you and your friends into immersive virtual worlds for cooperative missions, head-to-head battles and team adventures. It's as social as bowling and as cinematic as a blockbuster.",
          stats: isHe ? ["15 דקות למשחק", "עד 6 שחקנים", "גיל 8 עד 99"] : ["15-minute games", "Up to 6 players at a time", "Minimum age: 8 · Maximum age: 99"],
          photoTag: "[PLACEHOLDER: vr-portal.jpg]",
          photoSub: isHe ? "זוהר כחול ממוסגר בתוך העיצוב החם של הלודג׳" : "Neon-blue accent framed inside the warm timber lodge",
          accent: "vr",
          icon: "vr",
          ctas: `<button class="btn btn-amber js-book-btn" type="button">${isHe ? "הזמינו סשן" : "Book a session"}</button><a class="btn btn-ghost" href="#parties">${isHe ? "הוסיפו VR למסיבה" : "Add VR to a party"}</a>`,
        })}
        <div class="container subpage-body">
          ${heScaffoldNotice()}
          <div class="info-grid">
            <article class="info-card framed-vr">
              <span class="brush-label vr">${isHe ? "משחק בודד" : "Single Mission"}</span>
              <h3>${isHe ? "משחק 15 דקות" : "One 15-minute game"}</h3>
              <p>${isHe ? "משימות שיתופיות, קרבות ראש בראש והרפתקאות צוות. עד 6 שחקנים בכל פעם." : "Cooperative missions, head-to-head battles and team adventures. Up to 6 players at a time."}</p>
              <span class="price-tag">₪45 ${isHe ? "לאדם" : "per person"}</span>
            </article>
            <article class="info-card framed-vr">
              <span class="brush-label vr">${isHe ? "חבילת 3 משחקים" : "3-Game Bundle"}</span>
              <h3>${isHe ? "3 משחקי VR" : "VR Arena, 3 games"}</h3>
              <p>${isHe ? "גיל מינימום: 8. גיל מקסימום: 99." : "Play three shared virtual-reality missions. Minimum age: 8. Maximum age: 99."}</p>
              <span class="price-tag">₪110 ${isHe ? "לאדם" : "per person"}</span>
            </article>
          </div>
        </div>
      </div>`;
  }

  function pageLaserTag() {
    const isHe = lang === "he";
    return `
      <div class="subpage-wrap">
        ${subHero({
          badge: isHe ? "לייזר טאג · 2 מפלסים" : "Laser Tag · 2 Levels",
          badgeClass: "laser",
          theme: "theme-laser",
          title: isHe ? "לייזר טאג" : "Laser Tag",
          tagline: isHe ? "עולים על אפוד. מתחברים לצוות. מדליקים את הזירה." : "Suit up. Team up. Light it up.",
          copy: isHe
            ? "זירת הלייזר טאג שלנו כוללת אפודים מקצועיים, פייזרים וניקוד אלקטרוני. הפעילות הכי אהובה לימי הולדת בגילאי 8–14, לנוער, לימי גיבוש לחברות וליחידות צה״ל."
            : "Our themed laser tag arena has professional vests, phasers and electronic scoring. It's the best birthday activity there is for ages 8 to 14, a favorite with teens and young adults, and a team-builder for offices and IDF units. No more driving an hour to play.",
          stats: isHe ? ["30 דקות למשחק", "עד 24 שחקנים", "גיל 6–99 · גובה 120+ ס״מ"] : ["30-minute games", "Up to 24 players", "Ages 6–99 · Min height 120 cm"],
          photoTag: "[PLACEHOLDER: lasertag-arena.jpg]",
          photoSub: isHe ? "זוהר סגול ממוסגר בתוך העיצוב החם של הלודג׳" : "Neon-purple accent framed inside the warm lodge",
          accent: "laser",
          icon: "laser",
          ctas: `<button class="btn btn-amber js-book-btn" type="button">${isHe ? "הזמינו משחק" : "Book a game"}</button><a class="btn btn-ghost" href="#parties">${isHe ? "הוסיפו לייזר טאג למסיבה" : "Add laser tag to a party"}</a><a class="btn btn-ghost" href="#contact">${isHe ? "טורנירים וליגות" : "Ask about tournaments and leagues"}</a>`,
        })}
        <div class="container subpage-body">
          ${heScaffoldNotice()}
          <div class="info-grid">
            <article class="info-card framed-laser">
              <span class="brush-label laser">${isHe ? "הזירה" : "The Arena"}</span>
              <h3>${isHe ? "שני מפלסים, מחסות אמיתיים" : "Two levels, real cover, many ways to play."}</h3>
              <p>${isHe ? "מעל 17 מצבי משחק כולל סולו, קבוצות, כיבוש הדגל, זומבים, ערפדים, מפקדים ועוד!" : "Over 17 game modes including solo elimination, teams, capture the flag, zombies, vampires, commanders, and many more!"}</p>
            </article>
            <article class="info-card framed-laser">
              <span class="brush-label laser">${isHe ? "מחירים" : "Pricing"}</span>
              <h3>${isHe ? "משחקים של 30 דקות" : "30-minute games"}</h3>
              <p>${isHe ? "לעד 24 שחקנים. גיל מינימום: 6. גובה מינימום: 120 ס״מ." : "For up to 24 players. Minimum age: 6. Maximum age: 99. Minimum height: 120 cm."}</p>
              <div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:8px;">
                <span class="price-tag">1 game: ₪45</span>
                <span class="price-tag">3 games: ₪110</span>
              </div>
            </article>
          </div>
        </div>
      </div>`;
  }

  function pageParties() {
    const isHe = lang === "he";
    return `
      <div class="subpage-wrap">
        ${subHero({
          badge: isHe ? "מסיבות ואירועים" : "Parties & Mitzvahs",
          badgeClass: "amber",
          title: isHe ? "מסיבות (ימי הולדת ובר/בת מצווה)" : "Parties (birthdays and bar/bat mitzvahs)",
          tagline: isHe ? "המסיבה שידברו עליה כל השנה." : "The party they'll talk about all year.",
          copy: isHe
            ? "אנחנו דואגים לבאולינג, למשחקים, לאוכל, לשתייה ולקישוטים באזור הפרטי שלכם. אתם מביאים את העוגה וחוגגים."
            : "We handle the bowling, the games, the food, the drinks and the decorations, in your own reserved party area. You bring the birthday cake, show up, and celebrate.",
          photoTag: "[PLACEHOLDER: party-room.jpg]",
          photoSub: isHe ? "מסיבה בעיצומה באזור פרטי" : "Reserved party table in full swing",
          accent: "amber",
          icon: "lodge",
        })}
        <div class="container subpage-body">
          ${heScaffoldNotice()}
          <div class="info-grid">
            <article class="info-card highlight-amber">
              <span class="brush-label amber">${isHe ? "שעתיים · עד 20 ילדים" : "2 Hours · Up to 20 children"}</span>
              <h3>${isHe ? "מסיבת יום הולדת" : "Birthday Party"}</h3>
              <p>${isHe ? "כולל שעת באולינג, משחק VR לכל ילד, נקניקייה וצ׳יפס, שתייה וקישוטים. תוספת לייזר טאג לקבוצה: +₪700." : "2 hours, up to 20 children. Includes 1 hour of bowling, one VR game per child, a hot dog and fries for each child, drinks and decorations. ₪2,000 opening price. Add a laser tag game for the group: + ₪700."}</p>
              <span class="price-tag">₪2,000 ${isHe ? "מחיר פתיחה" : "opening price"}</span>
            </article>
            <article class="info-card highlight-pine">
              <span class="brush-label">${isHe ? "5 שעות · עד 50 ילדים" : "5 Hours · Up to 50 children"}</span>
              <h3>${isHe ? "מסיבת בר/בת מצווה" : "Bar Mitzvah Party"}</h3>
              <p>${isHe ? "כולל שעתיים באולינג, משחק VR לכל ילד, המבורגר וצ׳יפס, שתייה וקישוטים. תוספת לייזר טאג לקבוצה: +₪1,750." : "5 hours, up to 50 children. Includes 2 hours of bowling, one VR game per child, a hamburger and fries for each child, drinks and decorations. ₪6,000 opening price. Add a laser tag game for the group: +₪1,750."}</p>
              <span class="price-tag">₪6,000 ${isHe ? "מחיר פתיחה" : "opening price"}</span>
            </article>
          </div>
          <p style="margin-top:20px;color:var(--ink-soft);">
            ${isHe ? "ניתן להוסיף ילדים נוספים, עוד אוכל, עוד זמן ועוד VR או לייזר טאג. הצטרפו למועדון ימי ההולדת לברכה והטבה בחודש יום ההולדת." : "Extra children, more food, extra time and more VR or laser tag can all be added. Join the Birthday Club for a birthday-month greeting, an offer, and early access to the busiest party dates."}
          </p>

          <div class="info-card" style="margin-top:28px;">
            <span class="brush-label walnut">${isHe ? "בדקו תאריך" : "Check a Date"}</span>
            <h3>${isHe ? "טופס פנייה למסיבה" : "Party Inquiry Form"}</h3>
            <form class="lodge-form cols-2 js-preview-form" data-subject="GO.Land Party Date Check">
              <div class="field-group">
                <label for="p-name">${isHe ? "שם" : "Name"}</label>
                <input id="p-name" name="name" type="text" required />
              </div>
              <div class="field-group">
                <label for="p-phone">${isHe ? "טלפון" : "Phone"}</label>
                <input id="p-phone" name="phone" type="tel" required dir="ltr" />
              </div>
              <div class="field-group">
                <label for="p-type">${isHe ? "סוג המסיבה" : "Type of party"}</label>
                <select id="p-type" name="party_type">
                  <option value="Birthday Party">${isHe ? "יום הולדת" : "Birthday Party"}</option>
                  <option value="Bar/Bat Mitzvah">${isHe ? "בר/בת מצווה" : "Bar / Bat Mitzvah"}</option>
                  <option value="Custom Celebration">${isHe ? "חגיגה מותאמת" : "Custom Celebration"}</option>
                </select>
              </div>
              <div class="field-group">
                <label for="p-date">${isHe ? "תאריך מועדף" : "Date"}</label>
                <input id="p-date" name="date" type="date" />
              </div>
              <div class="field-group span-full">
                <label for="p-kids">${isHe ? "מספר ילדים" : "Number of children"}</label>
                <input id="p-kids" name="children" type="number" min="1" placeholder="20" />
              </div>
              <div class="span-full">
                <button class="btn btn-amber" type="submit">${isHe ? "בדקו תאריך" : "Check a Date"}</button>
              </div>
              <p class="form-preview-note span-full">${brandify(CFG.copy[lang].previewNotice)}</p>
              <div class="form-feedback span-full" role="status" aria-live="polite"></div>
            </form>
          </div>
        </div>
      </div>`;
  }

  function pageGroups() {
    const isHe = lang === "he";
    return `
      <div class="subpage-wrap">
        ${subHero({
          badge: isHe ? "קבוצות, חברות וספונסרים" : "Groups, Corporate & Sponsors",
          title: isHe ? "קבוצות ואירועים" : "Groups & Events",
          tagline: isHe ? "תגרמו לאנשים שלכם לדבר על זה." : "Get your people talking.",
          copy: isHe
            ? "באולינג ולייזר טאג הם שוברי הקרח הכי טובים שיש: כולם יכולים לשחק וכולם יוצאים עם חיוך."
            : "Bowling and laser tag are the easiest team-builders there are: everyone can play, and everyone ends up laughing.",
          photoTag: "[PLACEHOLDER: corporate-event.jpg]",
          photoSub: isHe ? "צוותי עבודה מהגולן משחקים ביחד" : "Coworkers & Golan groups laughing together",
          accent: "pine",
          icon: "lodge",
          ctas: `<a class="btn btn-amber" href="#contact">${isHe ? "דברו איתנו" : "Plan an Event"}</a>`,
        })}
        <div class="container subpage-body">
          ${heScaffoldNotice()}
          <div class="info-grid">
            <article class="info-card highlight-amber">
              <span class="brush-label amber">${isHe ? "שעתיים · עד 10 מבוגרים" : "2 Hours · Up to 10 adults"}</span>
              <h3>${isHe ? "אירוע חברה" : "Corporate Event"}</h3>
              <p>${isHe ? "שעת באולינג, משחק לייזר טאג לכל משתתף, המבורגר ושתי שתייה גדולה לכל אחד. תוספת VR לקבוצה: +₪375." : "Corporate Event (2 hours, up to 10 adults): 1 hour of bowling, a laser tag game per person, a hamburger and two large sodas each. ₪1,300 opening price. Add a VR game for the group: +₪375. Larger groups can combine packages, book a custom event, or book the whole venue."}</p>
              <span class="price-tag">₪1,300 ${isHe ? "מחיר פתיחה" : "opening price"}</span>
            </article>
            <article class="info-card">
              <span class="brush-label">${isHe ? "קהילה וחינוך" : "Schools & Youth"}</span>
              <h3>${isHe ? "בתי ספר, תנועות נוער וארגונים" : "Schools, youth movements & organizations"}</h3>
              <p>${isHe ? "ספרו לנו על הקבוצה שלכם ונבנה את אחר הצהריים סביבכם." : "We also host schools, youth movements, end-of-year events and organizations of every kind. Tell us about your group and we'll build the afternoon around it."}</p>
            </article>
            <article class="info-card highlight-pine" style="grid-column:1 / -1;">
              <span class="brush-label walnut">${isHe ? "עסקים מקומיים" : "Local Businesses"}</span>
              <h3>${isHe ? "חסויות ופרסום ב-GO.Land" : "Sponsor a night or advertise with us"}</h3>
              <p>${isHe ? "תנו חסות לערב Wine & Bowl או Beer & Bowl, טורניר חודשי, או פרסמו על מסכי הניקוד, התפריטים והלובי." : "For local businesses: sponsor a Wine & Bowl or Beer & Bowl night or a monthly tournament, or advertise on our scoring screens, menu boards and lobby signs. Contact us for options."}</p>
              <a class="btn btn-pine" style="margin-top:14px;" href="#contact">${isHe ? "צרו קשר לאפשרויות" : "Contact us for options"}</a>
            </article>
          </div>
        </div>
      </div>`;
  }

  function pageFoodBar() {
    const isHe = lang === "he";
    const renderRows = (rows) =>
      rows.map((r) => `<tr><td>${esc(isHe ? r.itemHe : r.itemEn)}</td><td class="price-cell">${esc(r.price)}</td></tr>`).join("");

    return `
      <div class="subpage-wrap">
        ${subHero({
          badge: isHe ? "מטבח גלאט כשר ובר" : "Glatt Kosher · Moatza Datit Golan",
          badgeClass: "amber",
          title: isHe ? "אוכל ובר" : "Food & Bar",
          tagline: isHe ? "אוכל כשר שנעשה לחלוק." : "Kosher food made for sharing.",
          copy: isHe
            ? "המטבח הבשרי הגלאט כשר שלנו (בהשגחת המועצה הדתית גולן) מגיש את האוכל שאתם באמת רוצים בערב בחוץ — בישיבה או ישירות למסלול."
            : "Our Glatt kosher meat kitchen (certified by Moatza Datit Golan) serves the food you actually want on a night out, in our dining area or delivered right to your lane. Adults can enjoy beer and wine at the bar.",
          photoTag: "[PLACEHOLDER: kosher-kitchen.jpg]",
          photoSub: isHe ? "שולחן עץ עם המבורגרים, שניצלונים וצ׳יפס" : "Warm wooden table of kosher burgers, fries & drinks",
          accent: "pine",
          icon: "food",
        })}
        <div class="container subpage-body">
          ${heScaffoldNotice()}
          <h2 style="font-family:var(--font-display);margin:0 0 12px;">${isHe ? "מנות עיקריות" : "Main items"}</h2>
          <div class="lodge-table-wrap" style="margin-bottom:28px;">
            <table class="lodge-table">
              <thead><tr><th>${isHe ? "מנה" : "Main items"}</th><th>${isHe ? "מחיר" : "Price"}</th></tr></thead>
              <tbody>${renderRows(CFG.menu.mains)}</tbody>
            </table>
          </div>
          <h2 style="font-family:var(--font-display);margin:0 0 12px;">${isHe ? "תוספות, נשנושים ושתייה" : "Sides, snacks and drinks"}</h2>
          <div class="lodge-table-wrap">
            <table class="lodge-table">
              <thead><tr><th>${isHe ? "פריט" : "Sides, snacks and drinks"}</th><th>${isHe ? "מחיר" : "Price"}</th></tr></thead>
              <tbody>${renderRows(CFG.menu.sides)}</tbody>
            </table>
          </div>
          <p style="margin-top:16px;font-weight:700;color:var(--pine);">${isHe ? "המטבח גלאט כשר (מועצה דתית גולן)." : "The kitchen is Glatt kosher."}</p>
        </div>
      </div>`;
  }

  function pagePrices() {
    const isHe = lang === "he";
    return `
      <div class="subpage-wrap">
        ${subHero({
          badge: isHe ? "מחירים ושעות פעילות" : "Prices & Hours",
          title: isHe ? "מחירים ושעות" : "Prices & Hours",
          tagline: isHe ? "בלי הפתעות בכניסה." : "No surprises at the door.",
          copy: isHe ? CFG.hours.closedNoteHe : CFG.hours.closedNoteEn,
          photoTag: "[PLACEHOLDER: golan-evening-lodge.jpg]",
          photoSub: isHe ? "הגולן בשעת בין ערביים" : "Golden hour outside GO.Land, Katzrin",
          accent: "amber",
          icon: "lodge",
        })}
        <div class="container subpage-body">
          ${heScaffoldNotice()}
          <h2 style="font-family:var(--font-display);margin:0 0 12px;">${isHe ? "מחירון פעילויות" : "Activities & Prices"}</h2>
          <div class="lodge-table-wrap">
            <table class="lodge-table">
              <thead><tr><th>${isHe ? "פעילות" : "Activity"}</th><th>${isHe ? "מחיר" : "Price"}</th></tr></thead>
              <tbody>
                ${CFG.pricing.fullTable
                  .map(
                    (r) => `<tr><td>${esc(isHe ? r.activityHe : r.activityEn)}</td><td class="price-cell">${esc(isHe ? r.priceHe : r.priceEn)}</td></tr>`
                  )
                  .join("")}
              </tbody>
            </table>
          </div>
          <p style="margin:14px 0 32px;color:var(--ink-soft);">
            <strong>${isHe ? esc(CFG.hours.peakHe) : esc(CFG.hours.peakEn)}</strong><br/>
            ${isHe ? esc(CFG.hours.offPeakHe) : esc(CFG.hours.offPeakEn)}
          </p>

          <h2 style="font-family:var(--font-display);margin:0 0 12px;">${isHe ? "שעות פתיחה" : "Opening Hours"}</h2>
          <div class="lodge-table-wrap">
            <table class="lodge-table">
              <thead><tr><th>${isHe ? "יום" : "Day"}</th><th>${isHe ? "שעות" : "Hours"}</th></tr></thead>
              <tbody>
                ${CFG.hours.rows
                  .map((r) => `<tr><td>${esc(isHe ? r.dayHe : r.dayEn)}</td><td>${esc(isHe ? r.hoursHe : r.hoursEn)}</td></tr>`)
                  .join("")}
              </tbody>
            </table>
          </div>
          <p style="margin-top:14px;font-weight:700;color:var(--walnut);">${esc(isHe ? CFG.hours.closedNoteHe : CFG.hours.closedNoteEn)}</p>
        </div>
      </div>`;
  }

  function pageSoldiers() {
    const isHe = lang === "he";
    return `
      <div class="subpage-wrap">
        ${subHero({
          badge: isHe ? "חיילים וצה״ל" : "Soldiers & IDF",
          badgeClass: "amber",
          title: isHe ? "חיילים וצה״ל" : "Soldiers & IDF",
          tagline: isHe ? "הערב החופשי שלכם, מסודר." : "Your evening off, sorted.",
          copy: isHe
            ? "משרתים בגולן? בואו לבאולינג, לייזר טאג או VR ותחטפו המבורגר עם החברים. 30% הנחה בהצגת תעודת חוגר בתוקף."
            : "Serving in the Golan? Come bowl, play laser tag or VR, and grab a burger with your friends. Soldiers get 30% off with valid IDF ID.",
          stats: isHe ? ["30% הנחה עם חוגר", "גיבושים 20–50 חיילים"] : ["30% off with valid IDF ID", "Unit outings: 20 to 50 soldiers"],
          photoTag: "[PLACEHOLDER: soldiers-offduty.jpg]",
          photoSub: isHe ? "חיילים בחופשה נהנים בלודג׳" : "Groups of young soldiers off duty together",
          accent: "pine",
          icon: "lodge",
          ctas: `<a class="btn btn-amber" href="#contact">${isHe ? "תאמו ערב יחידה" : "Plan a Unit Outing"}</a>`,
        })}
        <div class="container subpage-body">
          ${heScaffoldNotice()}
          <div class="info-card highlight-pine">
            <span class="brush-label">${isHe ? "ימי יחידה וגיבושים" : "Unit Outings & Gibushim"}</span>
            <h3>${isHe ? "20 עד 50 חיילים" : "Bring 20 to 50 soldiers"}</h3>
            <p>${isHe ? "לייזר טאג, באולינג, VR ואוכל כשר תחת קורת גג אחת." : "Unit outings and gibushim: bring 20 to 50 soldiers for laser tag, bowling, VR and food."}</p>
          </div>
        </div>
      </div>`;
  }

  function pageCamps() {
    const isHe = lang === "he";
    return `
      <div class="subpage-wrap">
        ${subHero({
          badge: isHe ? "קייטנות" : "Camps",
          badgeClass: "amber",
          title: isHe ? "קייטנות" : "Camps",
          tagline: isHe ? "הבקרים של החופשות, מסודרים." : "Holiday mornings, handled.",
          copy: isHe
            ? "קייטנות באולינג וגיימינג, א׳–ה׳ 9:00–12:00, בקיץ (7 שבועות), חנוכה והשבוע שלפני פסח."
            : "Bowling and gaming camps, Sunday to Thursday, 9:00 AM to 12:00 PM, during summer vacation (7 weeks), Chanukah and the week before Pesach. Kids get bowling instruction, VR arena time and snacks, in groups by grade: 3–4, 5–6, 7–8 and 9–10 (minimum 5 children per group). ₪400 per child per week.",
          stats: isHe ? ["א׳–ה׳ 9:00–12:00", "כיתות ג׳–י׳", "₪400 לשבוע"] : ["Sun–Thu, 9:00 AM–12:00 PM", "Grades 3–4, 5–6, 7–8, 9–10", "₪400 / child / week"],
          photoTag: "[PLACEHOLDER: kids-camp.jpg]",
          photoSub: isHe ? "ילדים לומדים באולינג בקבוצות גיל" : "Kids learning bowling in grade groups",
          accent: "amber",
          icon: "bowling",
          ctas: `<a class="btn btn-amber" href="#contact">${isHe ? "הרשמה ופרטים" : "Ask About Camp Dates"}</a>`,
        })}
        <div class="container subpage-body">${heScaffoldNotice()}</div>
      </div>`;
  }

  function pageAbout() {
    const isHe = lang === "he";
    return `
      <div class="subpage-wrap">
        ${subHero({
          badge: isHe ? "הסיפור שלנו" : "About Us",
          title: isHe ? "עלינו" : "About Us",
          tagline: isHe ? "נבנה על ידי שכנים, בשביל שכנים." : "Built by neighbors, for neighbors.",
          copy: isHe
            ? "GO.Land הוקם על ידי אלן וחנה פרזין, תושבי הגולן הוותיקים. כל החלטה מתחילה בשאלה אחת: האם היינו מביאים לכאן את הילדים שלנו?"
            : "GO.Land was founded by Alan and Chana Frazin, longtime Golan residents who wanted somewhere close to home where their own family, and yours, could get together. Every choice we make starts with one question: would we bring our own kids here?",
          photoTag: "[PLACEHOLDER: founders-golan.jpg]",
          photoSub: isHe ? "אלן וחנה פרזין — נוף הגולן" : "Alan & Chana Frazin, Golan Heights",
          accent: "amber",
          icon: "lodge",
        })}
        <div class="container subpage-body">
          ${heScaffoldNotice()}
          <div class="info-card highlight-pine">
            <span class="brush-label">${isHe ? "קהילה וערכים" : "For the Residents"}</span>
            <h3>${isHe ? "בונים לתושבי הגולן" : "Building for the residents, not for transient tourism."}</h3>
            <p>${isHe ? "מעסיקים מקומיים, קונים מקומי, שומרים על מטבח גלאט כשר ושבת, ותורמים 10% מתזרים המזומנים החיובי לצדקה." : "We hire locally, buy locally, keep a Glatt kosher kitchen and Shabbat-observant hours, and give 10% of our positive cash flow to charity. We are building for the residents, not for transient tourism."}</p>
          </div>
        </div>
      </div>`;
  }

  function pageContact() {
    const isHe = lang === "he";
    const s = CFG.settings;
    return `
      <div class="subpage-wrap">
        ${subHero({
          badge: isHe ? "צור קשר" : "Contact",
          badgeClass: "amber",
          title: isHe ? "צור קשר" : "Contact",
          tagline: isHe ? "נשמח לשמוע מכם." : "Come over, bring everyone.",
          copy: `${s.address}`,
          photoTag: "[PLACEHOLDER: delek-mall-katzrin.jpg]",
          photoSub: isHe ? "מתחם דלק, קצרין" : "Delek Mall, Katzrin, Golan Heights",
          accent: "amber",
          icon: "lodge",
          ctas: `
            <a class="btn btn-amber" href="tel:${s.phoneHref}">${esc(s.phoneDisplay)}</a>
            <a class="btn btn-wa" href="https://wa.me/${s.whatsappNumber}" target="_blank" rel="noopener noreferrer">WhatsApp</a>`,
        })}
        <div class="container subpage-body">
          ${heScaffoldNotice()}
          <div class="info-grid">
            <div class="info-card">
              <span class="brush-label">${isHe ? "דרכי הגעה וקשר" : "Reach Us Directly"}</span>
              <h3>${brandify(s.address)}</h3>
              <p><strong>${isHe ? "טלפון/וואטסאפ:" : "Phone/WhatsApp:"}</strong> <a href="tel:${s.phoneHref}" dir="ltr">${esc(s.phoneDisplay)}</a></p>
              <p style="margin-top:6px;"><strong>${isHe ? "אימייל:" : "Email:"}</strong> <a href="mailto:${s.formEmail}" dir="ltr">${esc(s.formEmail)}</a></p>
              <p style="margin-top:6px;"><strong>Facebook, Instagram, TikTok:</strong> ${BRAND_HTML}</p>
              <div style="display:flex;flex-wrap:wrap;gap:10px;margin-top:16px;">
                <a class="btn btn-pine" href="${s.wazeUrl}" target="_blank" rel="noopener noreferrer">${isHe ? "פתח ב-Waze" : "Open in Waze"}</a>
                <a class="btn btn-outline-dark" href="${s.googleMapsUrl}" target="_blank" rel="noopener noreferrer">${isHe ? "פתח במפות Google" : "Open in Google Maps"}</a>
              </div>
            </div>

            <div class="map-box">
              <span class="brush-label walnut">[PLACEHOLDER: MAP EMBED]</span>
              <strong>${brandify(s.address)}</strong>
              <p style="margin:0;color:var(--ink-soft);font-size:0.9rem;">${isHe ? "כאן יוטמע Google Maps / מפת מתחם דלק קצרין" : "Drop your Google Maps iframe embed here for Delek Mall, Katzrin."}</p>
            </div>
          </div>

          <div class="info-card" style="margin-top:24px;">
            <span class="brush-label amber">${isHe ? "שלחו לנו הודעה" : "Send a Message"}</span>
            <h3>${isHe ? "טופס יצירת קשר" : "Contact Form"}</h3>
            <form class="lodge-form cols-2 js-preview-form" data-subject="GO.Land Website Contact Form">
              <div class="field-group">
                <label for="c-name">${isHe ? "שם" : "Name"}</label>
                <input id="c-name" name="name" type="text" required />
              </div>
              <div class="field-group">
                <label for="c-phone">${isHe ? "טלפון" : "Phone"}</label>
                <input id="c-phone" name="phone" type="tel" required dir="ltr" />
              </div>
              <div class="field-group">
                <label for="c-email">${isHe ? "אימייל" : "Email"}</label>
                <input id="c-email" name="email" type="email" required dir="ltr" />
              </div>
              <div class="field-group">
                <label for="c-date">${isHe ? "תאריך מועדף" : "Preferred date"}</label>
                <input id="c-date" name="preferred_date" type="date" />
              </div>
              <div class="field-group span-full">
                <label for="c-plan">${isHe ? "מה אתם מתכננים?" : "What you're planning"}</label>
                <textarea id="c-plan" name="message" rows="3" required></textarea>
              </div>
              <div class="span-full">
                <button class="btn btn-amber" type="submit">${isHe ? "שלחו פנייה" : "Send Message"}</button>
              </div>
              <p class="form-preview-note span-full">${brandify(CFG.copy[lang].previewNotice)}</p>
              <div class="form-feedback span-full" role="status" aria-live="polite"></div>
            </form>
          </div>
        </div>
      </div>`;
  }

  function pageAccessibility() {
    const isHe = lang === "he";
    return `
      <div class="subpage-wrap">
        ${subHero({
          badge: isHe ? "נגישות" : "Accessibility",
          title: isHe ? "הצהרת נגישות" : "Accessibility Statement",
          tagline: isHe ? "מקום שפתוח לכולם." : "A place open to everyone.",
          copy: isHe
            ? "דף הצהרת הנגישות של GO.Land."
            : "GO.Land is committed to welcoming every member of our Golan community.",
          photoTag: "[PLACEHOLDER: accessible-entrance.jpg]",
          photoSub: isHe ? "כניסה נגישה ללודג׳" : "Accessible lodge entrance",
          accent: "pine",
          icon: "lodge",
        })}
        <div class="container subpage-body">
          ${heScaffoldNotice()}
          <div class="info-card">
            <h3>${isHe ? "פרטי רכז/ת נגישות" : "Accessibility Coordinator Contact"}</h3>
            <p style="font-family:var(--font-mono);font-size:1rem;color:var(--walnut);margin-top:8px;">
              ${esc(CFG.settings.accessibilityCoordinator)}
            </p>
            <p style="margin-top:14px;color:var(--ink-soft);">
              ${isHe ? "[נוסח הצהרת נגישות מלא יסופק על ידי GO.Land ויוצג כאן]" : "[Full accessibility statement copy will be supplied by GO.Land and placed here.]"}
            </p>
          </div>
        </div>
      </div>`;
  }

  const ROUTES = {
    home: pageHome,
    bowling: pageBowling,
    vr: pageVR,
    "laser-tag": pageLaserTag,
    parties: pageParties,
    groups: pageGroups,
    "food-bar": pageFoodBar,
    prices: pagePrices,
    contact: pageContact,
    about: pageAbout,
    soldiers: pageSoldiers,
    camps: pageCamps,
    accessibility: pageAccessibility,
  };

  // ── Header, Overlay & Footer Renderers ───────────────────────────────

  function renderChrome() {
    const isHe = lang === "he";
    const t = CFG.copy[lang];
    document.documentElement.lang = lang;
    document.documentElement.dir = isHe ? "rtl" : "ltr";

    const desktopNav = document.getElementById("desktop-nav");
    desktopNav.innerHTML = CFG.nav.main
      .filter((n) => n.id !== "home")
      .slice(0, 7)
      .map((n) => `<a href="#${n.id}" class="${currentRoute === n.id ? "is-active" : ""}">${esc(isHe ? n.he : n.en)}</a>`)
      .join("");

    document.getElementById("overlay-primary-nav").innerHTML = CFG.nav.main
      .map(
        (n, i) => `<a href="#${n.id}" style="transition-delay:${i * 35}ms" class="${currentRoute === n.id ? "is-active" : ""}">${esc(isHe ? n.he : n.en)}</a>`
      )
      .join("");

    document.getElementById("overlay-secondary-nav").innerHTML = CFG.nav.secondary
      .map((n) => `<a href="#${n.id}">${esc(isHe ? n.he : n.en)}</a>`)
      .join("");

    document.getElementById("overlay-tagline").textContent = t.tagline;
    document.getElementById("nav-book-cta").textContent = t.bookNow;
    document.getElementById("overlay-book-btn").textContent = t.bookParty;
    document.getElementById("overlay-wa-btn").textContent = `WhatsApp ${CFG.settings.phoneDisplay}`;
    document.getElementById("wa-fab-text").textContent = isHe ? "וואטסאפ" : "WhatsApp";

    document.querySelectorAll(".lang-opt").forEach((el) => {
      el.classList.toggle("is-active", el.dataset.lang === lang);
    });

    // Footer with secondary menu AND persistent Newsletter & Birthday Club form!
    document.getElementById("site-footer").innerHTML = `
      <div class="container">
        <div class="footer-grid">
          <div class="footer-brand">
            <a class="brand-mark" href="#home"><span class="brand-word">GO.Land</span></a>
            <p class="script-accent" style="font-size:1.75rem;color:var(--amber-soft);margin-top:6px;">${esc(t.tagline)}</p>
            <p>${brandify(CFG.settings.address)}<br/><a href="tel:${CFG.settings.phoneHref}" dir="ltr">${esc(CFG.settings.phoneDisplay)}</a> · <a href="mailto:${CFG.settings.formEmail}" dir="ltr">${esc(CFG.settings.formEmail)}</a></p>
            <p style="font-size:0.86rem;margin-top:8px;">Facebook · Instagram · TikTok: ${BRAND_HTML}</p>
          </div>
          <div class="footer-links">
            <h3>${isHe ? "פעילויות" : "Explore"}</h3>
            <ul>${CFG.nav.main.slice(0, 6).map((n) => `<li><a href="#${n.id}">${esc(isHe ? n.he : n.en)}</a></li>`).join("")}</ul>
          </div>
          <div class="footer-links">
            <h3>${isHe ? "עוד ב-GO.Land" : "More"}</h3>
            <ul>
              ${CFG.nav.main.slice(6).map((n) => `<li><a href="#${n.id}">${esc(isHe ? n.he : n.en)}</a></li>`).join("")}
              ${CFG.nav.secondary.map((n) => `<li><a href="#${n.id}">${esc(isHe ? n.he : n.en)}</a></li>`).join("")}
            </ul>
          </div>
          <div>
            <h3 style="margin:0 0 8px;font-family:var(--font-display);font-size:0.95rem;color:var(--amber-soft);">${esc(t.newsletter.title)}</h3>
            <p style="margin:0 0 12px;font-size:0.88rem;color:rgba(244,239,229,0.78);">${esc(t.newsletter.subtitle)}</p>
            ${buildNewsletterForm("footer-nl")}
          </div>
        </div>
        <div class="footer-bottom">
          <span>© 2026 ${BRAND_HTML}. ${esc(t.footerNote)}</span>
          <a href="#accessibility">${isHe ? "הצהרת נגישות" : "Accessibility"}</a>
        </div>
      </div>`;
  }

  // ── Header Light/Dark State & Calculator Receipt Scroll Engine ───────

  function updateHeaderTone() {
    const header = document.getElementById("site-header");
    if (currentRoute !== "home") {
      header.classList.add("is-light");
      return;
    }
    const sheet = document.getElementById("lodge-sheet");
    if (!sheet) {
      header.classList.remove("is-light");
      return;
    }
    header.classList.toggle("is-light", sheet.getBoundingClientRect().top <= 56);
  }

  function updateCalculators() {
    const track = document.getElementById("home-calc-track");
    if (!track) return;
    const cols = track.querySelectorAll(".calc-col");
    const isDesktop = window.innerWidth >= 960;
    const rect = track.getBoundingClientRect();
    const vh = window.innerHeight;
    const trackPrintDist = Math.max(1, track.offsetHeight - vh);

    cols.forEach((col, i) => {
      let print;
      if (isDesktop) {
        const base = Math.max(0, Math.min(1, -rect.top / trackPrintDist));
        const offsets = [0, 0.08, 0.16];
        print = Math.max(0, Math.min(1, (base - offsets[i]) / 0.8));
      } else {
        const cRect = col.getBoundingClientRect();
        print = Math.max(0, Math.min(1, (vh * 0.9 - cRect.top) / (vh * 0.45)));
      }
      const receipt = col.querySelector(".calc-receipt");
      receipt.style.clipPath = `inset(0 0 ${((1 - print) * 100).toFixed(1)}% 0)`;
      receipt.style.transform = `translateY(${((1 - print) * -8).toFixed(1)}px)`;

      // Live LCD count-up
      const lines = col.querySelectorAll(".receipt-line");
      let shown = 0;
      lines.forEach((ln, li) => {
        const threshold = (li + 1) / (lines.length + 1);
        if (print >= threshold) shown += Number(ln.dataset.amt || 0);
      });
      const hideSum = col.dataset.hideSum === "1";
      const lcd = col.querySelector(".calc-lcd-val");
      lcd.textContent = hideSum && print > 0.9 ? "READY" : `₪${shown.toLocaleString()}`;
    });
  }

  function bindHomeEngines() {
    const track = document.getElementById("hero-track");
    const canvas = document.getElementById("walk-canvas");
    if (track && canvas) {
      const cue = document.getElementById("scroll-cue");
      const payoff = document.getElementById("hero-payoff");
      const caption = document.getElementById("walk-caption");
      const wcStep = document.getElementById("wc-step");
      const wcTitle = document.getElementById("wc-title");
      const wcSub = document.getElementById("wc-sub");
      const dots = document.querySelectorAll(".walk-rail-dot");

      window.GOLandWalkEngine.mount({
        canvas,
        heroTrack: track,
        lang,
        onProgress(p, stops) {
          // Cue fades out over first 6% of walk (exact walk-in-skill rule!)
          const cueOp = Math.max(0, 1 - p / 0.08);
          cue.style.opacity = cueOp.toFixed(2);
          cue.style.transform = `translateY(${((1 - cueOp) * 14).toFixed(1)}px)`;

          const stopIdx = Math.min(3, Math.floor(p * 3.99));
          dots.forEach((d, idx) => d.classList.toggle("is-active", idx === stopIdx));

          const st = stops[stopIdx];
          if (st && wcStep) {
            wcStep.textContent = st.step;
            wcTitle.textContent = st.title;
            wcSub.textContent = st.sub;
          }
          const capOp = p < 0.86 ? 1 : Math.max(0, 1 - (p - 0.86) / 0.1);
          caption.style.opacity = capOp.toFixed(2);

          // Arrival payoff rises cleanly at the end of the walk
          payoff.classList.toggle("is-visible", p >= 0.84);
        },
      });
    } else {
      window.GOLandWalkEngine.unmount();
    }

    if (!calcScrollBound) {
      calcScrollBound = true;
      window.addEventListener("scroll", () => {
        updateHeaderTone();
        updateCalculators();
      }, { passive: true });
      window.addEventListener("resize", updateCalculators);
    }
    updateHeaderTone();
    updateCalculators();

    // Reveal animations
    if (revealObserver) revealObserver.disconnect();
    revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) entry.target.classList.add("is-in");
        });
      },
      { threshold: 0.12 }
    );
    document.querySelectorAll(".reveal").forEach((el) => revealObserver.observe(el));
  }

  // ── Forms & Booking Modal ────────────────────────────────────────────

  function openBookingModal() {
    const url = CFG.settings.wixBookingsUrl;
    if (url) {
      window.open(url, "_blank", "noopener,noreferrer");
      return;
    }
    const isHe = lang === "he";
    const modal = document.getElementById("preview-modal");
    document.getElementById("modal-badge").textContent = isHe ? "הזמנת Wix Bookings (הדמיה)" : "Wix Bookings Placeholder";
    document.getElementById("modal-title").innerHTML = isHe ? `הזמינו ב-${BRAND_HTML}` : `Book at ${BRAND_HTML}`;
    document.getElementById("modal-body").textContent = isHe
      ? "כשתחברו את הקישור ל-Wix Bookings בקובץ data/site-config.js, כל כפתורי ההזמנה יפתחו אותו ישירות. בינתיים אפשר לשלוח פנייה במייל או בוואטסאפ."
      : "Once you paste your live Wix Bookings link into data/site-config.js (wixBookingsUrl), every Book button opens it directly. Until then, reach us via the inquiry form, email, or WhatsApp.";
    document.getElementById("modal-actions").innerHTML = `
      <a class="btn btn-amber" href="#parties" id="modal-go-parties">${isHe ? "בדקו תאריך למסיבה" : "Check a Party Date"}</a>
      <a class="btn btn-wa" href="https://wa.me/${CFG.settings.whatsappNumber}" target="_blank" rel="noopener noreferrer">WhatsApp</a>
      <a class="btn btn-outline-dark" href="mailto:${CFG.settings.formEmail}">${esc(CFG.settings.formEmail)}</a>`;
    modal.classList.add("is-open");
    modal.setAttribute("aria-hidden", "false");
    const gp = document.getElementById("modal-go-parties");
    if (gp) gp.addEventListener("click", closeBookingModal);
  }

  function closeBookingModal() {
    const modal = document.getElementById("preview-modal");
    modal.classList.remove("is-open");
    modal.setAttribute("aria-hidden", "true");
  }

  function bindInteractiveEvents() {
    document.body.addEventListener("change", (ev) => {
      if (ev.target.classList.contains("js-club-toggle")) {
        const target = document.getElementById(ev.target.dataset.target);
        if (target) target.style.display = ev.target.checked ? "flex" : "none";
      }
    });

    document.body.addEventListener("submit", (ev) => {
      const form = ev.target;
      if (!form.classList.contains("js-preview-form")) return;
      ev.preventDefault();
      const fd = new FormData(form);
      const lines = [];
      for (const [k, v] of fd.entries()) {
        if (v) lines.push(`${k}: ${v}`);
      }
      const subject = form.dataset.subject || "GO.Land Website Inquiry";
      const body = lines.join("\n");
      const mailto = `mailto:${CFG.settings.formEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
      const fb = form.querySelector(".form-feedback");
      if (fb) {
        const isHe = lang === "he";
        fb.innerHTML = isHe
          ? `<strong>תצוגה מקדימה (לא נשלח לשרת):</strong> הטיוטה מוכנה עבור <a href="${mailto}">alan@go-land.co.il</a> — לחצו לפתיחה באפליקציית המייל.`
          : `<strong>Preview only (no server connected):</strong> Your inquiry is ready to send via email. <a href="${mailto}">Open draft to alan@go-land.co.il</a>.`;
        fb.classList.add("is-visible");
      }
    });

    document.body.addEventListener("click", (ev) => {
      if (ev.target.closest(".js-book-btn")) {
        ev.preventDefault();
        openBookingModal();
      }
    });
  }

  // ── Overlay Menu & Routing ───────────────────────────────────────────

  function toggleMenu(open) {
    const btn = document.getElementById("burger-btn");
    const overlay = document.getElementById("nav-overlay");
    const header = document.getElementById("site-header");
    const next = typeof open === "boolean" ? open : btn.getAttribute("aria-expanded") !== "true";
    btn.setAttribute("aria-expanded", String(next));
    overlay.classList.toggle("is-open", next);
    overlay.setAttribute("aria-hidden", String(!next));
    header.classList.toggle("menu-open", next);
    document.body.style.overflow = next ? "hidden" : "";
  }

  function renderRoute(scrollTop = true) {
    const raw = (location.hash || "#home").replace(/^#\/?/, "").split("?")[0];
    currentRoute = ROUTES[raw] ? raw : "home";
    renderChrome();
    const app = document.getElementById("app");
    app.innerHTML = ROUTES[currentRoute]();
    if (scrollTop) window.scrollTo({ top: 0, behavior: "auto" });
    bindHomeEngines();
    toggleMenu(false);
  }

  function init() {
    if ("scrollRestoration" in history) history.scrollRestoration = "manual";

    document.getElementById("burger-btn").addEventListener("click", () => toggleMenu());
    document.getElementById("nav-overlay").addEventListener("click", (ev) => {
      if (ev.target.closest("a")) toggleMenu(false);
    });
    document.getElementById("lang-toggle").addEventListener("click", () => {
      lang = lang === "en" ? "he" : "en";
      window.GOLandWalkEngine.setLang(lang);
      renderRoute(false);
    });
    document.getElementById("modal-close").addEventListener("click", closeBookingModal);
    document.getElementById("preview-modal").addEventListener("click", (ev) => {
      if (ev.target.id === "preview-modal") closeBookingModal();
    });
    document.addEventListener("keydown", (ev) => {
      if (ev.key === "Escape") {
        toggleMenu(false);
        closeBookingModal();
      }
    });

    bindInteractiveEvents();
    window.addEventListener("hashchange", () => renderRoute(true));
    renderRoute(true);
  }

  init();
})();
