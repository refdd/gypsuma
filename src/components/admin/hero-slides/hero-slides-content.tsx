"use client";

import { useState } from "react";
import Button from "@mui/material/Button";
import Chip from "@mui/material/Chip";
import Switch from "@mui/material/Switch";
import { mutate } from "swr";
import { ADMIN_SLIDES_KEY, useAdminHeroSlides } from "@/hooks/use-products";
import { apiSend } from "@/lib/api-client";
import type { HeroSlide } from "@/lib/types";
import { cn } from "@/lib/utils";
import { useToastStore } from "@/stores/toast-store";
import { SlideDialog } from "./slide-dialog";

/** The full request body for a slide, from its DTO (for quick toggles). */
function toBody(slide: HeroSlide, patch: Partial<{ isActive: boolean; sortOrder: number }>) {
  const ar = (en: string, v: string) => (v !== en ? v : "");
  return {
    titleEn: slide.title.en,
    titleAr: ar(slide.title.en, slide.title.ar),
    descEn: slide.desc.en,
    descAr: ar(slide.desc.en, slide.desc.ar),
    ctaEn: slide.cta.en,
    ctaAr: ar(slide.cta.en, slide.cta.ar),
    img: slide.img,
    categoryId: slide.category?.id ?? null,
    href: slide.href,
    sortOrder: slide.sortOrder,
    isActive: slide.isActive,
    ...patch,
  };
}

export function HeroSlidesContent() {
  const { slides, isLoading } = useAdminHeroSlides();
  const showToast = useToastStore((state) => state.showToast);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<HeroSlide | null>(null);
  const [busy, setBusy] = useState(false);

  const refresh = () =>
    Promise.all([mutate(ADMIN_SLIDES_KEY), mutate("/api/hero-slides")]);

  const openCreate = () => {
    setEditing(null);
    setDialogOpen(true);
  };

  const save = async (slide: HeroSlide, patch: Parameters<typeof toBody>[1]) =>
    apiSend(`/api/hero-slides/${slide.id}`, "PUT", toBody(slide, patch));

  const toggle = async (slide: HeroSlide) => {
    try {
      await save(slide, { isActive: !slide.isActive });
      await refresh();
      showToast(slide.isActive ? "Slide hidden" : "Slide visible ✓");
    } catch (error) {
      showToast(error instanceof Error ? error.message : "Update failed");
    }
  };

  /** Swap with a neighbour, renumbering everything 1..n so orders stay distinct. */
  const move = async (index: number, delta: -1 | 1) => {
    const target = index + delta;
    if (target < 0 || target >= slides.length) return;
    const ordered = [...slides];
    [ordered[index], ordered[target]] = [ordered[target], ordered[index]];
    setBusy(true);
    try {
      await Promise.all(
        ordered
          .map((s, i) => ({ s, order: i + 1 }))
          .filter(({ s, order }) => s.sortOrder !== order)
          .map(({ s, order }) => save(s, { sortOrder: order })),
      );
      await refresh();
    } catch (error) {
      showToast(error instanceof Error ? error.message : "Reorder failed");
    } finally {
      setBusy(false);
    }
  };

  const remove = async (slide: HeroSlide) => {
    if (!window.confirm(`Delete the slide “${slide.title.en}”?`)) return;
    try {
      await apiSend(`/api/hero-slides/${slide.id}`, "DELETE");
      await refresh();
      showToast("Slide deleted");
    } catch (error) {
      showToast(error instanceof Error ? error.message : "Delete failed");
    }
  };

  const nextOrder = slides.reduce((m, s) => Math.max(m, s.sortOrder), 0) + 1;
  const visible = slides.filter((s) => s.isActive).length;

  return (
    <main>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-[26px] font-semibold sm:text-[34px]">
            Hero slides
          </h1>
          <div className="mt-1 text-[13.5px] text-taupe">
            The slider at the top of the homepage. {visible} of {slides.length}{" "}
            visible.
          </div>
        </div>
        <Button
          variant="contained"
          disableElevation
          sx={{ px: 3, py: 1.4 }}
          onClick={openCreate}
        >
          + New slide
        </Button>
      </div>

      <div className="mt-6 flex flex-col gap-3.5">
        {!isLoading && slides.length === 0 && (
          <div className="rounded-[20px] border border-dashed border-line-warm bg-paper p-10 text-center text-coffee">
            No slides yet — the homepage shows the classic hero until you add
            one.
          </div>
        )}
        {slides.map((slide, i) => {
          const frames = slide.category?.line === "frames";
          return (
            <div
              key={slide.id}
              className={cn(
                "flex flex-col gap-4 rounded-[20px] border border-line bg-paper p-4 sm:flex-row sm:items-center",
                !slide.isActive && "opacity-60",
              )}
            >
              <div className="flex items-center gap-3">
                <div className="flex flex-col gap-1">
                  <button
                    type="button"
                    disabled={busy || i === 0}
                    onClick={() => move(i, -1)}
                    aria-label="Move up"
                    className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg text-coffee hover:bg-sand disabled:cursor-default disabled:opacity-30"
                  >
                    ▲
                  </button>
                  <button
                    type="button"
                    disabled={busy || i === slides.length - 1}
                    onClick={() => move(i, 1)}
                    aria-label="Move down"
                    className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg text-coffee hover:bg-sand disabled:cursor-default disabled:opacity-30"
                  >
                    ▼
                  </button>
                </div>
                <img
                  src={slide.img}
                  alt=""
                  className={cn(
                    "h-[84px] shrink-0 bg-linen object-cover",
                    frames
                      ? "w-[134px] rounded-[4px] border-[5px] border-[#2a2622]"
                      : "w-[64px] rounded-t-full rounded-b-lg",
                  )}
                />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-display text-[18px] font-semibold">
                    {slide.title.en}
                  </span>
                  <Chip
                    size="small"
                    label={
                      slide.category
                        ? `→ ${slide.category.name.en}`
                        : `→ ${slide.href || "/shop"}`
                    }
                    sx={{ bgcolor: "#F0E9DB", color: "#5B6688" }}
                  />
                </div>
                <div dir="rtl" className="text-start text-[14px] text-coffee">
                  {slide.title.ar}
                </div>
                {slide.desc.en && (
                  <div className="mt-1 line-clamp-2 text-[13px] text-taupe">
                    {slide.desc.en}
                  </div>
                )}
              </div>
              <div className="flex items-center gap-1.5 sm:justify-end">
                <Switch
                  checked={slide.isActive}
                  onChange={() => toggle(slide)}
                  slotProps={{ input: { "aria-label": "Show on homepage" } }}
                />
                <Button
                  size="small"
                  variant="contained"
                  disableElevation
                  sx={{
                    bgcolor: "#F2EBDC",
                    color: "#242E52",
                    "&:hover": { bgcolor: "#DDD4C2" },
                  }}
                  onClick={() => {
                    setEditing(slide);
                    setDialogOpen(true);
                  }}
                >
                  Edit
                </Button>
                <Button
                  size="small"
                  variant="outlined"
                  color="error"
                  sx={{ borderColor: "#DDD4C2" }}
                  onClick={() => remove(slide)}
                >
                  Del
                </Button>
              </div>
            </div>
          );
        })}
      </div>

      <SlideDialog
        open={dialogOpen}
        slide={editing}
        nextOrder={nextOrder}
        onClose={() => setDialogOpen(false)}
      />
    </main>
  );
}
