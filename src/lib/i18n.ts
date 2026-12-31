import type { Lang, ProductLine } from "@/lib/types";

/** Copy for one of the two crafts (home "Two crafts" panels, shop tabs). */
export interface LineCopy {
  /** Short tab / kicker label, e.g. "Gypsum". */
  label: string;
  title: string;
  desc: string;
  cta: string;
}

export interface LegalSection {
  heading: string;
  body: string;
}

export interface Dictionary {
  tagline: string;
  offerBar: string;
  navHome: string;
  navShop: string;
  navFrames: string;
  navBlog: string;
  navAbout: string;
  navContact: string;
  cart: string;
  langLabel: string;
  heroKicker: string;
  heroTitle: string;
  heroSub: string;
  heroCta: string;
  heroCta2: string;
  heroDrag: string;
  /** Gallery label under the hero photo shown when WebGL is unavailable. */
  heroImageTitle: string;
  heroImageSub: string;
  heroImageAlt: string;
  /** Hero slider: default button label and control labels. */
  heroSlideCta: string;
  heroPrev: string;
  heroNext: string;
  /** `{n}` = slide number. */
  heroGoTo: string;
  /** Home "Two crafts" section. */
  linesKicker: string;
  linesTitle: string;
  linesSub: string;
  lines: Record<ProductLine, LineCopy>;
  /** Shop tab that shows both lines. */
  lineAll: string;
  /** Shop: a category or line with no products yet. */
  emptyTitle: string;
  emptyBody: string;
  emptyCta: string;
  emptyWhatsMsg: string;
  addBtn: string;
  featuredKicker: string;
  featuredTitle: string;
  viewAll: string;
  storyBadge: string;
  storyKicker: string;
  storyTitle: string;
  storyP1: string;
  storyP2: string;
  storyCta: string;
  offerKicker: string;
  offerTitle: string;
  offerSub: string;
  offerSmall: string;
  blogKicker: string;
  blogTitle: string;
  viewAllPosts: string;
  readPost: string;
  ctaKicker: string;
  ctaTitle: string;
  ctaSub: string;
  ctaBtn: string;
  ctaWhats: string;
  shopKicker: string;
  shopTitle: string;
  shopSub: string;
  productBack: string;
  /** Product photo gallery and its full-screen viewer. `{n}` = photo number. */
  galleryOpen: string;
  galleryClose: string;
  galleryPrev: string;
  galleryNext: string;
  galleryZoomIn: string;
  galleryZoomOut: string;
  galleryThumb: string;
  /** Product sizes/options. `{price}` = formatted price. */
  variantLabel: string;
  variantPick: string;
  priceFrom: string;
  /** Cart line whose size was removed by the store. */
  variantGone: string;
  personalLabel: string;
  personalPh: string;
  addToCartBtn: string;
  buyNowBtn: string;
  relatedTitle: string;
  meta: { key: string; value: string }[];
  /** Spec-row defaults for frames (same row order as `meta`). */
  metaFrames: { key: string; value: string }[];
  personalLabelFrames: string;
  personalPhFrames: string;
  cartTitle: string;
  emptyCart: string;
  emptyCartCta: string;
  summary: string;
  subtotal: string;
  delivery: string;
  deliveryFreeWord: string;
  /** Shown in cart/checkout while the admin has paused delivery. */
  deliveryClosedShort: string;
  deliveryClosedTitle: string;
  deliveryClosedBody: string;
  /** Success page: chat with the store about the order. `{no}` = order number. */
  whatsappOrderBtn: string;
  whatsappOrderMsg: string;
  /** "Order on WhatsApp" button and the message it writes. */
  waOrderBtn: string;
  waOrderIntro: string;
  waOrderNote: string;
  waOrderQty: string;
  waOrderDiscount: string;
  discount: string;
  total: string;
  promoPh: string;
  apply: string;
  promoOkMsg: string;
  promoBadMsg: string;
  checkoutBtn: string;
  continueShopping: string;
  remove: string;
  freeShipNote: string;
  checkoutTitle: string;
  contactInfo: string;
  fullName: string;
  phone: string;
  emailOpt: string;
  shippingInfo: string;
  city: string;
  address: string;
  notes: string;
  locationTitle: string;
  locationHint: string;
  useMyLocation: string;
  removePin: string;
  locationDenied: string;
  viewOnMap: string;
  paymentTitle: string;
  payCodLabel: string;
  payCodDesc: string;
  payCardLabel: string;
  payCardDesc: string;
  cardNum: string;
  cardNote: string;
  orderSummary: string;
  placeOrder: string;
  errRequired: string;
  errPhone: string;
  errEmail: string;
  errCard: string;
  successTitle: string;
  successOrderPrefix: string;
  successSub: string;
  keepShopping: string;
  backHome: string;
  blogPageTitle: string;
  blogPageSub: string;
  postBack: string;
  postCtaTitle: string;
  postProductsTitle: string;
  postMoreTitle: string;
  aboutKicker: string;
  aboutTitle: string;
  aboutP1: string;
  aboutP2: string;
  aboutP3: string;
  valuesTitle: string;
  /** About: the frames block. */
  aboutFramesKicker: string;
  aboutFramesTitle: string;
  aboutFramesP: string;
  aboutFramesCta: string;
  contactKicker: string;
  contactTitle: string;
  contactSub: string;
  cWhats: string;
  cEmail: string;
  cLoc: string;
  cLocV: string;
  cHours: string;
  cHoursV: string;
  followUs: string;
  formTitle: string;
  formMsg: string;
  send: string;
  msgSent: string;
  errMessage: string;
  termsTitle: string;
  lastUpdated: string;
  privacyTitle: string;
  footerTag: string;
  footShop: string;
  footPages: string;
  footContact: string;
  footDelivery: string;
  footRights: string;
  footTerms: string;
  footPrivacy: string;
  adminLink: string;
  added: string;
  /** Share this product on social platforms. */
  shareLabel: string;
  shareCopyLink: string;
  shareCopied: string;
  shareNative: string;
  /** `{name}` = product name — the text posted alongside the link. */
  shareText: string;
  pieces: string;
  allPieces: string;
  cities: string[];
  heroStats: { n: string; label: string }[];
  marquee: string[];
  /** Subtitles for the home category cards, keyed by category id. */
  catCardSubs: Record<string, string>;
  quotes: { quote: string; by: string }[];
  values: { n: string; title: string; desc: string }[];
  terms: LegalSection[];
  privacy: LegalSection[];
}

