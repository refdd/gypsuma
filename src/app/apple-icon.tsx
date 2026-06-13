import { ImageResponse } from "next/og";

// Apple touch icon: brand "K" monogram with the KADOUS wordmark.
export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          background: "#221E1A",
          color: "#F7F2EB",
          fontFamily: "Georgia, 'Times New Roman', serif",
        }}
      >
        <div style={{ fontSize: 108, fontWeight: 700, lineHeight: 1 }}>K</div>
        <div
          style={{
            marginTop: 8,
            fontSize: 16,
            letterSpacing: 6,
            color: "#C4805E",
          }}
        >
          KADOUS
        </div>
      </div>
    ),
    size,
  );
}
