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

  return (
    <main>
      <div className="flex flex-wrap items-center justify-between gap-4.5">
        <h1 className="font-display text-[34px] font-semibold">Categories</h1>
        <Button
          variant="contained"
          disableElevation
          sx={{ px: 3, py: 1.4 }}
          onClick={openCreate}
        >
          + New category
        </Button>
      </div>

      <TableContainer className="mt-6 overflow-hidden rounded-[20px] border border-line bg-paper">
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Name (English)</TableCell>
              <TableCell>Name (Arabic)</TableCell>
              <TableCell>Products</TableCell>
              <TableCell>Source</TableCell>
              <TableCell align="right">Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {categories.map((category) => (
              <TableRow key={category.id} hover>
                <TableCell sx={{ fontWeight: 500 }}>
                  {category.name.en}
                </TableCell>
                <TableCell>
                  <span dir="rtl" className="block text-start">
                    {category.name.ar}
                  </span>
                </TableCell>
                <TableCell>{category.productCount}</TableCell>
                <TableCell>
                  {category.builtin ? (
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
                      onClick={() => openEdit(category)}
                    >
                      Edit
                    </Button>
                    <Button
                      size="small"
                      variant="outlined"
                      color="error"
                      sx={{ borderColor: "#E0D5C5" }}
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
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      <div className="mt-3 text-[13px] text-stone">
        Categories with products can&apos;t be deleted — move or delete their
        products first.
      </div>

      <CategoryDialog
        open={dialogOpen}
        category={editing}
        onClose={() => setDialogOpen(false)}
      />
    </main>
  );
}
