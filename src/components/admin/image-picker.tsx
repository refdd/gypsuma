"use client";

import { useRef, useState } from "react";
import CircularProgress from "@mui/material/CircularProgress";
import { useToastStore } from "@/stores/toast-store";

interface ImagePickerProps {
  /** Single-select: the chosen image. */
  value?: string;
  onChange?: (src: string) => void;
  /** Multi-select: the chosen images, in order. */
  values?: string[];
  onChangeMany?: (srcs: string[]) => void;
}

/**
 * Photo uploader for admin forms. Shows only the images belonging to the item
 * being edited — there is deliberately no library of past uploads, so each
 * product carries exactly the photos chosen for it.
 *
 * Pass `value`/`onChange` for a single image, or `values`/`onChangeMany` for
 * an ordered list.
 */
export function ImagePicker({
  value,
  onChange,
  values,
  onChangeMany,
}: ImagePickerProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const showToast = useToastStore((state) => state.showToast);

  const multi = Boolean(onChangeMany);
  const selected = multi ? (values ?? []) : value ? [value] : [];

  const remove = (src: string) => {
    if (multi) onChangeMany?.(selected.filter((s) => s !== src));
    else onChange?.("");
  };

  const handleFiles = async (files: File[]) => {
    setUploading(true);
    const urls: string[] = [];
    try {
      for (const file of files) {
        const formData = new FormData();
        formData.append("file", file);
        const res = await fetch("/api/upload", {
          method: "POST",
          body: formData,
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error ?? "Upload failed");
        urls.push(data.url);
      }
      if (multi) onChangeMany?.([...selected, ...urls]);
      else if (urls[0]) onChange?.(urls[0]);
      showToast(
        urls.length > 1
          ? `${urls.length} images uploaded ✓`
          : "Image uploaded ✓",
      );
    } catch (error) {
      showToast(error instanceof Error ? error.message : "Upload failed");
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  // A single-image picker is full once one photo is chosen.
  const canUpload = multi || selected.length === 0;

  return (
    <div className="flex flex-wrap gap-3">
      <input
        ref={fileInputRef}
        type="file"
        multiple={multi}
        accept="image/jpeg,image/png,image/webp,image/avif"
        className="hidden"
        onChange={(e) => {
          const files = Array.from(e.target.files ?? []);
          if (files.length) handleFiles(files);
        }}
      />

      {canUpload && (
        <button
          type="button"
          disabled={uploading}
          onClick={() => fileInputRef.current?.click()}
          className="flex h-[74px] w-[74px] cursor-pointer flex-col items-center justify-center gap-1 rounded-[14px] border-2 border-dashed border-khaki bg-cream text-[11px] font-medium text-mocha transition-colors hover:border-clay hover:text-clay disabled:cursor-wait"
        >
          {uploading ? (
            <CircularProgress size={22} color="secondary" />
          ) : (
            <>
              <span className="text-xl leading-none">+</span>
              <span>Upload</span>
            </>
          )}
        </button>
      )}

      {selected.map((src, index) => (
        <div
          key={src}
          className="relative h-[74px] w-[74px] overflow-hidden rounded-[14px] border-[2.5px] border-clay bg-linen"
        >
          <img
            src={src}
            alt={multi ? `Gallery photo ${index + 1}` : "Main photo"}
            className="block h-full w-full object-cover"
          />
          {multi && (
            // Order badge — gallery images display in the order added.
            <span className="absolute bottom-1 start-1 flex h-[19px] min-w-[19px] items-center justify-center rounded-full bg-clay px-1 text-[11px] font-semibold text-white">
              {index + 1}
            </span>
          )}
          <button
            type="button"
            onClick={() => remove(src)}
            aria-label="Remove photo"
            title="Remove photo"
            className="absolute end-0.5 top-0.5 flex h-[21px] w-[21px] cursor-pointer items-center justify-center rounded-full bg-ink/80 text-cream transition-colors hover:bg-ink"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.4"
              strokeLinecap="round"
              className="h-[11px] w-[11px]"
              aria-hidden="true"
            >
              <line x1="5" y1="5" x2="19" y2="19" />
              <line x1="19" y1="5" x2="5" y2="19" />
            </svg>
          </button>
        </div>
      ))}

      {uploading && !canUpload && (
        <div className="flex h-[74px] w-[74px] items-center justify-center">
          <CircularProgress size={22} color="secondary" />
        </div>
      )}
    </div>
  );
}
