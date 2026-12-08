"use client";

import { useState } from "react";
import Button from "@mui/material/Button";
import Chip from "@mui/material/Chip";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import { mutate } from "swr";
import { useCategories } from "@/hooks/use-products";
import { apiSend } from "@/lib/api-client";
import type { Category } from "@/lib/types";
import { useToastStore } from "@/stores/toast-store";
import { CategoryDialog } from "./category-dialog";

export function CategoriesContent() {
  const categories = useCategories();
  const showToast = useToastStore((state) => state.showToast);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<Category | null>(null);

  const openCreate = () => {
    setEditing(null);
    setDialogOpen(true);
  };
  const openEdit = (category: Category) => {
    setEditing(category);
    setDialogOpen(true);
  };

  const handleDelete = async (category: Category) => {
    try {
      await apiSend(`/api/categories/${category.id}`, "DELETE");
      await mutate("/api/categories");
      showToast("Category deleted");
    } catch (error) {
      showToast(error instanceof Error ? error.message : "Delete failed");
    }
  };

  const sourceChip = (builtin: boolean) =>
    builtin ? (
      <Chip
        label="Built-in"
        size="small"
        sx={{ bgcolor: "#F0E9DB", color: "#5B6688" }}
      />
    ) : (
      <Chip
        label="Custom"
        size="small"
        sx={{ bgcolor: "#EFE8D9", color: "#A97F2C" }}
      />
    );

  const lineChip = (category: Category) =>
    category.line === "frames" ? (
      <Chip
        label="Frames"
        size="small"
        sx={{ bgcolor: "#2a2622", color: "#FAF7F0" }}
      />
    ) : (
      <Chip
        label="Gypsum"
        size="small"
        sx={{ bgcolor: "#F2E6C8", color: "#7A5A1A" }}
      />
    );

  const thumb = (category: Category) =>
    category.img ? (
      <img
        src={category.img}
        alt=""
        className="h-10 w-10 shrink-0 rounded-[10px] object-cover"
      />
    ) : (
      <div
        title="No homepage card photo"
        className="h-10 w-10 shrink-0 rounded-[10px] border border-dashed border-line-warm"
      />
    );

  const actions = (category: Category) => (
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
        onClick={() => openEdit(category)}
      >
        Edit
      </Button>
      <Button
        size="small"
        variant="outlined"
        color="error"
        sx={{ borderColor: "#DDD4C2" }}
        disabled={category.productCount > 0}
        title={
          category.productCount > 0
            ? "Move its products to another category first"
            : undefined
        }
        onClick={() => handleDelete(category)}
      >
        Del
      </Button>
    </div>
  );

  return (
    <main>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-[26px] font-semibold sm:text-[34px]">
          Categories
        </h1>
        <Button
          variant="contained"
          disableElevation
          sx={{ px: 3, py: 1.4 }}
          onClick={openCreate}
        >
          + New category
        </Button>
      </div>

      {/* Phone: one card per category. */}
      <div className="mt-5 flex flex-col gap-3 md:hidden">
        {categories.map((category) => (
          <div
            key={category.id}
            className="rounded-[18px] border border-line bg-paper p-4"
          >
            <div className="flex items-center gap-3">
              {thumb(category)}
              <div className="min-w-0 flex-1">
                <div className="text-[15px] font-medium">{category.name.en}</div>
                <div dir="rtl" className="text-start text-[13px] text-taupe">
                  {category.name.ar}
                </div>
              </div>
              {lineChip(category)}
            </div>
            <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-sand pt-3 text-[13.5px]">
              <span className="text-coffee">
                {category.productCount} product
                {category.productCount === 1 ? "" : "s"}
              </span>
              {sourceChip(category.builtin)}
              <div className="ms-auto">{actions(category)}</div>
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
              <TableCell>Name (English)</TableCell>
              <TableCell>Name (Arabic)</TableCell>
              <TableCell>Line</TableCell>
              <TableCell>Order</TableCell>
              <TableCell>Products</TableCell>
              <TableCell>Source</TableCell>
              <TableCell align="right">Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {categories.map((category) => (
              <TableRow key={category.id} hover>
                <TableCell>{thumb(category)}</TableCell>
                <TableCell sx={{ fontWeight: 500 }}>
                  {category.name.en}
                </TableCell>
                <TableCell>
                  <span dir="rtl" className="block text-start">
                    {category.name.ar}
                  </span>
                </TableCell>
                <TableCell>{lineChip(category)}</TableCell>
                <TableCell>{category.sortOrder}</TableCell>
                <TableCell>{category.productCount}</TableCell>
                <TableCell>{sourceChip(category.builtin)}</TableCell>
                <TableCell align="right">{actions(category)}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      <div className="mt-3 text-[13px] text-stone">
        Categories with products can&apos;t be deleted — move or delete their
        products first. Categories with a card photo appear on the homepage.
      </div>

      <CategoryDialog
        open={dialogOpen}
        category={editing}
        onClose={() => setDialogOpen(false)}
      />
    </main>
  );
}
