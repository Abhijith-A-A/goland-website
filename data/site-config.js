/**
 * GO.Land — Single Editable Content & Settings File
 * -------------------------------------------------
 * Edit prices, hours, opening banner, food & bar menu, contact info,
 * Wix Bookings URL, or real walk-in media paths right here —
 * without touching HTML, CSS, or application logic.
 *
 * Brand rule: ALWAYS write "GO.Land" in Latin letters (even inside Hebrew text).
 * Tagline: "Where Golanis Get Together" / "איפה הגולנים נפגשים"
 */

window.GOLAND_CONFIG = {
  // ── Integration & Media Settings ──────────────────────────────────────
  settings: {
    // Paste your real Wix Bookings URL here (e.g. "https://www.go-land.co.il/book-online").
    // While empty, booking buttons open the inquiry / preview modal and direct to alan@go-land.co.il.
    wixBookingsUrl: "",
    formEmail: "alan@go-land.co.il",
    phoneDisplay: "+972-58-497-6543",
    phoneHref: "+972584976543",
    whatsappNumber: "972584976543",
    socialHandle: "GO.Land",
    address: "GO.Land, Delek Mall, Katzrin",
    wazeUrl: "https://waze.com/ul?q=Delek%20Mall%20Katzrin%20Israel&navigate=yes",
    googleMapsUrl: "https://www.google.com/maps/search/?api=1&query=Delek+Mall+Katzrin+Golan+Heights+Israel",
    // Default language on first load: "en" (English copy supplied) or "he" (Hebrew RTL layout ready)
    defaultLang: "en",
    // Real walk-in media: leave null to run the interactive architectural placeholder walkthrough.
    // To switch to a real video later, set e.g. walkVideoUrl: "assets/walk.mp4", posterUrl: "assets/poster.webp".
    walkVideoUrl: null,
    idleVideoUrl: null,
    posterUrl: null,
    // Accessibility coordinator contact placeholder from brief
    accessibilityCoordinator: "[ACCESSIBILITY COORDINATOR CONTACT]",
  },

  // ── Opening Banner (easy to toggle/edit) ──────────────────────────────
  banner: {
    enabled: true,
    en: {
      badge: "Coming Soon",
      headline: "Opening Summer, 2028.",
      text: "Join our list for opening news and offers.",
    },
    he: {
      badge: "בקרוב",
      headline: "פתיחה בקיץ 2028.",
      text: "הצטרפו לרשימה שלנו לעדכוני פתיחה והטבות. [נוסח סופי יסופק בהמשך]",
    },
  },

  // ── Navigation ────────────────────────────────────────────────────────
  nav: {
    main: [
      { id: "home", en: "Home", he: "בית" },
      { id: "bowling", en: "Bowling", he: "באולינג" },
      { id: "vr", en: "VR Arena", he: "זירת VR" },
      { id: "laser-tag", en: "Laser Tag", he: "לייזר טאג" },
      { id: "parties", en: "Parties", he: "ימי הולדת ואירועים" },
      { id: "groups", en: "Groups & Events", he: "קבוצות וחברות" },
      { id: "food-bar", en: "Food & Bar", he: "אוכל ובר" },
      { id: "prices", en: "Prices & Hours", he: "מחירים ושעות" },
      { id: "contact", en: "Contact", he: "צור קשר" },
    ],
    secondary: [
      { id: "about", en: "About Us", he: "עלינו" },
      { id: "soldiers", en: "Soldiers & IDF", he: "חיילים וצה״ל" },
      { id: "camps", en: "Camps", he: "קייטנות" },
      { id: "accessibility", en: "Accessibility", he: "נגישות" },
    ],
  },

  // ── Prices (single source of truth for Home table, Calculators & Prices page) ─
  pricing: {
    homeTable: [
      {
        activityEn: "Bowling, per game per person",
        activityHe: "באולינג, למשחק לאדם [טקסט סופי יושלם]",
        detailEn: "Shoes included — ₪40 peak / ₪35 off-peak",
        detailHe: "כולל נעליים — ₪40 שיא / ₪35 לא שיא",
      },
      {
        activityEn: "VR Arena, one 15-minute game",
        activityHe: "זירת VR, משחק אחד של 15 דקות [טקסט סופי יושלם]",
        detailEn: "Up to 6 players — ₪45 per person",
        detailHe: "עד 6 שחקנים — ₪45 לאדם",
      },
      {
        activityEn: "Laser Tag, one 30-minute game",
        activityHe: "לייזר טאג, משחק אחד של 30 דקות [טקסט סופי יושלם]",
        detailEn: "Up to 24 players — ₪45 per person",
        detailHe: "עד 24 שחקנים — ₪45 לאדם",
      },
      {
        activityEn: "Laser Tag, 3 games",
        activityHe: "לייזר טאג, 3 משחקים [טקסט סופי יושלם]",
        detailEn: "₪110 per person",
        detailHe: "₪110 לאדם",
      },
    ],
    fullTable: [
      {
        activityEn: "Bowling, per game per person (shoes included)",
        activityHe: "באולינג, למשחק לאדם (כולל נעליים)",
        priceEn: "₪40 peak / ₪35 off-peak",
        priceHe: "₪40 שיא / ₪35 לא שיא",
      },
      {
        activityEn: "3-Hour Power Play! (Sun–Thu 1:00–4:00 PM)",
        activityHe: "3 שעות פאוור פליי! (א׳–ה׳ 13:00–16:00)",
        priceEn: "₪80 per person",
        priceHe: "₪80 לאדם",
      },
      {
        activityEn: "VR Arena, one 15-minute game",
        activityHe: "זירת VR, משחק 15 דקות",
        priceEn: "₪45 per person",
        priceHe: "₪45 לאדם",
      },
      {
        activityEn: "VR Arena, 3 games",
        activityHe: "זירת VR, 3 משחקים",
        priceEn: "₪110 per person",
        priceHe: "₪110 לאדם",
      },
      {
        activityEn: "Laser Tag, one 30-minute game",
        activityHe: "לייזר טאג, משחק 30 דקות",
        priceEn: "₪45 per person",
        priceHe: "₪45 לאדם",
      },
      {
        activityEn: "Laser Tag, 3 games",
        activityHe: "לייזר טאג, 3 משחקים",
        priceEn: "₪110 per person",
        priceHe: "₪110 לאדם",
      },
    ],
    // Three receipts for the signature walk-in calculator strip (strictly using brief prices!)
    calculators: [
      {
        id: "lanes",
        titleEn: "LANE NIGHT",
        titleHe: "ערב מסלול",
        subEn: "BOWLING & BITES",
        subHe: "באולינג ואוכל",
        items: [
          { labelEn: "Bowling (peak)", labelHe: "באולינג (שיא)", amount: 40 },
          { labelEn: "Bowling (off-peak)", labelHe: "באולינג (רגיל)", amount: 35 },
          { labelEn: "Power Play (3 hrs)", labelHe: "פאוור פליי (3 ש׳)", amount: 80 },
          { labelEn: "Burger & fries", labelHe: "המבורגר וצ׳יפס", amount: 60 },
          { labelEn: "Popcorn", labelHe: "פופקורן", amount: 10 },
        ],
        noteEn: "Sample tab (shoes included)",
        noteHe: "חשבון לדוגמה (כולל נעליים)",
      },
      {
        id: "arena",
        titleEn: "ARENA PASS",
        titleHe: "כרטיס זירה",
        subEn: "VR & LASER TAG",
        subHe: "VR ולייזר טאג",
        items: [
          { labelEn: "VR (1 game, 15m)", labelHe: "VR (משחק 1, 15 ד׳)", amount: 45 },
          { labelEn: "VR (3 games)", labelHe: "VR (3 משחקים)", amount: 110 },
          { labelEn: "Laser Tag (30m)", labelHe: "לייזר טאג (30 ד׳)", amount: 45 },
          { labelEn: "Laser Tag (3 games)", labelHe: "לייזר טאג (3 מש׳)", amount: 110 },
          { labelEn: "Smoothie", labelHe: "שייק", amount: 30 },
        ],
        noteEn: "Per person · opening rates",
        noteHe: "לאדם · מחירי פתיחה",
      },
      {
        id: "events",
        titleEn: "CELEBRATION",
        titleHe: "חגיגה",
        subEn: "PARTIES & GROUPS",
        subHe: "אירועים וקבוצות",
        items: [
          { labelEn: "Birthday (up to 20)", labelHe: "יום הולדת (עד 20)", amount: 2000 },
          { labelEn: "+ Laser Tag add-on", labelHe: "+ תוספת לייזר טאג", amount: 700 },
          { labelEn: "Bar Mitzvah (up to 50)", labelHe: "בר מצווה (עד 50)", amount: 6000 },
          { labelEn: "Corporate (up to 10)", labelHe: "ערב חברה (עד 10)", amount: 1300 },
          { labelEn: "+ VR add-on", labelHe: "+ תוספת VR", amount: 375 },
        ],
        noteEn: "Opening package prices",
        noteHe: "מחירי חבילות פתיחה",
        hideTotalSum: true,
        customTotalLabelEn: "PICK A PACKAGE",
        customTotalLabelHe: "בחרו חבילה",
      },
    ],
  },

  // ── Opening Hours ─────────────────────────────────────────────────────
  hours: {
    peakEn: "Peak hours: Sunday to Thursday from 4:00 PM to close, summer Friday mornings, and winter Saturday nights.",
    offPeakEn: "Off-peak: Sunday to Thursday, 1:00 to 4:00 PM.",
    closedNoteEn: "We are closed on Shabbat and the chagim.",
    peakHe: "שעות שיא: ראשון עד חמישי מ-16:00 עד הסגירה, ימי שישי בבוקר בקיץ, ומוצ״ש בחורף.",
    offPeakHe: "לא בשיא: ראשון עד חמישי, 13:00 עד 16:00.",
    closedNoteHe: "סגור בשבת ובחגים.",
    rows: [
      {
        dayEn: "Sunday to Wednesday",
        dayHe: "ראשון עד רביעי",
        hoursEn: "1:00 PM to 11:00 PM",
        hoursHe: "13:00 עד 23:00",
      },
      {
        dayEn: "Thursday",
        dayHe: "חמישי",
        hoursEn: "1:00 PM to 1:00 AM",
        hoursHe: "13:00 עד 01:00",
      },
      {
        dayEn: "Friday",
        dayHe: "שישי",
        hoursEn: "Summer: 10:00 AM to 2:00 PM | Winter: closed",
        hoursHe: "קיץ: 10:00 עד 14:00 | חורף: סגור",
      },
      {
        dayEn: "Saturday",
        dayHe: "שבת",
        hoursEn: "Summer: closed | Winter: from 2 hours after sunset to 1:00 AM",
        hoursHe: "קיץ: סגור | חורף: שעתיים אחרי השקיעה עד 01:00",
      },
    ],
  },

  // ── Food & Bar Menu ───────────────────────────────────────────────────
  menu: {
    mains: [
      { itemEn: "Hot dog with fries or onion rings", itemHe: "נקניקייה עם צ׳יפס או טבעות בצל", price: "₪35" },
      { itemEn: "Hamburger, 200g", itemHe: "המבורגר, 200 גרם", price: "₪55" },
      { itemEn: "Hamburger with fries or onion rings", itemHe: "המבורגר עם צ׳יפס או טבעות בצל", price: "₪60" },
      { itemEn: "Shnitzelonim with fries or onion rings", itemHe: "שניצלונים עם צ׳יפס או טבעות בצל", price: "₪45" },
    ],
    sides: [
      { itemEn: "French fries or onion rings", itemHe: "צ׳יפס או טבעות בצל", price: "₪15" },
      { itemEn: "Popcorn", itemHe: "פופקורן", price: "₪10" },
      { itemEn: "Smoothies", itemHe: "שייקים", price: "₪30" },
      { itemEn: "Icees", itemHe: "ברד", price: "₪10" },
      { itemEn: "Soft drinks", itemHe: "שתייה קלה", price: "₪7–15" },
      { itemEn: "Beer and wine", itemHe: "בירה ויין", price: "₪28–33" },
    ],
  },

  // ── Birthday Months ───────────────────────────────────────────────────
  months: {
    en: ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"],
    he: ["ינואר", "פברואר", "מרץ", "אפריל", "מאי", "יוני", "יולי", "אוגוסט", "ספטמבר", "אוקטובר", "נובמבר", "דצמבר"],
  },

  // ── Copy Strings (EN verbatim from brief; HE scaffold ready for replacement) ─
  copy: {
    en: {
      tagline: "Where Golanis Get Together",
      scrollCue: "Scroll to step inside",
      standInBadge: "Placeholder Walk-In · Replace with walk.mp4",
      bookNow: "Book Now",
      bookParty: "Book a Party",
      planEvent: "Plan an Event",
      seePrices: "See Prices & Hours",
      whatsappLabel: "WhatsApp GO.Land",
      previewNotice: "Preview mode: this form doesn't transmit to a server yet. Clicking send opens a ready-made email draft to alan@go-land.co.il (or copies the details for you).",
      footerNote: "Built for the Golan community in Katzrin.",
      hebrewScaffoldNote: "",
      home: {
        heroPayoff: "Where Golanis Get Together.",
        introLead: "The Golan finally has a place to gather. Ten bowling lanes, a multiplayer VR arena, a laser tag arena and a Glatt kosher meat kitchen and bar, all under one roof in Katzrin.",
        introBody: "Bring the kids on a weekday afternoon. Meet your friends on a Saturday night. Celebrate a birthday or a bar mitzvah without driving to Tiberias. Bring your team, your class or your unit. Whoever you're with, there's something here for every one of them.",
        pillarsIntro: "Pick a lane. All of them are inside the same warm building, with the same great food.",
        pillars: [
          { id: "bowling", title: "Bowling", sub: "10 lanes · Shoes included", copy: "Ten modern lanes with electronic scoring and food straight to your lane.", accent: "amber", photo: "[PLACEHOLDER: photo-bowling.jpg — Warm timber lanes & friends laughing]" },
          { id: "vr", title: "VR Arena", sub: "6 players · 15-min games", copy: "A shared virtual-reality game you play with your friends.", accent: "vr", photo: "[PLACEHOLDER: photo-vr.jpg — Framed neon-blue VR portal in lodge]" },
          { id: "laser-tag", title: "Laser Tag", sub: "2 levels · 17+ modes", copy: "Professional vests, phasers and electronic scoring for up to 24 players.", accent: "laser", photo: "[PLACEHOLDER: photo-lasertag.jpg — Framed neon-purple laser tag cover]" },
          { id: "food-bar", title: "Food & Bar", sub: "Glatt kosher kitchen", copy: "Our Glatt kosher meat kitchen and bar, served at your table or lane.", accent: "pine", photo: "[PLACEHOLDER: photo-food.jpg — Busy wooden table of kosher burgers & fries]" },
        ],
        partyHeading: "Parties built for the whole Golan",
        partyCards: [
          { title: "Birthday Party", meta: "2 hours, up to 20 children.", cta: "See Party Details" },
          { title: "Bar Mitzvah Party", meta: "5 hours, up to 50 children.", cta: "See Party Details" },
        ],
        noSurprisesTitle: "No surprises at the door",
        noSurprisesText: "Everything you can book on the day, with shoes, scoring and service included.",
        calcHeading: "See Our Price List.",
      },
      newsletter: {
        title: "Join the GO.Land List",
        subtitle: "Opening Summer, 2028. Join our list for opening news and offers.",
        nameLabel: "Name",
        emailLabel: "Email",
        phoneLabel: "Phone",
        clubLabel: "Join the Birthday Club",
        monthLabel: "Child's birthday month",
        submit: "Join Our List",
      },
    },
    he: {
      tagline: "איפה הגולנים נפגשים",
      scrollCue: "גללו כדי להיכנס פנימה",
      standInBadge: "סיור להדמיה · יוחלף ב-walk.mp4",
      bookNow: "הזמינו עכשיו",
      bookParty: "הזמינו מסיבה",
      planEvent: "תכננו אירוע",
      seePrices: "מחירים ושעות",
      whatsappLabel: "וואטסאפ GO.Land",
      previewNotice: "מצב תצוגה מקדימה: הטופס עדיין לא שולח לשרת. לחיצה על שליחה תפתח טיוטת מייל מוכנה אל alan@go-land.co.il (או תעתיק את הפרטים).",
      footerNote: "נבנה עבור קהילת הגולן בקצרין.",
      hebrewScaffoldNote: "הערה: הגרסה העברית מוכנה עם פריסת RTL מלאה. הטקסט הסופי בעברית יוזן על ידי GO.Land בקובץ data/site-config.js.",
      home: {
        heroPayoff: "איפה הגולנים נפגשים.",
        introLead: "לגולן יש סוף סוף מקום להיפגש בו. עשרה מסלולי באולינג, זירת VR מרובת משתתפים, זירת לייזר טאג ומטבח בשרי גלאט כשר ובר — הכל תחת קורת גג אחת בקצרין.",
        introBody: "בואו עם הילדים אחר הצהריים. היפגשו עם חברים במוצ״ש. חגגו יום הולדת או בר מצווה בלי לנסוע לטבריה. [טקסט עברי סופי יסופק בהמשך]",
        pillarsIntro: "בחרו מסלול. הכל באותו מבנה חם, עם אותו אוכל מצוין.",
        pillars: [
          { id: "bowling", title: "באולינג", sub: "10 מסלולים · כולל נעליים", copy: "עשרה מסלולים מודרניים עם ניקוד אלקטרוני ואוכל ישירות למסלול.", accent: "amber", photo: "[PLACEHOLDER: photo-bowling.jpg — מסלולי עץ חמים וחברים צוחקים]" },
          { id: "vr", title: "זירת VR", sub: "6 שחקנים · 15 דקות", copy: "משחק מציאות מדומה משותף שמשחקים עם חברים.", accent: "vr", photo: "[PLACEHOLDER: photo-vr.jpg — פורטל VR כחול ממוסגר בלודג׳]" },
          { id: "laser-tag", title: "לייזר טאג", sub: "2 מפלסים · 17+ מצבים", copy: "אפודים מקצועיים, רובים וניקוד אלקטרוני לעד 24 שחקנים.", accent: "laser", photo: "[PLACEHOLDER: photo-lasertag.jpg — זירת לייזר טאג סגולה ממוסגרת]" },
          { id: "food-bar", title: "אוכל ובר", sub: "גלאט כשר", copy: "מטבח בשרי גלאט כשר ובר, בשולחן או ישירות למסלול.", accent: "pine", photo: "[PLACEHOLDER: photo-food.jpg — שולחן עץ עמוס בהמבורגרים וצ׳יפס]" },
        ],
        partyHeading: "חגיגות לכל הגולן",
        partyCards: [
          { title: "מסיבת יום הולדת", meta: "שעתיים, עד 20 ילדים.", cta: "לפרטי החבילה" },
          { title: "מסיבת בר/בת מצווה", meta: "5 שעות, עד 50 ילדים.", cta: "לפרטי החבילה" },
        ],
        noSurprisesTitle: "בלי הפתעות בכניסה",
        noSurprisesText: "כל מה שאפשר להזמין ביום עצמו, כולל נעליים, ניקוד ושירות.",
        calcHeading: "המחירון שלנו.",
      },
      newsletter: {
        title: "הצטרפו לרשימה של GO.Land",
        subtitle: "פתיחה בקיץ 2028. הצטרפו לרשימה שלנו לעדכוני פתיחה והטבות.",
        nameLabel: "שם מלא",
        emailLabel: "אימייל",
        phoneLabel: "טלפון",
        clubLabel: "הצטרפות למועדון ימי ההולדת",
        monthLabel: "חודש יום ההולדת של הילד/ה",
        submit: "הצטרפות לרשימה",
      },
    },
  },
};
