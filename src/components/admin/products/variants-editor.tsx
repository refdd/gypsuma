"use client";

import {
  useFieldArray,
  useWatch,
  type Control,
  type FieldErrors,
  type UseFormRegister,
} from "react-hook-form";
import Button from "@mui/material/Button";
import IconButton from "@mui/material/IconButton";
import InputAdornment from "@mui/material/InputAdornment";
import TextField from "@mui/material/TextField";
import type { ProductFormValues } from "@/lib/validation";

interface VariantsEditorProps {
  control: Control<ProductFormValues>;
  register: UseFormRegister<ProductFormValues>;
  errors: FieldErrors<ProductFormValues>;
  /** Frames get frame-style placeholders ("60 × 90 cm"). */
  isFrame: boolean;
}

/**
 * Size rows for a product with several sizes/options, each with its own
 * price. Row order is the order shoppers see; the cheapest price becomes the
 * "from" price on cards.
 */
export function VariantsEditor({
  control,
  register,
  errors,
  isFrame,
}: VariantsEditorProps) {
  const { fields, append, remove, move } = useFieldArray({
    control,
    name: "variants",
    keyName: "key",
  });
  const rows = useWatch({ control, name: "variants" }) ?? [];
  const prices = rows
    .map((r) => r?.price)
    .filter((p): p is number => typeof p === "number" && p > 0);
  const from = prices.length ? Math.min(...prices) : null;

  const addRow = () =>
    append(
      { labelEn: "", labelAr: "", price: Number.NaN },
      { shouldFocus: true },
    );

  return (
    <div>
      {fields.length > 0 && (
        <div className="mb-2 hidden grid-cols-[28px_1fr_1fr_150px_76px] gap-2.5 px-1 text-[12px] font-medium uppercase tracking-[0.08em] text-taupe sm:grid">
          <span />
          <span>Size (English) *</span>
          <span>Size (Arabic)</span>
          <span>Price (EGP) *</span>
          <span />
        </div>
      )}

      <div className="flex flex-col gap-2.5">
        {fields.map((field, i) => {
          const rowErrors = errors.variants?.[i];
          return (
            <div
              key={field.key}
              className="grid grid-cols-[28px_1fr] items-start gap-2.5 rounded-[14px] border border-line bg-cream p-2.5 sm:grid-cols-[28px_1fr_1fr_150px_76px] sm:border-0 sm:bg-transparent sm:p-0"
            >
              <span className="flex h-10 items-center justify-center text-[13px] font-semibold text-taupe">
                {i + 1}
              </span>
              <TextField
                size="small"
                placeholder={isFrame ? "60 × 90 cm" : "Large"}
                aria-label={`Size ${i + 1} English label`}
                error={Boolean(rowErrors?.labelEn)}
                helperText={rowErrors?.labelEn?.message}
                {...register(`variants.${i}.labelEn`)}
              />
              <TextField
                size="small"
                placeholder={isFrame ? "٦٠ × ٩٠ سم" : "كبير"}
                aria-label={`Size ${i + 1} Arabic label`}
                slotProps={{ htmlInput: { dir: "rtl" } }}
                className="col-start-2 sm:col-start-auto"
                {...register(`variants.${i}.labelAr`)}
              />
              <TextField
                size="small"
                placeholder="950"
                aria-label={`Size ${i + 1} price`}
                className="col-start-2 sm:col-start-auto"
                error={Boolean(rowErrors?.price)}
                helperText={rowErrors?.price?.message}
                slotProps={{
                  htmlInput: { inputMode: "numeric" },
                  input: {
                    endAdornment: (
                      <InputAdornment position="end">EGP</InputAdornment>
                    ),
                  },
                }}
                {...register(`variants.${i}.price`, { valueAsNumber: true })}
              />
              <div className="col-start-2 flex items-center gap-0.5 sm:col-start-auto">
                <IconButton
                  size="small"
                  aria-label="Move up"
                  disabled={i === 0}
                  onClick={() => move(i, i - 1)}
                >
                  <span className="text-[12px]">▲</span>
                </IconButton>
                <IconButton
                  size="small"
                  aria-label="Move down"
                  disabled={i === fields.length - 1}
                  onClick={() => move(i, i + 1)}
                >
                  <span className="text-[12px]">▼</span>
                </IconButton>
                <IconButton
                  size="small"
                  aria-label="Remove size"
                  onClick={() => remove(i)}
                  sx={{ color: "#B3412E" }}
                >
                  <span className="text-[16px] leading-none">×</span>
                </IconButton>
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-3">
        <Button variant="outlined" onClick={addRow} sx={{ borderStyle: "dashed" }}>
          + Add size
        </Button>
        {from !== null && fields.length > 1 && (
          <span className="text-[12.5px] text-taupe">
            Cards will show “From {from.toLocaleString("en")} EGP”.
          </span>
        )}
      </div>
      {typeof errors.variants?.message === "string" && (
        <div className="mt-2 text-[12.5px] text-rust">
          {errors.variants.message}
        </div>
      )}
      {typeof errors.variants?.root?.message === "string" && (
        <div className="mt-2 text-[12.5px] text-rust">
          {errors.variants.root.message}
        </div>
      )}
    </div>
  );
}
