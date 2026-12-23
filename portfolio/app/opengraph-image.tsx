import { readFile } from "node:fs/promises";
import path from "node:path";
import { ImageResponse } from "next/og";
import { site } from "@/content/site";

export const alt = site.title;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const font = (f: string) => readFile(path.join(process.cwd(), "assets", f));

export default async function OG() {
  const [display, script, mono] = await Promise.all([
    font("Imbue-Light.ttf"),
    font("PinyonScript.ttf"),
    font("MartianMono.ttf"),
  ]);
  const line = "1px solid rgba(246,246,241,.5)";
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%", height: "100%", display: "flex", flexDirection: "column", position: "relative",
          justifyContent: "space-between", padding: 40, color: "#F6F6F1", backgroundColor: "#3A3D39",
          backgroundImage: "radial-gradient(circle at 50% 50%, #6E726C, #3A3D39)", fontFamily: "Mono", fontSize: 18,
        }}
      >
        <svg width="1200" height="630" viewBox="0 0 1200 630" style={{ position: "absolute", top: 0, left: 0 }}>
          <defs>
            <linearGradient id="g" x1="0" y1="1" x2="1" y2="0">
              <stop offset="0" stopColor="#FF8A3D" />
              <stop offset="1" stopColor="#6FC7FF" />
            </linearGradient>
          </defs>
          <path
            d="M800 120c120-50 250 10 270 120 18 100-70 130-130 190-60 62-180 130-330 100-90-18-60-80 20-110 80-32 60-90 60-150 0-70 40-120 110-150z"
            fill="#0B0C0A" stroke="url(#g)" strokeWidth="5"
          />
        </svg>
        <div style={{ display: "flex", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center" }}>
            <div style={{ width: 13, height: 13, background: "#F6F6F1", marginRight: 12 }} />
            {site.hero.name}
          </div>
          <div style={{ display: "flex", border: line, padding: "8px 16px" }}>INT8</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", fontFamily: "Display", fontSize: 178, lineHeight: 0.9, letterSpacing: -5 }}>
          <div style={{ display: "flex" }}>SOFTWARE</div>
          <div style={{ display: "flex", alignItems: "center" }}>
            <div style={{ display: "flex", fontFamily: "Script", fontSize: 200, marginRight: 6 }}>&amp;</div>
            AI ENGINEER
          </div>
        </div>
        <div style={{ display: "flex", borderTop: line, paddingTop: 20 }}>{site.hero.pitch}</div>
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: "Display", data: display, weight: 300 },
        { name: "Script", data: script, weight: 400 },
        { name: "Mono", data: mono, weight: 400 },
      ],
    },
  );
}
