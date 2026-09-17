"use client";

import { useSyncExternalStore } from "react";

let cached: boolean | null = null;

/** True when the browser can hand out a WebGL context (hardware acceleration on, not sandboxed). */
export function canUseWebGL(): boolean {
  try {
    const canvas = document.createElement("canvas");
    const gl =
      canvas.getContext("webgl2") ||
      canvas.getContext("webgl") ||
      canvas.getContext("experimental-webgl");
    if (!gl) return false;
    (gl as WebGLRenderingContext)
      .getExtension("WEBGL_lose_context")
      ?.loseContext();
    return true;
  } catch {
    return false;
  }
}

const subscribe = () => () => {};
const getSnapshot = () => (cached ??= canUseWebGL());
const getServerSnapshot = () => null;

/**
 * `null` during SSR and hydration, then a stable boolean for the session.
 * Lets a section pick a WebGL scene or a static fallback without a
 * hydration mismatch.
 */
export function useWebGLSupport(): boolean | null {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
