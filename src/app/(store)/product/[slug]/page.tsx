import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import { cache } from "react";
import { SwrFallback } from "@/components/providers/swr-fallback";
import { ProductDetail } from "@/components/store/product/product-detail";
import { CATALOG_KEYS, getAllProducts } from "@/lib/catalog-server";
import { prisma } from "@/lib/db";
import { toProductDto } from "@/lib/serializers";
import { SITE_NAME, SITE_URL } from "@/lib/seo";
import { stripHtml } from "@/lib/utils";

type Props = { params: Promise<{ slug: string }> };

const getProduct = cache(async (slug: string) => {
  try {
    const row = await prisma.product.findUnique({
      where: { slug },
      include: { category: true },
    });
    return row ? toProductDto(row) : null;
  } catch {
    return null;
  }
});

/** Old links used the DB id — resolve it so they land on the slug URL. */
const getLegacySlug = cache(async (id: string) => {
  try {
    const row = await prisma.product.findUnique({
      where: { id },
      select: { slug: true },
    });
    return row?.slug ?? null;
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
      "handmade gypsum",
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
  const products = await getAllProducts();

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name.en,
    alternateName: product.name.ar,
    description: stripHtml(product.desc.en),
    image: product.img.startsWith("http")
      ? product.img
      : `${SITE_URL}${product.img}`,
    url: `${SITE_URL}/product/${product.slug}`,
    category: product.category.name.en,
    brand: { "@type": "Brand", name: SITE_NAME },
    offers: {
      "@type": "Offer",
      price: product.price,
      priceCurrency: "EGP",
      availability: "https://schema.org/InStock",
      url: `${SITE_URL}/product/${product.slug}`,
    },
  };

  return (
    <SwrFallback fallback={{ [CATALOG_KEYS.products]: products }}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <ProductDetail productSlug={slug} />
    </SwrFallback>
  );
}
