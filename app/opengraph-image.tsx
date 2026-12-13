import { ImageResponse } from "next/og";

export const alt = "HN News — Ideas move everything";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", background: "#101b16", color: "#f1f4ed", padding: "58px 68px", fontFamily: "Arial, sans-serif", position: "relative" }}>
        <div style={{ position: "absolute", inset: 0, display: "flex", opacity: 0.22 }}>
          <div style={{ width: "100%", height: "100%", backgroundImage: "linear-gradient(rgba(191,239,91,.12) 1px, transparent 1px), linear-gradient(90deg, rgba(191,239,91,.12) 1px, transparent 1px)", backgroundSize: "64px 64px" }} />
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 13, zIndex: 1 }}>
          <div style={{ width: 52, height: 42, background: "#b9ef57", color: "#102019", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 25, fontWeight: 800, letterSpacing: -2 }}>HN</div>
          <div style={{ fontSize: 25, fontWeight: 700, letterSpacing: -1 }}> / PORTAL</div>
          <div style={{ marginLeft: 18, color: "#9aa99c", fontSize: 13, letterSpacing: 3 }}>A CONSIDERED READING EXPERIENCE</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", zIndex: 1, marginTop: 15 }}>
          <div style={{ color: "#b9ef57", fontSize: 15, letterSpacing: 4, marginBottom: 22 }}>THE DAILY SIGNAL / TECHNOLOGY, IDEAS & CULTURE</div>
          <div style={{ fontSize: 104, fontWeight: 700, letterSpacing: -8, lineHeight: 0.92 }}>Ideas move</div>
          <div style={{ fontSize: 104, fontWeight: 700, letterSpacing: -8, lineHeight: 0.98, color: "#9aa99c" }}>everything.</div>
          <div style={{ width: 66, height: 5, background: "#b9ef57", marginTop: 28 }} />
        </div>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", zIndex: 1, color: "#a9b5aa", fontSize: 15, letterSpacing: 2 }}>
          <span>HN NEWS</span>
          <span>MADE FOR THE CURIOUS · LALMAN.DEV</span>
        </div>
      </div>
    ),
    { ...size },
  );
}
