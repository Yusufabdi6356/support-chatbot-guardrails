import { ImageResponse } from "next/og";

export const alt = "Northwind Bikes Help: answers with citations";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OgImage() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "center", padding: 80, background: "linear-gradient(135deg, #0f3d47 0%, #c2410c 70%, #ffb23f 100%)", color: "#fff", fontFamily: "sans-serif" }}>
        <div style={{ fontSize: 34, fontWeight: 700 }}>Northwind Bikes Help</div>
        <div style={{ marginTop: 30, fontSize: 80, fontWeight: 800, lineHeight: 1.02, letterSpacing: -2, maxWidth: 900 }}>Ride questions, answered in seconds.</div>
        <div style={{ marginTop: 40, display: "flex", padding: "18px 26px", borderRadius: 22, background: "#fff", color: "#0f2a33", fontSize: 28, maxWidth: 820 }}>
          Standard delivery takes 3 to 5 business days [1]
        </div>
      </div>
    ),
    size,
  );
}
