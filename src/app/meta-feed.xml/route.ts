import { CURRENCY } from "@/lib/analytics";
import { prisma } from "@/lib/db";
import { SITE_DESCRIPTION, SITE_NAME, SITE_URL } from "@/lib/seo";
import { getSettingsSafe } from "@/lib/settings-server";

/**
 * Product catalog feed for Meta Commerce Manager (RSS 2.0 + Google `g:` fields).
 * Lives outside /api because robots.txt disallows /api for crawlers.
 * Refreshed hourly so catalog edits reach Meta without a redeploy.
 */
export const revalidate = 3600;

function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

/** Built-in products store site-relative paths; Meta needs absolute URLs. */
function absoluteUrl(path: string): string {
  return /^https?:\/\//.test(path) ? path : `${SITE_URL}${path.startsWith("/") ? "" : "/"}${path}`;
}

const HTML_ENTITIES: Record<string, string> = {
  amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " ",
  mdash: "—", ndash: "–", hellip: "…", rsquo: "’", lsquo: "‘", rdquo: "”", ldquo: "“",
};

/** Descriptions may contain admin-entered HTML — Meta wants plain text. */
function plainText(value: string): string {
  return value
    .replace(/<[^>]*>/g, " ")
    .replace(/&#(\d+);/g, (_, code) => String.fromCodePoint(Number(code)))
    .replace(/&#x([0-9a-f]+);/gi, (_, code) => String.fromCodePoint(parseInt(code, 16)))
    .replace(/&([a-z]+);/gi, (match, name) => HTML_ENTITIES[name.toLowerCase()] ?? match)
    .replace(/\s+/g, " ")
    .trim();
}

function tag(name: string, value: string): string {
  return `      <g:${name}>${escapeXml(value)}</g:${name}>`;
}

export async function GET() {
  const [products, settings] = await Promise.all([
    prisma.product.findMany({
      where: { isActive: true },
      orderBy: { createdAt: "asc" },
      include: { category: true },
    }),
    getSettingsSafe(),
  ]);
  const ar = settings.languages.default === "ar";

  const items = products.map((p) => {
    const title = ar ? p.nameAr || p.nameEn : p.nameEn || p.nameAr;
    const description =
      plainText(ar ? p.descAr || p.descEn : p.descEn || p.descAr) || title;
    const lines = [
      // Must match the content_ids the pixel sends — the site uses the slug.
      tag("id", p.slug),
      tag("title", title),
      tag("description", description),
      tag("link", `${SITE_URL}/product/${p.slug}`),
      tag("image_link", absoluteUrl(p.img)),
      ...p.gallery.slice(0, 10).map((img) => tag("additional_image_link", absoluteUrl(img))),
      tag("brand", SITE_NAME),
      tag("condition", "new"),
      tag("availability", "in stock"),
      tag("price", `${p.price.toFixed(2)} ${CURRENCY}`),
      tag("product_type", ar ? p.category.nameAr : p.category.nameEn),
    ];
    return `    <item>\n${lines.join("\n")}\n    </item>`;
  });

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss xmlns:g="http://base.google.com/ns/1.0" version="2.0">
  <channel>
    <title>${escapeXml(`${SITE_NAME} Products`)}</title>
    <link>${SITE_URL}</link>
    <description>${escapeXml(SITE_DESCRIPTION)}</description>
${items.join("\n")}
  </channel>
</rss>
`;

  return new Response(xml, {
    headers: { "Content-Type": "application/xml; charset=utf-8" },
  });
}
