import { ImageResponse } from "next/og";

// Apple touch icon: gold "G" monogram with the GYPSUMA wordmark.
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
          background: "#FFFDF6",
          color: "#D4A22C",
          fontFamily: "Georgia, 'Times New Roman', serif",
        }}
      >
        <div style={{ fontSize: 108, fontWeight: 700, lineHeight: 1 }}>G</div>
        <div
          style={{
            marginTop: 8,
            fontSize: 16,
            letterSpacing: 6,
            color: "#B8891F",
          }}
        >
          GYPSUMA
        </div>
      </div>
    ),
    size,
  );
}
