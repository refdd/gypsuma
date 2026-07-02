import { ImageResponse } from "next/og";

// Favicon: warm white rounded square with the gold Gypsuma serif "G".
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
          background: "#FFFDF6",
          borderRadius: 14,
          color: "#D4A22C",
          fontSize: 44,
          fontWeight: 700,
          fontFamily: "Georgia, 'Times New Roman', serif",
          border: "3px solid #D4A22C",
        }}
      >
        G
      </div>
    ),
    size,
  );
}
