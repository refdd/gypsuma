"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Button from "@mui/material/Button";
import Chip from "@mui/material/Chip";
import Switch from "@mui/material/Switch";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import { mutate } from "swr";
import { ADMIN_PRODUCTS_KEY, useAdminProducts } from "@/hooks/use-products";
import { apiSend } from "@/lib/api-client";
import type { Product } from "@/lib/types";
import { formatPrice } from "@/lib/utils";
import { useToastStore } from "@/stores/toast-store";

const SOURCE_CHIP = {
  builtin: { label: "Built-in", bgcolor: "#F0E9DB", color: "#5B6688" },
  custom: { label: "Custom", bgcolor: "#EFE8D9", color: "#A97F2C" },
} as const;

function SourceChip({ builtin }: { builtin: boolean }) {
  const { label, ...sx } = SOURCE_CHIP[builtin ? "builtin" : "custom"];
  return <Chip label={label} size="small" sx={sx} />;
}

/** Active = visible and orderable on the storefront. */
function StatusSwitch({
  product,
  disabled,
  onToggle,
}: {
  product: Product;
  disabled: boolean;
  onToggle: (product: Product) => void;
}) {
  return (
    <label className="inline-flex cursor-pointer items-center gap-1">
      <Switch
        size="small"
        checked={product.isActive}
        disabled={disabled}
        onChange={() => onToggle(product)}
        slotProps={{ input: { "aria-label": `Show ${product.name.en} on the store` } }}
      />
      <span
        className={`text-[12.5px] font-medium ${
          product.isActive ? "text-[#2E7D4F]" : "text-[#99A2B8]"
        }`}
      >
        {product.isActive ? "Active" : "Inactive"}
      </span>
    </label>
  );
}

export function ProductsTable() {
  const router = useRouter();
  const products = useAdminProducts();
  const showToast = useToastStore((state) => state.showToast);
  const [toggling, setToggling] = useState<string | null>(null);

  const refresh = () =>
    Promise.all([mutate(ADMIN_PRODUCTS_KEY), mutate("/api/products")]);

  const handleToggle = async (product: Product) => {
    const isActive = !product.isActive;
    setToggling(product.slug);
    // Flip the row right away; the refresh below reconciles with the server.
    await mutate<Product[]>(
      ADMIN_PRODUCTS_KEY,
      (list) =>
        list?.map((p) => (p.slug === product.slug ? { ...p, isActive } : p)),
      { revalidate: false },
    );
    try {
      await apiSend(`/api/products/${product.slug}`, "PATCH", { isActive });
      showToast(isActive ? "Product is live on the store" : "Product hidden from the store");
    } catch (error) {
      showToast(error instanceof Error ? error.message : "Update failed");
    } finally {
      await refresh();
      setToggling(null);
    }
  };

  const handleDelete = async (slug: string) => {
    try {
      await apiSend(`/api/products/${slug}`, "DELETE");
      await refresh();
      showToast("Product deleted");
    } catch (error) {
      showToast(error instanceof Error ? error.message : "Delete failed");
    }
  };

  const actions = (product: Product) =>
    product.builtin ? (
      <span className="text-xs text-[#99A2B8]">Built-in</span>
    ) : (
      <div className="flex gap-1.5 md:justify-end">
        <Button
          size="small"
          variant="contained"
          disableElevation
          sx={{
            bgcolor: "#F2EBDC",
            color: "#242E52",
            "&:hover": { bgcolor: "#DDD4C2" },
          }}
          onClick={() => router.push(`/admin/products/${product.slug}/edit`)}
        >
          Edit
        </Button>
        <Button
          size="small"
          variant="outlined"
          color="error"
          sx={{ borderColor: "#DDD4C2" }}
          onClick={() => handleDelete(product.slug)}
        >
          Del
        </Button>
      </div>
    );

  return (
    <main>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-[26px] font-semibold sm:text-[34px]">
          Products
        </h1>
        <Button
          component={Link}
          href="/admin/products/new"
          variant="contained"
          disableElevation
          sx={{ px: 3, py: 1.4 }}
        >
          + New product
        </Button>
      </div>

      {/* Phone: one card per product — a 6-column table can't fit 360px. */}
      <div className="mt-5 flex flex-col gap-3 md:hidden">
        {products.map((product) => (
          <div
            key={product.slug}
            className="rounded-[18px] border border-line bg-paper p-4"
          >
            <div className="flex gap-3.5">
              <img
                src={product.img}
                alt={product.name.en}
                className={`h-16 w-16 shrink-0 rounded-[12px] bg-linen object-cover ${product.isActive ? "" : "opacity-40 grayscale"}`}
              />
              <div className="min-w-0 flex-1">
                <div className="text-[14.5px] font-medium leading-snug">
                  {product.name.en}
                </div>
                <div dir="rtl" className="text-start text-[12.5px] text-taupe">
                  {product.name.ar}
                </div>
                <div className="mt-1 truncate text-[12px] text-[#99A2B8]">
                  /{product.slug}
                </div>
              </div>
            </div>
            <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-sand pt-3 text-[13.5px]">
              <span className="font-semibold">
                {formatPrice(product.price, "en")}
              </span>
              <span className="text-coffee">{product.category.name.en}</span>
              <SourceChip builtin={product.builtin} />
              <StatusSwitch
                product={product}
                disabled={toggling === product.slug}
                onToggle={handleToggle}
              />
              <div className="ms-auto">{actions(product)}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Tablet and up: the full table. */}
      <TableContainer className="mt-6 hidden overflow-x-auto rounded-[20px] border border-line bg-paper md:block">
        <Table>
          <TableHead>
            <TableRow>
              <TableCell width={64} />
              <TableCell>Product</TableCell>
              <TableCell>Category</TableCell>
              <TableCell>Price</TableCell>
              <TableCell>Source</TableCell>
              <TableCell>Status</TableCell>
              <TableCell align="right">Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {products.map((product) => (
              <TableRow key={product.slug} hover>
                <TableCell>
                  <img
                    src={product.img}
                    alt={product.name.en}
                    className={`h-12 w-12 rounded-[10px] bg-linen object-cover ${product.isActive ? "" : "opacity-40 grayscale"}`}
                  />
                </TableCell>
                <TableCell>
                  <div className="text-[14.5px] font-medium">
                    {product.name.en}
                  </div>
                  <div
                    dir="rtl"
                    className="text-start text-[12.5px] text-taupe"
                  >
                    {product.name.ar}
                  </div>
                  <div className="text-[12px] text-[#99A2B8]">
                    /{product.slug}
                  </div>
                </TableCell>
                <TableCell sx={{ color: "#4A5578" }}>
                  {product.category.name.en}
                </TableCell>
                <TableCell sx={{ fontWeight: 600 }}>
                  {formatPrice(product.price, "en")}
                </TableCell>
                <TableCell>
                  <SourceChip builtin={product.builtin} />
                </TableCell>
                <TableCell>
                  <StatusSwitch
                    product={product}
                    disabled={toggling === product.slug}
                    onToggle={handleToggle}
                  />
                </TableCell>
                <TableCell align="right">{actions(product)}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    </main>
  );
}
