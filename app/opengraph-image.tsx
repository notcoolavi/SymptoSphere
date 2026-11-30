import { ImageResponse } from "next/og";

export const alt = "SymptoSphere: describe your symptoms or scan a photo";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OgImage() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "center", padding: 80, background: "#060a12", color: "#eaf0f8" }}>
        <div style={{ fontSize: 30, color: "#6ee7c8" }}>SymptoSphere</div>
        <div style={{ fontSize: 76, lineHeight: 1.05, marginTop: 24, maxWidth: 900 }}>Feeling unwell? Start with a clearer picture.</div>
        <div style={{ fontSize: 28, color: "#b6c1d3", marginTop: 32 }}>A student project for education only. Not medical advice.</div>
      </div>
    ),
    size
  );
}
