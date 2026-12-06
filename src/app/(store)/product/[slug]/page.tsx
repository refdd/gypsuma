import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import { cache } from "react";
import { JsonLd } from "@/components/store/json-ld";
import { SwrFallback } from "@/components/providers/swr-fallback";
import { ProductDetail } from "@/components/store/product/product-detail";
import { CATALOG_KEYS, getAllProducts } from "@/lib/catalog-server";
import { buildProductJsonLd } from "@/lib/schema";
import { getSettingsSafe } from "@/lib/settings-server";
import { prisma } from "@/lib/db";
import { PRODUCT_INCLUDE, toProductDto } from "@/lib/serializers";
import { SITE_NAME } from "@/lib/seo";
import { stripHtml } from "@/lib/utils";

type Props = { params: Promise<{ slug: string }> };

// Cached (ISR) so crawlers get fast, static responses. Pages build on first
// visit, refresh hourly, and admin edits revalidate them immediately.
export const revalidate = 3600;

export async function generateStaticParams() {
  return [];
}

// DB errors throw rather than return null: a failed regeneration keeps
// serving the last good page instead of caching a 404 or an empty page.
const getProduct = cache(async (slug: string) => {
  const row = await prisma.product.findUnique({
    where: { slug },
    include: PRODUCT_INCLUDE,
  });
  // Inactive products 404 like missing ones.
  return row?.isActive ? toProductDto(row) : null;
});

/** Old links used the DB id — resolve it so they land on the slug URL. */
const getLegacySlug = cache(async (id: string) => {
  try {
    const row = await prisma.product.findUnique({
      where: { id },
      select: { slug: true, isActive: true },
    });
    return row?.isActive ? row.slug : null;
  } catch {
    return null;
  }
});

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProduct(slug);
  if (!product) {
    return {
      title: "Product not found",
      robots: { index: false, follow: false },
    };
  }

  const title = `${product.name.en} · ${product.name.ar}`;
  const description = stripHtml(product.desc.en);
  return {
    title,
    description,
    keywords: [
      product.name.en,
      product.name.ar,
      product.category.name.en,
      product.category.line === "frames" ? "framed wall art" : "handmade gypsum",
      SITE_NAME,
    ],
    alternates: { canonical: `/product/${product.slug}` },
    openGraph: {
      title: `${title} | ${SITE_NAME}`,
      description,
      url: `/product/${product.slug}`,
      images: [{ url: product.img, alt: product.name.en }],
    },
    twitter: {
      card: "summary_large_image",
      title: `${title} | ${SITE_NAME}`,
      description,
      images: [product.img],
    },
  };
}

export default async function ProductPage({ params }: Props) {
  const { slug } = await params;
  const product = await getProduct(slug);

  if (!product) {
    const legacySlug = await getLegacySlug(slug);
    if (legacySlug) permanentRedirect(`/product/${legacySlug}`);
    // Unknown slug: a real 404, not a random product (avoids soft-404s).
    notFound();
  }

  // The detail view also renders related pieces, so seed the full catalog.
  const [products, settings] = await Promise.all([
    getAllProducts(),
    getSettingsSafe(),
  ]);
  // The detail view reads the product from this list; an empty catalog means
  // the DB read failed, which must not be cached as a blank page.
  if (!products.some((p) => p.slug === product.slug)) {
    throw new Error(`Catalog unavailable while rendering ${slug}`);
  }
  const lang = settings.languages.default;

  return (
    <SwrFallback fallback={{ [CATALOG_KEYS.products]: products }}>
      <JsonLd data={buildProductJsonLd(product, settings, lang)} />
      <ProductDetail productSlug={slug} />
    </SwrFallback>
  );
}
