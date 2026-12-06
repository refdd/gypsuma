import { phoneHref, socialLinks } from "@/lib/settings";
import type {
  Lang,
  Post,
  PostSummary,
  Product,
  StoreSettings,
} from "@/lib/types";
import { stripHtml } from "@/lib/utils";
import {
  LOGO_IMAGE,
  OG_IMAGE,
  SITE_DESCRIPTION,
  SITE_NAME,
  SITE_TITLE,
  SITE_URL,
} from "@/lib/seo";

/**
 * JSON-LD builders for every page type, validated against Google's
 * structured-data requirements. Node `@id`s are stable so pages can reference
 * the shared Organization and WebSite instead of repeating them.
 */

export const ORG_ID = `${SITE_URL}/#organization`;
export const WEBSITE_ID = `${SITE_URL}/#website`;

/** Absolute URL for an image path that may already be absolute (Cloudinary). */
export function absoluteImage(path: string): string {
  return path.startsWith("http") ? path : `${SITE_URL}${path}`;
}

/** Wraps nodes in a @graph document ready for a <script> tag. */
export function graph(nodes: object[]) {
  return { "@context": "https://schema.org", "@graph": nodes };
}

function organizationNode(settings: StoreSettings) {
  const telephone = phoneHref(settings).replace(/^tel:/, "");
  const languages = (["en", "ar"] as const).filter(
    (lang) => settings.languages.enabled[lang],
  );
  return {
    // OnlineStore is a more specific Organization — it tells Google this is a
    // shop, which is what merchant listings look for.
    "@type": "OnlineStore",
    "@id": ORG_ID,
    name: SITE_NAME,
    url: SITE_URL,
    logo: {
      "@type": "ImageObject",
      "@id": `${SITE_URL}/#logo`,
      url: `${SITE_URL}${LOGO_IMAGE}`,
      width: 512,
      height: 512,
      caption: SITE_NAME,
    },
    image: { "@id": `${SITE_URL}/#logo` },
    description: SITE_DESCRIPTION,
    ...(settings.contact.email && { email: settings.contact.email }),
    ...(telephone && { telephone }),
    sameAs: socialLinks(settings).map((s) => s.href),
    address: {
      "@type": "PostalAddress",
      addressLocality: "Cairo",
      addressRegion: "Cairo",
      addressCountry: "EG",
    },
    areaServed: { "@type": "Country", name: "Egypt" },
    currenciesAccepted: "EGP",
    paymentAccepted: "Cash on delivery",
    contactPoint: {
      "@type": "ContactPoint",
      ...(telephone && { telephone }),
      ...(settings.contact.email && { email: settings.contact.email }),
      contactType: "customer service",
      availableLanguage: languages,
      areaServed: "EG",
    },
  };
}

function websiteNode(settings: StoreSettings) {
  const languages = (["en", "ar"] as const).filter(
    (lang) => settings.languages.enabled[lang],
  );
  return {
    "@type": "WebSite",
    "@id": WEBSITE_ID,
    name: SITE_NAME,
    alternateName: "جيبسوما",
    url: SITE_URL,
    description: SITE_DESCRIPTION,
    publisher: { "@id": ORG_ID },
    inLanguage: languages,
    // Lets Google show a search box for the site in results.
    potentialAction: {
      "@type": "SearchAction",
      target: {
        "@type": "EntryPoint",
        urlTemplate: `${SITE_URL}/shop?q={search_term_string}`,
      },
      "query-input": "required name=search_term_string",
    },
  };
}

/** Organization + WebSite, rendered once in the root layout. */
export function buildSiteJsonLd(settings: StoreSettings) {
  return graph([organizationNode(settings), websiteNode(settings)]);
}

interface Crumb {
  name: string;
  /** Path relative to the site root, e.g. "/shop". Omit on the last crumb. */
  path?: string;
}

/** BreadcrumbList — gives results a path instead of a bare URL. */
export function breadcrumbNode(crumbs: Crumb[], pageUrl: string) {
  return {
    "@type": "BreadcrumbList",
    "@id": `${pageUrl}#breadcrumb`,
    itemListElement: crumbs.map((crumb, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: crumb.name,
      ...(crumb.path ? { item: `${SITE_URL}${crumb.path}` } : {}),
    })),
  };
}

