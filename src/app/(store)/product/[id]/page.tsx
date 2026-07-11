import type { Metadata } from "next";
import { cache } from "react";
import { ProductDetail } from "@/components/store/product/product-detail";
import { prisma } from "@/lib/db";
import { toProductDto } from "@/lib/serializers";
import { SITE_NAME, SITE_URL } from "@/lib/seo";
import { stripHtml } from "@/lib/utils";

type Props = { params: Promise<{ id: string }> };

const getProduct = cache(async (id: string) => {
  try {
    const row = await prisma.product.findUnique({
      where: { id },
      include: { category: true },
    });
    return row ? toProductDto(row) : null;
  } catch {
    return null;
  }
});

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const product = await getProduct(id);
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
    alternates: { canonical: `/product/${product.id}` },
    openGraph: {
      title: `${title} | ${SITE_NAME}`,
      description,
      url: `/product/${product.id}`,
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
  const { id } = await params;
  const product = await getProduct(id);

  const jsonLd = product
    ? {
        "@context": "https://schema.org",
        "@type": "Product",
        name: product.name.en,
        alternateName: product.name.ar,
        description: stripHtml(product.desc.en),
        image: product.img.startsWith("http")
          ? product.img
          : `${SITE_URL}${product.img}`,
        url: `${SITE_URL}/product/${product.id}`,
        category: product.category.name.en,
        brand: { "@type": "Brand", name: SITE_NAME },
        offers: {
          "@type": "Offer",
          price: product.price,
          priceCurrency: "EGP",
          availability: "https://schema.org/InStock",
          url: `${SITE_URL}/product/${product.id}`,
        },
      }
    : null;

  return (
    <>
      {jsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      )}
      <ProductDetail productId={id} />
    </>
  );
}
