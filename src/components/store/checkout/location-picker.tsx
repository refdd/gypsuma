"use client";

import { useState } from "react";
import {
  APIProvider,
  Map,
  Marker,
  useMap,
  type MapMouseEvent,
} from "@vis.gl/react-google-maps";
import { useDictionary } from "@/hooks/use-dictionary";
import type { OrderLocation } from "@/lib/types";
import { useToastStore } from "@/stores/toast-store";

const CAIRO_CENTER = { lat: 30.0444, lng: 31.2357 };
const MAPS_API_KEY = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY ?? "";

interface LocationPickerProps {
  value: OrderLocation | null;
  onChange: (location: OrderLocation | null) => void;
}

/** Best-effort address label for a pin; falls back to raw coordinates. */
async function describeLocation(lat: number, lng: number): Promise<string> {
  const fallback = `${lat.toFixed(5)}, ${lng.toFixed(5)}`;
  try {
    const geocoder = new google.maps.Geocoder();
    const { results } = await geocoder.geocode({ location: { lat, lng } });
    return results[0]?.formatted_address ?? fallback;
  } catch {
    return fallback;
  }
}

function PickerMap({ value, onChange }: LocationPickerProps) {
  const { t } = useDictionary();
  const map = useMap();
  const showToast = useToastStore((state) => state.showToast);
  const [locating, setLocating] = useState(false);

  const setPin = async (lat: number, lng: number) => {
    onChange({ lat, lng, label: `${lat.toFixed(5)}, ${lng.toFixed(5)}` });
    onChange({ lat, lng, label: await describeLocation(lat, lng) });
  };

  const handleMapClick = (event: MapMouseEvent) => {
    const latLng = event.detail.latLng;
    if (latLng) setPin(latLng.lat, latLng.lng);
  };

  const handleUseMyLocation = () => {
    if (!navigator.geolocation) {
      showToast(t.locationDenied);
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        setPin(latitude, longitude);
        map?.panTo({ lat: latitude, lng: longitude });
        map?.setZoom(16);
        setLocating(false);
      },
      () => {
        showToast(t.locationDenied);
        setLocating(false);
      },
      { enableHighAccuracy: true, timeout: 10000 },
    );
  };

  return (
    <>
      <div className="h-64 overflow-hidden rounded-xl border border-border-field">
        <Map
          defaultCenter={value ?? CAIRO_CENTER}
          defaultZoom={value ? 15 : 11}
          gestureHandling="cooperative"
          disableDefaultUI
          zoomControl
          onClick={handleMapClick}
        >
          {value && (
            <Marker
              position={value}
              draggable
              onDragEnd={(event) => {
                const latLng = event.latLng;
                if (latLng) setPin(latLng.lat(), latLng.lng());
              }}
            />
          )}
        </Map>
      </div>

      <div className="mt-2.5 flex flex-wrap items-center gap-2.5">
        <button
          type="button"
          onClick={handleUseMyLocation}
          disabled={locating}
          className="cursor-pointer rounded-full bg-sand px-4.5 py-2 text-[13px] font-medium text-ink transition-colors hover:bg-ink hover:text-cream disabled:opacity-60"
        >
          {locating ? "…" : `📍 ${t.useMyLocation}`}
        </button>
        {value && (
          <button
            type="button"
            onClick={() => onChange(null)}
            className="cursor-pointer rounded-full border border-border-field px-4.5 py-2 text-[13px] text-coffee transition-colors hover:bg-[#F0E9DB]"
          >
            {t.removePin}
          </button>
        )}
        {value && (
          <span className="min-w-0 flex-1 truncate text-[12.5px] text-taupe" dir="ltr">
            {value.label}
          </span>
        )}
      </div>
    </>
  );
}

export function LocationPicker(props: LocationPickerProps) {
  const { t } = useDictionary();

  if (!MAPS_API_KEY) return null;

  return (
    <div>
      <div className="mb-1.5 text-[13px] text-mocha">{t.locationTitle}</div>
      <div className="mb-2.5 text-[12.5px] text-taupe">{t.locationHint}</div>
      <APIProvider apiKey={MAPS_API_KEY}>
        <PickerMap {...props} />
      </APIProvider>
    </div>
  );
}