/** The WebPage node every page shares, tying it to the site and breadcrumb. */
function webPageNode(opts: {
  url: string;
  name: string;
  description: string;
  lang: Lang;
  hasBreadcrumb?: boolean;
  image?: string;
  type?: string;
}) {
  return {
    "@type": opts.type ?? "WebPage",
    "@id": `${opts.url}#webpage`,
    url: opts.url,
    name: opts.name,
    description: opts.description,
    isPartOf: { "@id": WEBSITE_ID },
    about: { "@id": ORG_ID },
    inLanguage: opts.lang,
    ...(opts.image && {
      primaryImageOfPage: { "@type": "ImageObject", url: opts.image },
    }),
    ...(opts.hasBreadcrumb && {
      breadcrumb: { "@id": `${opts.url}#breadcrumb` },
    }),
  };
}

/**
 * Product page: Product + Offer with shipping and return policy, plus the
 * breadcrumb trail. Google's merchant listings read the policy fields, so
 * they come from the live store settings rather than being hardcoded.
 */
export function buildProductJsonLd(
  product: Product,
  settings: StoreSettings,
  lang: Lang,
) {
  const url = `${SITE_URL}/product/${product.slug}`;
  const description =
    stripHtml(product.desc.en) ||
    stripHtml(product.desc.ar) ||
    SITE_DESCRIPTION;
  const image = absoluteImage(product.img);
  // Google prefers several images per product; the main photo leads.
  const images = [
    image,
    ...product.gallery
      .filter((src) => src && src !== product.img)
      .map(absoluteImage),
  ];
  const { fee, freeEnabled, freeThreshold, enabled } = settings.delivery;

  const shippingDetails = {
    "@type": "OfferShippingDetails",
    shippingRate: {
      "@type": "MonetaryAmount",
      // Free-delivery threshold makes the real rate conditional; advertise the
      // standard fee, which is what a shopper pays below the threshold.
      value: freeEnabled && freeThreshold === 0 ? 0 : fee,
      currency: "EGP",
    },
    shippingDestination: {
      "@type": "DefinedRegion",
      addressCountry: "EG",
    },
    deliveryTime: {
      "@type": "ShippingDeliveryTime",
      handlingTime: {
        "@type": "QuantitativeValue",
        minValue: 1,
        maxValue: 3,
        unitCode: "DAY",
      },
      transitTime: {
        "@type": "QuantitativeValue",
        minValue: 2,
        maxValue: 5,
        unitCode: "DAY",
      },
    },
  };

  const productNode = {
    "@type": "Product",
    "@id": `${url}#product`,
    name: product.name.en,
    alternateName: product.name.ar,
    description,
    image: images,
    url,
    sku: product.slug,
    category: product.category.name.en,
    brand: { "@type": "Brand", name: SITE_NAME },
    manufacturer: { "@id": ORG_ID },
    material:
      product.specs.material.en ||
      (product.category.line === "frames" ? "Framed wall art" : "Gypsum"),
    isFamilyFriendly: true,
    offers: {
      // Several sizes at different prices → a price range (AggregateOffer
      // is an Offer, so the shipping/return fields below still apply).
      ...priceFields(product),
      "@id": `${url}#offer`,
      url,
      priceCurrency: "EGP",
      availability: enabled
        ? "https://schema.org/InStock"
        : "https://schema.org/OutOfStock",
      itemCondition: "https://schema.org/NewCondition",
      // Made to order, so quote a price valid for the coming year.
      priceValidUntil: priceValidUntil(),
      seller: { "@id": ORG_ID },
      shippingDetails,
      hasMerchantReturnPolicy: {
        "@type": "MerchantReturnPolicy",
        applicableCountry: "EG",
        returnPolicyCategory:
          "https://schema.org/MerchantReturnFiniteReturnWindow",
        merchantReturnDays: 14,
        returnMethod: "https://schema.org/ReturnByMail",
        returnFees: "https://schema.org/ReturnShippingFees",
      },
    },
  };

  const crumbs = breadcrumbNode(
    [
      { name: lang === "ar" ? "الرئيسية" : "Home", path: "/" },
      { name: lang === "ar" ? "المتجر" : "Shop", path: "/shop" },
      { name: product.name[lang] },
    ],
    url,
  );

  return graph([
    productNode,
    crumbs,
    webPageNode({
      url,
      name: product.name.en,
      description,
      lang,
      image,
      hasBreadcrumb: true,
      type: "ItemPage",
    }),
  ]);
}

