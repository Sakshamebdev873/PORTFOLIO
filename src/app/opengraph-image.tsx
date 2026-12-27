import { ImageResponse } from "next/og";
import { profile } from "@/data/profile";

export const alt = "Saksham Arya, full-stack developer";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// The card shown when the site is shared: the hero name with its red full stop.
export default function Image() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: 72, background: "#f3f4f6", color: "#111318" }}>
        <div style={{ display: "flex", flexDirection: "column", fontSize: 170, lineHeight: 0.95, letterSpacing: -6 }}>
          <div style={{ display: "flex" }}>{profile.firstName.toUpperCase()}</div>
          <div style={{ display: "flex", alignItems: "flex-end" }}>
            {profile.lastName.toUpperCase()}
            <div style={{ width: 32, height: 32, marginLeft: 14, marginBottom: 28, background: "#d7301a" }} />
          </div>
        </div>
        <div style={{ display: "flex", fontSize: 36, color: "#4a4f5c" }}>{profile.intro}</div>
      </div>
    ),
    size,
  );
}