export const PROMO_CODE = "GYPSUMA10";
export const DICTIONARIES: Record<Lang, Dictionary> = {
  en: {
    tagline: "Gypsum & Frames",
    offerBar:
      "Free delivery on orders over 1,500 EGP · 10% off your first order with code GYPSUMA10",
    navHome: "Home",
    navShop: "Shop",
    navFrames: "Frames",
    navBlog: "Blog",
    navAbout: "About",
    navContact: "Contact",
    cart: "Cart",
    langLabel: "العربية",
    heroKicker: "Gypsum & frames studio · Cairo",
    heroTitle: "Sculpted by hand. Cast for your home.",
    heroSub:
      "Sculptural vases, name trays and gift sets hand-cast from natural gypsum — and frames made in our workshop in the same warm palette.",
    heroCta: "Shop the collection",
    heroCta2: "Our story",
    heroDrag: "Drag to spin the set",
    heroImageTitle: "Hand-splattered gypsum",
    heroImageSub: "Cast in small batches · Cairo",
    heroImageAlt:
      "Navy gypsum vases, a lidded jar and an oval tray finished with white hand splatter",
    heroSlideCta: "Shop now",
    heroPrev: "Previous slide",
    heroNext: "Next slide",
    heroGoTo: "Go to slide {n}",
    linesKicker: "Two crafts, one studio",
    linesTitle: "Cast in gypsum. Framed for your walls.",
    linesSub:
      "Everything we make lives in one warm palette — so a vase on the console and a frame above it belong together.",
    lines: {
      cast: {
        label: "Gypsum",
        title: "Hand-cast gypsum",
        desc: "Vases, name trays, candle holders and gift sets — mixed, cast, sanded and splattered by hand.",
        cta: "Shop gypsum",
      },
      frames: {
        label: "Frames",
        title: "Frames & wall art",
        desc: "Frames and wall art made in our workshop, in earthy tones and soft textures that sit beside our gypsum pieces.",
        cta: "Shop frames",
      },
    },
    lineAll: "Everything",
    emptyTitle: "New pieces are on their way",
    emptyBody:
      "We are adding this collection right now. Message us and we will send you photos of what is available today.",
    emptyCta: "Ask on WhatsApp",
    emptyWhatsMsg: "Hello Gypsuma! I would like to see what is available in {name}.",
    addBtn: "Add",
    featuredKicker: "The edit",
    featuredTitle: "Most loved pieces",
    viewAll: "View all products",
    storyBadge: "Since 2023",
    storyKicker: "Our story",
    storyTitle: "From a kitchen table in Cairo to homes across Egypt",
    storyP1:
      "Gypsuma began with one silicone mould and a sack of gypsum. Today every tray, vase and letter is still mixed, cast, sanded and splattered by hand in our Cairo workshop — and we now frame wall art in the same palette, so your shelf and your wall tell one story.",
    storyP2:
      "Because each splatter is thrown by hand, no two pieces are ever identical. Yours is the only one like it in the world.",
    storyCta: "Read more about us",
    offerKicker: "Special offer",
    offerTitle: "10% off your first order",
    offerSub:
      "Use the code at checkout. Plus free delivery anywhere in Egypt on orders over 1,500 EGP.",
    offerSmall: "Valid for first orders · one use per customer",
    blogKicker: "Journal",
    blogTitle: "From the workshop",
    viewAllPosts: "View all posts",
    readPost: "Read the post →",
    ctaKicker: "Custom orders",
    ctaTitle: "Your name, sculpted in gypsum",
    ctaSub:
      "Name trays for homes, weddings, babies and brands. Tell us the name — we cast, paint and deliver it to your door.",
    ctaBtn: "Order a name tray",
    ctaWhats: "WhatsApp us",
    shopKicker: "The collection",
    shopTitle: "All pieces",
    shopSub:
      "Hand-cast gypsum décor and framed wall art, delivered across Egypt in 3–7 days.",
    productBack: "← Back to shop",
    galleryOpen: "View photo full screen",
    galleryClose: "Close",
    galleryPrev: "Previous photo",
    galleryNext: "Next photo",
    galleryZoomIn: "Zoom in",
    galleryZoomOut: "Zoom out",
    galleryThumb: "Show photo {n}",
    variantLabel: "Size",
    variantPick: "Please choose a size first.",
    priceFrom: "From {price}",
    variantGone: "This size is no longer available — please remove it.",
    personalLabel: "Personalization — name to cast (optional)",
    personalPh: "e.g. GYPSUMA",
    addToCartBtn: "Add to cart",
    buyNowBtn: "Buy now",
    relatedTitle: "You may also like",
    meta: [
      { key: "Material", value: "Natural gypsum stone, hand-cast" },
      { key: "Finish", value: "Hand-painted splatter, matte seal" },
      { key: "Care", value: "Dry cloth only · dried flowers" },
      { key: "Delivery", value: "3–7 days across Egypt" },
    ],
    metaFrames: [
      { key: "Material", value: "Framed wall art" },
      { key: "Size", value: "Message us for available sizes" },
      { key: "Care", value: "Dust with a soft, dry cloth · keep out of direct sun" },
      { key: "Delivery", value: "3–7 days across Egypt" },
    ],
    personalLabelFrames: "Special request — size or colour (optional)",
    personalPhFrames: "e.g. 60×90 cm, gold frame",
    cartTitle: "Your cart",
    emptyCart: "Your cart is empty — for now.",
    emptyCartCta: "Browse the collection",
    summary: "Summary",
    subtotal: "Subtotal",
    delivery: "Delivery",
    deliveryFreeWord: "Free",
    deliveryClosedShort: "Delivery paused",
    deliveryClosedTitle: "Delivery is paused right now",
    deliveryClosedBody:
      "We are not taking new orders at the moment. Message us on WhatsApp and we will let you know as soon as delivery reopens.",
    whatsappOrderBtn: "Confirm on WhatsApp",
    whatsappOrderMsg:
      "Hello Gypsuma! I just placed order {no} on your website and would like to confirm it.",
    waOrderBtn: "Order on WhatsApp",
    waOrderIntro: "Hello Gypsuma! I would like to order:",
    waOrderNote: "Note",
    waOrderQty: "Quantity",
    waOrderDiscount: "Discount",
    discount: "Discount (GYPSUMA10)",
    total: "Total",
    promoPh: "Promo code",
    apply: "Apply",
    promoOkMsg: "Code applied — 10% off!",
    promoBadMsg: "This code is not valid.",
    checkoutBtn: "Proceed to checkout",
    continueShopping: "← Continue shopping",
    remove: "Remove",
    freeShipNote: "Free delivery on orders over {amount}",
    checkoutTitle: "Checkout",
    contactInfo: "Contact",
    fullName: "Full name",
    phone: "Phone number *",
    emailOpt: "Email (optional)",
    shippingInfo: "Delivery address",
    city: "City",
    address: "Street, building, apartment",
    notes: "Delivery notes (optional)",
    locationTitle: "Pin your location on the map (optional)",
    locationHint:
      "Tap the map or drag the pin to your door — it helps the courier find you faster.",
    useMyLocation: "Use my location",
    removePin: "Remove pin",
    locationDenied: "Could not access your location.",
    viewOnMap: "View on map",
    paymentTitle: "Payment",
    payCodLabel: "Cash on delivery",
    payCodDesc: "Pay the courier when your order arrives",
    payCardLabel: "Card",
    payCardDesc: "Visa · Mastercard · Meeza",
    cardNum: "Card number",
    cardNote: "This is a design prototype — no real payment is processed.",
    orderSummary: "Order summary",
    placeOrder: "Place order",
    errRequired: "This field is required.",
    errPhone: "Enter a valid Egyptian mobile number (e.g. 01012345678).",
    errEmail: "Please enter a valid email address.",
    errCard: "Please complete your card details.",
    successTitle: "Order received!",
    successOrderPrefix: "Order ",
    successSub:
      "Thank you — we have started preparing your order. We will call you to confirm delivery details within 24 hours.",
    keepShopping: "Keep shopping",
    backHome: "Back to home",
    blogPageTitle: "The Gypsuma journal",
    blogPageSub:
      "Workshop stories, styling ideas and care guides for gypsum and frames.",
    postBack: "← All posts",
    postCtaTitle: "Bring a piece of the workshop home",
    postProductsTitle: "Shop the pieces",
    postMoreTitle: "Keep reading",
    aboutKicker: "About Gypsuma",
    aboutTitle: "Made of stone, patience and a little chaos",
    aboutP1:
      "Gypsuma is a small handmade gypsum studio in Cairo. We started in 2023 with a single mould on a kitchen table, casting name trays for friends’ weddings. The trays kept getting photographed, the photos kept getting shared, and the kitchen table became a workshop.",
    aboutP2:
      "Everything we sell is cast from natural gypsum stone, rested, sanded and sealed by hand. The splatter — our signature — is thrown freehand with a loaded brush, which means every piece carries one unrepeatable moment.",
    aboutP3:
      "We make to order in small batches and deliver across all of Egypt. If you can name it, we can probably cast it — and if it belongs on a wall, we can frame it.",
    valuesTitle: "What we believe",
    aboutFramesKicker: "New · Frames",
    aboutFramesTitle: "From the shelf to the wall",
    aboutFramesP:
      "Alongside our gypsum, we make frames and wall art in the same sand, clay and charcoal tones as our pieces — so the shelf and the wall above it belong together. Every frame is made, checked and packed in our workshop with the same care as everything we cast.",
    aboutFramesCta: "See the frames",
    contactKicker: "Get in touch",
    contactTitle: "Talk to us",
    contactSub:
      "Custom orders, wholesale, collaborations or just a question about a piece — we answer everything, usually within hours.",
    cWhats: "WhatsApp",
    cEmail: "Email",
    cLoc: "Workshop",
    cLocV: "Nasr City, Cairo, Egypt",
    cHours: "Hours",
    cHoursV: "Sat–Thu · 10am–8pm",
    followUs: "Follow us",
    formTitle: "Send a message",
    formMsg: "Your message",
    send: "Send message",
    msgSent: "Message sent — we will get back to you soon!",
    errMessage: "Please write a message first.",
    termsTitle: "Terms & Conditions",
    lastUpdated: "Last updated: June 2026",
    privacyTitle: "Privacy Policy",
    footerTag:
      "Handmade gypsum décor and framed wall art from Cairo, delivered across Egypt.",
    footShop: "Shop",
    footPages: "Pages",
    footContact: "Contact",
    footDelivery: "Delivery across all 27 governorates",
    footRights: "© 2026 Gypsuma. All rights reserved.",
    footTerms: "Terms",
    footPrivacy: "Privacy",
    adminLink: "Admin",
    added: "Added to cart ✓",
    shareLabel: "Share",
    shareCopyLink: "Copy link",
    shareCopied: "Link copied ✓",
    shareNative: "More options",
    shareText: "{name} — by Gypsuma",
    pieces: "pieces",
    allPieces: "All pieces",
    cities: [
      "Cairo",
      "Giza",
      "Alexandria",
      "Mansoura",
      "Tanta",
      "Zagazig",
      "Asyut",
      "Other",
    ],
    heroStats: [
      { n: "100%", label: "handmade" },
      { n: "2,400+", label: "pieces delivered" },
      { n: "27", label: "governorates covered" },
    ],
    marquee: [
      "Handmade in Egypt",
      "Custom name trays",
      "Natural gypsum",
      "Free delivery over 1,500 EGP",
      "Hand-painted splatter",
      "Handmade frames",
    ],
    catCardSubs: {
      names: "Your name, in sculpted letters",
      vases: "Sculptural, one of a kind",
      sets: "Ready-to-gift compositions",
    },
    quotes: [
      {
        quote:
          "The name tray was the star of our engagement table. Guests would not stop photographing it.",
        by: "Mariam A. · Cairo",
      },
      {
        quote:
          "You can feel the handwork. The splatter makes it feel like art, not décor.",
        by: "Omar S. · Alexandria",
      },
    ],
    values: [
      {
        n: "01",
        title: "Slow over fast",
        desc: "Two days of resting, an hour of sanding. We never skip the boring steps — they are what make pieces last.",
      },
      {
        n: "02",
        title: "One of one",
        desc: "Splatter cannot be repeated. Every piece that leaves the workshop is the only one of its kind.",
      },
      {
        n: "03",
        title: "Gifts that stay out",
        desc: "We make objects that live on tables and shelves for years — not in drawers.",
      },
    ],
    terms: [
      {
        heading: "Orders & customization",
        body: "All Gypsuma pieces are made to order. Custom name pieces enter production once the name and colors are confirmed over WhatsApp or at checkout. Please double-check spelling — names are cast exactly as written in your order.",
      },
      {
        heading: "Production & delivery times",
        body: "Standard pieces ship within 3–5 business days; custom name pieces within 5–7 business days. Delivery is available across all Egyptian governorates via our courier partners. Delivery fees are 60 EGP, free for orders above 1,500 EGP.",
      },
      {
        heading: "Payment",
        body: "We accept cash on delivery and card payments (Visa, Mastercard, Meeza). For custom orders above 2,000 EGP, a 50% deposit may be requested before production begins.",
      },
      {
        heading: "Returns & damages",
        body: "Because each piece is handmade to order, we accept returns only for items damaged in transit. Please film the unboxing; report damage with photos within 48 hours of delivery and we will recast and reship your piece free of charge.",
      },
      {
        heading: "Handmade nature",
        body: "Minor variations in splatter, tone and texture are not defects — they are the signature of a hand-cast piece and the reason yours is unique.",
      },
      {
        heading: "Frames & wall art",
        body: "Colours of framed artwork can look slightly different on screen than in daylight. Sizes are listed on each product or confirmed with you before delivery; frames are covered by the same transit-damage policy as our gypsum pieces.",
      },
      {
        heading: "Custom designs",
        body: "We may photograph commissioned pieces for our portfolio and social media. If your order is a surprise gift, tell us and we will keep it off our pages until your chosen date.",
      },
    ],
    privacy: [
      {
        heading: "What we collect",
        body: "When you place an order we collect your name, phone number, delivery address and optionally your email. When you message us we keep the conversation history to serve you better.",
      },
      {
        heading: "How we use it",
        body: "Your details are used only to produce your order, deliver it, and contact you about it. With your consent, we may send occasional offers — you can opt out with one message.",
      },
      {
        heading: "Payment data",
        body: "Card payments are processed by our certified payment provider. Gypsuma never sees or stores your full card number.",
      },
      {
        heading: "Sharing",
        body: "We share your delivery details with our courier partners solely to deliver your order. We never sell or rent your data to anyone.",
      },
      {
        heading: "Your rights",
        body: "You may request a copy of your data or ask us to delete it at any time by emailing hello@gypsuma.com or messaging us on WhatsApp.",
      },
    ],
  },
  ar: {
    tagline: "جبس وبراويز",
    offerBar:
      "توصيل مجاني للطلبات فوق ١٥٠٠ ج.م · خصم ١٠٪ على أول طلب بكود GYPSUMA10",
    navHome: "الرئيسية",
    navShop: "المتجر",
    navFrames: "البراويز",
    navBlog: "المدونة",
    navAbout: "من نحن",
    navContact: "تواصل معنا",
    cart: "السلة",
    langLabel: "English",
    heroKicker: "استوديو جبس وبراويز · القاهرة",
    heroTitle: "منحوتة بأيدينا. مصبوبة لبيتك.",
    heroSub:
      "فازات نحتية وصواني أسماء وأطقم هدايا مصبوبة يدويًا من الجبس الطبيعي — وبراويز نصنعها في ورشتنا بنفس الألوان الدافئة.",
    heroCta: "تسوّق المجموعة",
    heroCta2: "قصتنا",
    heroDrag: "اسحب لتدوير الطقم",
    heroImageTitle: "جبس مرشوش يدويًا",
    heroImageSub: "يُصب بكميات صغيرة · القاهرة",
    heroImageAlt:
      "فازات جبس كحلية وعلبة بغطاء وصينية بيضاوية بلمسة رذاذ أبيض يدوي",
    heroSlideCta: "تسوّق الآن",
    heroPrev: "الشريحة السابقة",
    heroNext: "الشريحة التالية",
    heroGoTo: "اذهب للشريحة {n}",
    linesKicker: "حرفتان، ورشة واحدة",
    linesTitle: "جبس مصبوب. وبراويز لجدرانك.",
    linesSub:
      "كل ما نصنعه بنفس الألوان الدافئة — فتبقى الفازة على الكونسول والبرواز فوقها قطعتين من حكاية واحدة.",
    lines: {
      cast: {
        label: "الجبس",
        title: "جبس مصبوب يدويًا",
        desc: "فازات وصواني أسماء وحاملات شموع وأطقم هدايا — تُخلط وتُصب وتُصنفر وتُرش يدويًا.",
        cta: "تسوّق الجبس",
      },
      frames: {
        label: "البراويز",
        title: "براويز ولوحات حائط",
        desc: "براويز ولوحات حائط نصنعها في ورشتنا، بألوان ترابية وملمس هادئ يليق بجانب قطع الجبس.",
        cta: "تسوّق البراويز",
      },
    },
    lineAll: "الكل",
    emptyTitle: "قطع جديدة في الطريق",
    emptyBody:
      "نضيف هذه المجموعة الآن. راسلنا وسنرسل لك صور المتاح اليوم.",
    emptyCta: "اسأل على واتساب",
    emptyWhatsMsg: "مرحبًا جيبسوما! أود أن أرى المتاح في {name}.",
    addBtn: "أضف",
    featuredKicker: "المختارات",
    featuredTitle: "القطع الأكثر حبًا",
    viewAll: "كل المنتجات",
    storyBadge: "منذ ٢٠٢٣",
    storyKicker: "قصتنا",
    storyTitle: "من طاولة مطبخ في القاهرة إلى بيوت في كل مصر",
    storyP1:
      "بدأت جيبسوما بقالب سيليكون واحد وكيس جبس. واليوم ما زالت كل صينية وفازة وحرف تُخلط وتُصب وتُصنفر وتُرش يدويًا في ورشتنا بالقاهرة — وأضفنا البراويز بنفس الألوان، ليحكي الرف والجدار قصة واحدة.",
    storyP2:
      "لأن كل سبلاش يُرمى باليد، لا توجد قطعتان متطابقتان أبدًا. قطعتك هي الوحيدة من نوعها في العالم.",
    storyCta: "اقرأ المزيد عنا",
    offerKicker: "عرض خاص",
    offerTitle: "خصم ١٠٪ على أول طلب",
    offerSub:
      "استخدم الكود عند الدفع. بالإضافة لتوصيل مجاني لأي مكان في مصر للطلبات فوق ١٥٠٠ ج.م.",
    offerSmall: "صالح لأول طلب · مرة واحدة لكل عميل",
    blogKicker: "المدونة",
    blogTitle: "من داخل الورشة",
    viewAllPosts: "كل المقالات",
    readPost: "← اقرأ المقال",
    ctaKicker: "طلبات خاصة",
    ctaTitle: "اسمك، منحوت في الجبس",
    ctaSub:
      "صواني أسماء للبيوت والأفراح والمواليد والبراندات. قل لنا الاسم — ونحن نصب وندهن ونوصل لباب بيتك.",
    ctaBtn: "اطلب صينية باسمك",
    ctaWhats: "كلمنا واتساب",
    shopKicker: "المجموعة",
    shopTitle: "كل القطع",
    shopSub:
      "ديكور جبس مصبوب يدويًا وبراويز ولوحات حائط، توصل لكل مصر خلال ٣–٧ أيام.",
    productBack: "→ الرجوع للمتجر",
    galleryOpen: "عرض الصورة بملء الشاشة",
    galleryClose: "إغلاق",
    galleryPrev: "الصورة السابقة",
    galleryNext: "الصورة التالية",
    galleryZoomIn: "تكبير",
    galleryZoomOut: "تصغير",
    galleryThumb: "عرض الصورة {n}",
    variantLabel: "المقاس",
    variantPick: "من فضلك اختر المقاس أولًا.",
    priceFrom: "يبدأ من {price}",
    variantGone: "هذا المقاس لم يعد متاحًا — من فضلك احذفه.",
    personalLabel: "التخصيص — الاسم المطلوب (اختياري)",
    personalPh: "مثال: جيبسوما",
    addToCartBtn: "أضف إلى السلة",
    buyNowBtn: "اشترِ الآن",
    relatedTitle: "قد يعجبك أيضًا",
    meta: [
      { key: "الخامة", value: "حجر جبس طبيعي، مصبوب يدويًا" },
      { key: "التشطيب", value: "سبلاش مرسوم يدويًا، عازل مطفي" },
      { key: "العناية", value: "قماشة جافة فقط · ورد مجفف" },
      { key: "التوصيل", value: "٣–٧ أيام لكل مصر" },
    ],
    metaFrames: [
      { key: "الخامة", value: "لوحة حائط مؤطرة" },
      { key: "المقاس", value: "راسلنا لمعرفة المقاسات المتاحة" },
      { key: "العناية", value: "تُمسح بقماشة ناعمة جافة · بعيدًا عن الشمس المباشرة" },
      { key: "التوصيل", value: "٣–٧ أيام لكل مصر" },
    ],
    personalLabelFrames: "طلب خاص — المقاس أو اللون (اختياري)",
    personalPhFrames: "مثال: ٦٠×٩٠ سم، برواز ذهبي",
    cartTitle: "سلتك",
    emptyCart: "سلتك فارغة — حتى الآن.",
    emptyCartCta: "تصفح المجموعة",
    summary: "الملخص",
    subtotal: "المجموع الفرعي",
    delivery: "التوصيل",
    deliveryFreeWord: "مجاني",
    deliveryClosedShort: "التوصيل متوقف حاليًا",
    deliveryClosedTitle: "التوصيل متوقف مؤقتًا",
    deliveryClosedBody:
      "لا نستقبل طلبات جديدة في الوقت الحالي. راسلنا على واتساب وسنخبرك فور استئناف التوصيل.",
    whatsappOrderBtn: "تأكيد الطلب عبر واتساب",
    whatsappOrderMsg:
      "مرحبًا جيبسوما! أتممت الطلب رقم {no} عبر موقعكم وأرغب في تأكيده.",
    waOrderBtn: "اطلب عبر واتساب",
    waOrderIntro: "مرحبًا جيبسوما! أرغب في طلب:",
    waOrderNote: "ملاحظة",
    waOrderQty: "الكمية",
    waOrderDiscount: "الخصم",
    discount: "الخصم (GYPSUMA10)",
    total: "الإجمالي",
    promoPh: "كود الخصم",
    apply: "تطبيق",
    promoOkMsg: "تم تطبيق الكود — خصم ١٠٪!",
    promoBadMsg: "هذا الكود غير صالح.",
    checkoutBtn: "إتمام الطلب",
    continueShopping: "→ مواصلة التسوق",
    remove: "حذف",
    freeShipNote: "توصيل مجاني للطلبات فوق {amount}",
    checkoutTitle: "إتمام الطلب",
    contactInfo: "بيانات التواصل",
    fullName: "الاسم بالكامل",
    phone: "رقم الموبايل *",
    emailOpt: "البريد الإلكتروني (اختياري)",
    shippingInfo: "عنوان التوصيل",
    city: "المدينة",
    address: "الشارع، العمارة، الشقة",
    notes: "ملاحظات للتوصيل (اختياري)",
    locationTitle: "حدد موقعك على الخريطة (اختياري)",
    locationHint:
      "اضغط على الخريطة أو اسحب الدبوس لباب بيتك — يساعد المندوب يوصلك أسرع.",
    useMyLocation: "حدد موقعي الحالي",
    removePin: "إزالة الدبوس",
    locationDenied: "تعذر الوصول إلى موقعك.",
    viewOnMap: "عرض على الخريطة",
    paymentTitle: "الدفع",
    payCodLabel: "الدفع عند الاستلام",
    payCodDesc: "ادفع للمندوب عند وصول طلبك",
    payCardLabel: "بطاقة بنكية",
    payCardDesc: "فيزا · ماستركارد · ميزة",
    cardNum: "رقم البطاقة",
    cardNote: "هذا نموذج تصميمي — لا يتم تنفيذ أي دفع حقيقي.",
    orderSummary: "ملخص الطلب",
    placeOrder: "تأكيد الطلب",
    errRequired: "هذا الحقل مطلوب.",
    errPhone: "من فضلك أدخل رقم موبايل مصري صحيح (مثل 01012345678).",
    errEmail: "من فضلك أدخل بريدًا إلكترونيًا صحيحًا.",
    errCard: "من فضلك أكمل بيانات البطاقة.",
    successTitle: "تم استلام طلبك!",
    successOrderPrefix: "طلب رقم ",
    successSub:
      "شكرًا لك — بدأنا في تجهيز طلبك. سنتصل بك لتأكيد تفاصيل التوصيل خلال ٢٤ ساعة.",
    keepShopping: "مواصلة التسوق",
    backHome: "الرئيسية",
    blogPageTitle: "مدونة جيبسوما",
    blogPageSub: "حكايات الورشة، أفكار التنسيق، وأدلة العناية بالجبس والبراويز.",
    postBack: "→ كل المقالات",
    postCtaTitle: "خذ قطعة من الورشة لبيتك",
    postProductsTitle: "تسوّق القطع",
    postMoreTitle: "اقرأ أيضًا",
    aboutKicker: "عن جيبسوما",
    aboutTitle: "مصنوعة من حجر وصبر وقليل من الفوضى",
    aboutP1:
      "جيبسوما استوديو صغير للجبس اليدوي في القاهرة. بدأنا في ٢٠٢٣ بقالب واحد على طاولة المطبخ، نصب صواني أسماء لأفراح الأصدقاء. الصواني استمرت في الظهور بالصور، والصور استمرت في الانتشار، وتحولت طاولة المطبخ إلى ورشة.",
    aboutP2:
      "كل ما نبيعه مصبوب من حجر الجبس الطبيعي، يرتاح ويُصنفر ويُعزل يدويًا. السبلاش — توقيعنا — يُرمى بحرية بفرشاة محملة باللون، ما يعني أن كل قطعة تحمل لحظة لا تتكرر.",
    aboutP3:
      "نصنع حسب الطلب بكميات صغيرة ونوصل لكل محافظات مصر. لو تقدر تسميه، غالبًا نقدر نصبه — ولو مكانه على الجدار، نقدر نبروزه.",
    valuesTitle: "ما نؤمن به",
    aboutFramesKicker: "جديد · البراويز",
    aboutFramesTitle: "من الرف إلى الجدار",
    aboutFramesP:
      "إلى جانب الجبس، نصنع البراويز ولوحات الحائط بنفس درجات الرملي والطيني والفحمي التي تميز قطعنا — ليكون الرف والجدار فوقه قطعة واحدة متناسقة. كل برواز يُصنع ويُفحص ويُغلف في ورشتنا بنفس العناية التي نصب بها كل قطعة.",
    aboutFramesCta: "شاهد البراويز",
    contactKicker: "تواصل معنا",
    contactTitle: "كلمنا",
    contactSub:
      "طلبات خاصة، جملة، تعاون، أو حتى سؤال عن قطعة — نرد على كل شيء، وغالبًا خلال ساعات.",
    cWhats: "واتساب",
    cEmail: "البريد",
    cLoc: "الورشة",
    cLocV: "مدينة نصر، القاهرة، مصر",
    cHours: "مواعيد العمل",
    cHoursV: "السبت–الخميس · ١٠ص–٨م",
    followUs: "تابعنا",
    formTitle: "أرسل رسالة",
    formMsg: "رسالتك",
    send: "إرسال",
    msgSent: "تم إرسال رسالتك — سنرد عليك قريبًا!",
    errMessage: "من فضلك اكتب رسالتك أولًا.",
    termsTitle: "الشروط والأحكام",
    lastUpdated: "آخر تحديث: يونيو ٢٠٢٦",
    privacyTitle: "سياسة الخصوصية",
    footerTag: "ديكور جبس يدوي وبراويز من القاهرة، يُوصَّل لكل مصر.",
    footShop: "المتجر",
    footPages: "الصفحات",
    footContact: "تواصل",
    footDelivery: "التوصيل لجميع المحافظات الـ٢٧",
    footRights: "© ٢٠٢٦ جيبسوما. جميع الحقوق محفوظة.",
    footTerms: "الشروط",
    footPrivacy: "الخصوصية",
    adminLink: "الإدارة",
    added: "تمت الإضافة للسلة ✓",
    shareLabel: "مشاركة",
    shareCopyLink: "نسخ الرابط",
    shareCopied: "تم نسخ الرابط ✓",
    shareNative: "خيارات أخرى",
    shareText: "{name} — من جيبسوما",
    pieces: "قطعة",
    allPieces: "كل القطع",
    cities: [
      "القاهرة",
      "الجيزة",
      "الإسكندرية",
      "المنصورة",
      "طنطا",
      "الزقازيق",
      "أسيوط",
      "أخرى",
    ],
    heroStats: [
      { n: "100%", label: "صناعة يدوية" },
      { n: "+٢٤٠٠", label: "قطعة وصلت لعملائنا" },
      { n: "٢٧", label: "محافظة نوصل لها" },
    ],
    marquee: [
      "صنع في مصر بأيدينا",
      "صواني أسماء حسب الطلب",
      "جبس طبيعي",
      "توصيل مجاني فوق ١٥٠٠ ج.م",
      "سبلاش مرسوم يدويًا",
      "براويز ولوحات حائط",
    ],
    catCardSubs: {
      names: "اسمك، بحروف منحوتة",
      vases: "نحتية، لا تتكرر",
      sets: "تنسيقات جاهزة للإهداء",
    },
    quotes: [
      {
        quote:
          "صينية الاسم كانت نجمة طاولة خطوبتنا. الضيوف ما توقفوش عن تصويرها.",
        by: "مريم أ. · القاهرة",
      },
      {
        quote: "تحس بالشغل اليدوي. السبلاش يخليها قطعة فن مش مجرد ديكور.",
        by: "عمر س. · الإسكندرية",
      },
    ],
    values: [
      {
        n: "٠١",
        title: "البطء قبل السرعة",
        desc: "يومان من الراحة وساعة صنفرة. لا نتخطى الخطوات المملة أبدًا — فهي ما يجعل القطع تدوم.",
      },
      {
        n: "٠٢",
        title: "واحدة من واحدة",
        desc: "السبلاش لا يمكن تكراره. كل قطعة تخرج من الورشة هي الوحيدة من نوعها.",
      },
      {
        n: "٠٣",
        title: "هدايا تبقى ظاهرة",
        desc: "نصنع قطعًا تعيش على الطاولات والأرفف لسنوات — لا في الأدراج.",
      },
    ],
    terms: [
      {
        heading: "الطلبات والتخصيص",
        body: "كل قطع جيبسوما تُصنع حسب الطلب. قطع الأسماء تدخل الإنتاج بعد تأكيد الاسم والألوان عبر واتساب أو عند الدفع. من فضلك راجع الإملاء جيدًا — تُصب الأسماء تمامًا كما كُتبت في طلبك.",
      },
      {
        heading: "مدة التنفيذ والتوصيل",
        body: "القطع الجاهزة تُشحن خلال ٣–٥ أيام عمل؛ وقطع الأسماء خلال ٥–٧ أيام عمل. التوصيل متاح لجميع محافظات مصر عبر شركاء الشحن. رسوم التوصيل ٦٠ ج.م، ومجانية للطلبات فوق ١٥٠٠ ج.م.",
      },
      {
        heading: "الدفع",
        body: "نقبل الدفع عند الاستلام والبطاقات البنكية (فيزا، ماستركارد، ميزة). للطلبات الخاصة فوق ٢٠٠٠ ج.م قد نطلب عربون ٥٠٪ قبل بدء الإنتاج.",
      },
      {
        heading: "الاسترجاع والتلفيات",
        body: "لأن كل قطعة تُصنع يدويًا حسب الطلب، نقبل الاسترجاع فقط للقطع التالفة أثناء الشحن. من فضلك صوّر فتح الطرد؛ وأبلغنا بالتلف مع الصور خلال ٤٨ ساعة من الاستلام وسنعيد صب القطعة وشحنها مجانًا.",
      },
      {
        heading: "طبيعة المنتج اليدوي",
        body: "الاختلافات البسيطة في السبلاش والدرجة والملمس ليست عيوبًا — بل هي توقيع القطعة المصبوبة يدويًا وسبب تفرّد قطعتك.",
      },
      {
        heading: "البراويز ولوحات الحائط",
        body: "قد تظهر ألوان اللوحات على الشاشة مختلفة قليلًا عن ضوء النهار. المقاسات مذكورة في كل منتج أو نؤكدها معك قبل التوصيل؛ وتشمل البراويز نفس سياسة تلف الشحن الخاصة بقطع الجبس.",
      },
      {
        heading: "التصاميم الخاصة",
        body: "قد نصور القطع المخصصة لمعرض أعمالنا وصفحاتنا. إذا كان طلبك هدية مفاجأة، أخبرنا وسنؤجل نشره حتى التاريخ الذي تحدده.",
      },
    ],
    privacy: [
      {
        heading: "ما نجمعه",
        body: "عند إتمام الطلب نجمع اسمك ورقم موبايلك وعنوان التوصيل، واختياريًا بريدك الإلكتروني. وعند مراسلتنا نحتفظ بسجل المحادثة لخدمتك بشكل أفضل.",
      },
      {
        heading: "كيف نستخدمها",
        body: "تُستخدم بياناتك فقط لتنفيذ طلبك وتوصيله والتواصل معك بشأنه. وبموافقتك قد نرسل عروضًا من حين لآخر — يمكنك إيقافها برسالة واحدة.",
      },
      {
        heading: "بيانات الدفع",
        body: "مدفوعات البطاقات تتم عبر مزود دفع معتمد. جيبسوما لا ترى ولا تخزن رقم بطاقتك الكامل أبدًا.",
      },
      {
        heading: "المشاركة",
        body: "نشارك بيانات التوصيل مع شركاء الشحن فقط لغرض توصيل طلبك. لا نبيع ولا نؤجر بياناتك لأي جهة.",
      },
      {
        heading: "حقوقك",
        body: "يمكنك طلب نسخة من بياناتك أو حذفها في أي وقت عبر hello@gypsuma.com أو واتساب.",
      },
    ],
  },
};