function priceFields(product: Product) {
  const prices = product.variants.map((v) => v.price);
  if (prices.length > 1 && new Set(prices).size > 1) {
    return {
      "@type": "AggregateOffer",
      lowPrice: Math.min(...prices),
      highPrice: Math.max(...prices),
      offerCount: prices.length,
    };
  }
  return { "@type": "Offer", price: prices[0] ?? product.price };
}

/** One year out, which is how long a made-to-order price is quoted for. */
function priceValidUntil(): string {
  const date = new Date();
  date.setFullYear(date.getFullYear() + 1);
  return date.toISOString().slice(0, 10);
}

/** Blog post page: BlogPosting with the dates Google requires, + breadcrumb. */
export function buildPostJsonLd(post: Post, lang: Lang) {
  const url = `${SITE_URL}/blog/${post.slug}`;
  const description = post.excerpt.en || post.excerpt.ar || SITE_DESCRIPTION;
  const image = absoluteImage(post.img);
  const body = post.paras.en.length ? post.paras.en : post.paras.ar;
  const wordCount = body
    .map(stripHtml)
    .join(" ")
    .split(/\s+/)
    .filter(Boolean).length;

  const postNode = {
    "@type": "BlogPosting",
    "@id": `${url}#article`,
    headline: post.title.en.slice(0, 110),
    alternativeHeadline: post.title.ar,
    description,
    image: [image],
    url,
    mainEntityOfPage: { "@id": `${url}#webpage` },
    datePublished: post.publishedAt,
    dateModified: post.updatedAt,
    author: { "@id": ORG_ID },
    publisher: { "@id": ORG_ID },
    articleSection: post.tag.en,
    inLanguage: lang,
    ...(wordCount > 0 && { wordCount }),
    isAccessibleForFree: true,
  };

  const crumbs = breadcrumbNode(
    [
      { name: lang === "ar" ? "الرئيسية" : "Home", path: "/" },
      { name: lang === "ar" ? "المدونة" : "Blog", path: "/blog" },
      { name: post.title[lang] },
    ],
    url,
  );

  return graph([
    postNode,
    crumbs,
    webPageNode({
      url,
      name: post.title.en,
      description,
      lang,
      image,
      hasBreadcrumb: true,
    }),
  ]);
}

/** Shop listing: ItemList of the products, so Google sees the catalog. */
export function buildShopJsonLd(products: Product[], lang: Lang) {
  const url = `${SITE_URL}/shop`;
  const description =
    "Browse the Gypsuma collection — hand-cast gypsum décor and framed wall art.";

  const list = {
    "@type": "ItemList",
    "@id": `${url}#itemlist`,
    name: lang === "ar" ? "كل القطع" : "All pieces",
    numberOfItems: products.length,
    itemListElement: products.slice(0, 50).map((product, i) => ({
      "@type": "ListItem",
      position: i + 1,
      url: `${SITE_URL}/product/${product.slug}`,
      name: product.name[lang],
    })),
  };

  const crumbs = breadcrumbNode(
    [
      { name: lang === "ar" ? "الرئيسية" : "Home", path: "/" },
      { name: lang === "ar" ? "المتجر" : "Shop" },
    ],
    url,
  );

  return graph([
    list,
    crumbs,
    webPageNode({
      url,
      name: "Shop Gypsum Décor & Frames",
      description,
      lang,
      hasBreadcrumb: true,
      type: "CollectionPage",
    }),
  ]);
}

