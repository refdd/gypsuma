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
import { formatPrice } from "@/lib/utils";
import { useToastStore } from "@/stores/toast-store";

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

  return (
    <main>
      <div className="flex flex-wrap items-center justify-between gap-4.5">
        <h1 className="font-display text-[34px] font-semibold">Products</h1>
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

      <TableContainer className="mt-6 overflow-hidden rounded-[20px] border border-line bg-paper">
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
                  <div dir="rtl" className="text-start text-[12.5px] text-taupe">
                    {product.name.ar}
                  </div>
                  <div className="text-[12px] text-[#B9AC9A]">/{product.slug}</div>
                </TableCell>
                <TableCell sx={{ color: "#5B5247" }}>
                  {product.category.name.en}
                </TableCell>
                <TableCell sx={{ fontWeight: 600 }}>
                  {formatPrice(product.price, "en")}
                </TableCell>
                <TableCell>
                  {product.builtin ? (
                    <Chip
                      label="Built-in"
                      size="small"
                      sx={{ bgcolor: "#EFE7DB", color: "#6E6357" }}
                    />
                  ) : (
                    <Chip
                      label="Custom"
                      size="small"
                      sx={{ bgcolor: "#F0DCCE", color: "#9A4F28" }}
                    />
                  )}
                </TableCell>
                <TableCell align="right">
                  {product.builtin ? (
                    <span className="text-xs text-[#B9AC9A]">Built-in</span>
                  ) : (
                    <div className="flex justify-end gap-1.5">
                      <Button
                        size="small"
                        variant="contained"
                        disableElevation
                        sx={{
                          bgcolor: "#F0E7D9",
                          color: "#221E1A",
                          "&:hover": { bgcolor: "#E2D2BC" },
                        }}
                        onClick={() =>
                          router.push(`/admin/products/${product.slug}/edit`)
                        }
                      >
                        Edit
                      </Button>
                      <Button
                        size="small"
                        variant="outlined"
                        color="error"
                        sx={{ borderColor: "#E0D5C5" }}
                        onClick={() => handleDelete(product.slug)}
                      >
                        Del
                      </Button>
                    </div>
                  )}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    </main>
  );
}
