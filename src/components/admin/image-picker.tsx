"use client";

import { useRef, useState } from "react";
import CircularProgress from "@mui/material/CircularProgress";
import useSWR from "swr";
import { fetcher } from "@/lib/api-client";
import { PRODUCT_IMAGE_OPTIONS } from "@/lib/data/products";
import { cn } from "@/lib/utils";
import { useToastStore } from "@/stores/toast-store";

interface UploadedImage {
  url: string;
  publicId: string;
}

interface ImagePickerProps {
  value: string;
  onChange: (src: string) => void;
}

/**
 * Photo selector for admin forms: upload a new image to Cloudinary, or pick
 * from previously uploaded images and the bundled catalog photos.
 */
export function ImagePicker({ value, onChange }: ImagePickerProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const showToast = useToastStore((state) => state.showToast);
  const { data: uploaded, mutate } = useSWR<UploadedImage[]>(
    "/api/upload",
    fetcher,
  );

  const sources = [
    ...(uploaded?.map((image) => image.url) ?? []),
    ...PRODUCT_IMAGE_OPTIONS,
  ];
  // Keep the current selection visible even if it's not in the gallery yet.
  if (value && !sources.includes(value)) sources.unshift(value);

  const handleFile = async (file: File) => {
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Upload failed");
      onChange(data.url);
      await mutate();
      showToast("Image uploaded ✓");
    } catch (error) {
      showToast(error instanceof Error ? error.message : "Upload failed");
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  return (
    <div className="flex flex-wrap gap-3">
      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/avif"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) handleFile(file);
        }}
      />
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

      {sources.map((src) => (
        <button
          type="button"
          key={src}
          onClick={() => onChange(src)}
          className={cn(
            "h-[74px] w-[74px] cursor-pointer overflow-hidden rounded-[14px] border-[2.5px] bg-linen p-0 transition-colors",
            value === src ? "border-clay" : "border-transparent",
          )}
        >
          <img
            src={src}
            alt="option"
            className="block h-full w-full object-cover"
          />
        </button>
      ))}
    </div>
  );
}
