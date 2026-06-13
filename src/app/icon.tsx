import { ImageResponse } from "next/og";

// Favicon: ink rounded square with a terracotta-accented serif "K".
export const size = { width: 64, height: 64 };
export const contentType = "image/png";

export default function Icon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#221E1A",
          borderRadius: 14,
          color: "#F7F2EB",
          fontSize: 44,
          fontWeight: 700,
          fontFamily: "Georgia, 'Times New Roman', serif",
          borderBottom: "4px solid #C4805E",
        }}
      >
        K
      </div>
    ),
    size,
  );
}
