import { ImageResponse } from "next/og";
import { getCatalog } from "@/data/catalog";

export const dynamic = "force-static";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = "Tenten / pstack — Interactive Agent Skills Workbench";

export default function OpenGraphImage() {
  const { meta } = getCatalog();
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          backgroundColor: "#FFFFFF",
          color: "#111111",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "64px 72px",
          fontFamily: "sans-serif",
          borderTop: "10px solid #FF0421",
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "12px", fontSize: "24px", fontWeight: 600 }}>
            <span>tenten</span>
            <span style={{ color: "#888888" }}>/</span>
            <span>pstack</span>
          </div>
          <div
            style={{
              display: "flex",
              fontSize: "18px",
              color: "#555555",
              backgroundColor: "#F4F4F1",
              padding: "8px 18px",
              borderRadius: "999px",
            }}
          >
            v{meta.version} · MIT · by @poteto
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "10px", fontSize: "18px", letterSpacing: "0.14em", color: "#555555" }}>
            <span style={{ width: "10px", height: "10px", borderRadius: "999px", backgroundColor: "#FF0421" }} />
            <span>THE AGENT SKILLS COLLECTION</span>
          </div>
          <div style={{ display: "flex", fontSize: "118px", fontWeight: 600, letterSpacing: "-0.04em", lineHeight: 0.95 }}>
            <span>pstack</span>
            <span style={{ color: "#FF0421" }}>.</span>
          </div>
          <div style={{ display: "flex", fontSize: "30px", color: "#444444", maxWidth: "920px", lineHeight: 1.35 }}>
            If you want to go fast, go deep first. Copy-ready prompts for Cursor, Claude Code, Codex, and Antigravity.
          </div>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            borderTop: "1px solid #E6E6E2",
            paddingTop: "24px",
            fontSize: "22px",
          }}
        >
          <div style={{ display: "flex", gap: "36px" }}>
            <div style={{ display: "flex", gap: "8px" }}>
              <span style={{ fontWeight: 700 }}>{meta.counts.workflowSkills}</span>
              <span>Workflow Skills</span>
            </div>
            <div style={{ display: "flex", gap: "8px" }}>
              <span style={{ fontWeight: 700 }}>{meta.counts.principles}</span>
              <span>Principles</span>
            </div>
            <div style={{ display: "flex", gap: "8px" }}>
              <span style={{ fontWeight: 700 }}>{meta.counts.playbooks}</span>
              <span>Playbooks</span>
            </div>
            <div style={{ display: "flex", gap: "8px" }}>
              <span style={{ fontWeight: 700 }}>{meta.counts.agents}</span>
              <span>Subagents</span>
            </div>
          </div>
          <span style={{ color: "#FF0421", fontWeight: 600 }}>tenten.co/pstack</span>
        </div>
      </div>
    ),
    size,
  );
}