/** Blog index: Blog node listing the posts. */
export function buildBlogJsonLd(posts: PostSummary[], lang: Lang) {
  const url = `${SITE_URL}/blog`;
  const description =
    "Workshop stories, styling ideas and care guides for handmade gypsum décor.";

  const blog = {
    "@type": "Blog",
    "@id": `${url}#blog`,
    name: "The Gypsuma Journal",
    description,
    url,
    publisher: { "@id": ORG_ID },
    inLanguage: lang,
    blogPost: posts.slice(0, 50).map((post) => ({
      "@type": "BlogPosting",
      "@id": `${SITE_URL}/blog/${post.slug}#article`,
      headline: post.title[lang].slice(0, 110),
      url: `${SITE_URL}/blog/${post.slug}`,
      image: [absoluteImage(post.img)],
      datePublished: post.publishedAt,
      dateModified: post.updatedAt,
      author: { "@id": ORG_ID },
      publisher: { "@id": ORG_ID },
    })),
  };

  const crumbs = breadcrumbNode(
    [
      { name: lang === "ar" ? "الرئيسية" : "Home", path: "/" },
      { name: lang === "ar" ? "المدونة" : "Blog" },
    ],
    url,
  );

  return graph([
    blog,
    crumbs,
    webPageNode({
      url,
      name: "The Gypsuma Journal",
      description,
      lang,
      hasBreadcrumb: true,
      type: "CollectionPage",
    }),
  ]);
}

/** Contact page: ContactPage pointing at the shared Organization node. */
export function buildContactJsonLd(lang: Lang) {
  const url = `${SITE_URL}/contact`;
  const description =
    "Talk to Gypsuma about custom orders, wholesale or any question.";
  const crumbs = breadcrumbNode(
    [
      { name: lang === "ar" ? "الرئيسية" : "Home", path: "/" },
      { name: lang === "ar" ? "تواصل معنا" : "Contact" },
    ],
    url,
  );

  return graph([
    crumbs,
    {
      ...webPageNode({
        url,
        name: "Contact Gypsuma",
        description,
        lang,
        hasBreadcrumb: true,
        type: "ContactPage",
      }),
      mainEntity: { "@id": ORG_ID },
    },
  ]);
}

/** About page: AboutPage describing the studio. */
export function buildAboutJsonLd(lang: Lang) {
  const url = `${SITE_URL}/about`;
  const description =
    "Gypsuma is a small gypsum and frames studio in Cairo: hand-cast gypsum décor and framed wall art.";
  const crumbs = breadcrumbNode(
    [
      { name: lang === "ar" ? "الرئيسية" : "Home", path: "/" },
      { name: lang === "ar" ? "من نحن" : "About" },
    ],
    url,
  );

  return graph([
    crumbs,
    {
      ...webPageNode({
        url,
        name: "About Gypsuma",
        description,
        lang,
        hasBreadcrumb: true,
        type: "AboutPage",
      }),
      mainEntity: { "@id": ORG_ID },
    },
  ]);
}

/** Terms and Privacy: plain WebPage + breadcrumb. */
export function buildLegalJsonLd(opts: {
  path: "/terms" | "/privacy";
  name: string;
  description: string;
  crumbLabel: string;
  lang: Lang;
}) {
  const url = `${SITE_URL}${opts.path}`;
  const crumbs = breadcrumbNode(
    [
      { name: opts.lang === "ar" ? "الرئيسية" : "Home", path: "/" },
      { name: opts.crumbLabel },
    ],
    url,
  );

  return graph([
    crumbs,
    webPageNode({
      url,
      name: opts.name,
      description: opts.description,
      lang: opts.lang,
      hasBreadcrumb: true,
    }),
  ]);
}

/** Home page: WebPage tied to the store, plus the featured products. */
export function buildHomeJsonLd(featured: Product[], lang: Lang) {
  const nodes: object[] = [
    webPageNode({
      url: `${SITE_URL}/`,
      name: SITE_TITLE,
      description: SITE_DESCRIPTION,
      lang,
      image: `${SITE_URL}${OG_IMAGE}`,
    }),
  ];

  if (featured.length > 0) {
    nodes.push({
      "@type": "ItemList",
      "@id": `${SITE_URL}/#featured`,
      name: lang === "ar" ? "القطع الأكثر حبًا" : "Most loved pieces",
      numberOfItems: featured.length,
      itemListElement: featured.map((product, i) => ({
        "@type": "ListItem",
        position: i + 1,
        url: `${SITE_URL}/product/${product.slug}`,
        name: product.name[lang],
      })),
    });
  }

  return graph(nodes);
}
