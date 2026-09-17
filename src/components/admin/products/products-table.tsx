"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import Button from "@mui/material/Button";
import Chip from "@mui/material/Chip";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import { mutate } from "swr";
import { useAllProducts } from "@/hooks/use-products";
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

export function ProductsTable() {
  const router = useRouter();
  const products = useAllProducts();
  const showToast = useToastStore((state) => state.showToast);

  const handleDelete = async (slug: string) => {
    try {
      await apiSend(`/api/products/${slug}`, "DELETE");
      await mutate("/api/products");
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
                className="h-16 w-16 shrink-0 rounded-[12px] bg-linen object-cover"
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
                    className="h-12 w-12 rounded-[10px] bg-linen object-cover"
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
                <TableCell align="right">{actions(product)}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    </main>
  );
}
