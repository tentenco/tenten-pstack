import { ImageResponse } from "next/og";
import { getCatalog, getSkillBySlug } from "@/data/catalog";

export const dynamicParams = false;
export const dynamic = "force-static";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export function generateStaticParams(): { slug: string }[] {
  return getCatalog().skills.map((s) => ({ slug: s.slug }));
}

export default async function SkillOgImage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const skill = getSkillBySlug(slug);
  const title = skill ? skill.slashCommand : "/pstack";
  const claudeCmd = skill ? skill.claudeCommand : "/pstack:poteto-mode";
  const subtitle = skill
    ? skill.curated.taglineEn
    : "Rigorous engineering agent skills from @poteto";
  const metaLine = skill
    ? `${skill.lineCount} lines · ${skill.curated.samples.length} copy-ready prompt${skill.curated.samples.length > 1 ? "s" : ""} · ${skill.curated.category.toUpperCase()}`
    : "pstack collection";

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          backgroundColor: "#FAFAF8",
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
            <span style={{ color: "#888888" }}>/</span>
            <span style={{ color: "#FF0421" }}>skill</span>
          </div>
          <div
            style={{
              display: "flex",
              fontSize: "18px",
              color: "#444444",
              backgroundColor: "#FFFFFF",
              border: "1px solid #E2E2DC",
              padding: "8px 18px",
              borderRadius: "999px",
            }}
          >
            {metaLine}
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
          <div style={{ display: "flex", fontSize: "84px", fontWeight: 700, letterSpacing: "-0.03em", lineHeight: 1.04 }}>
            {title}
          </div>
          <div style={{ display: "flex", fontSize: "28px", color: "#444444", maxWidth: "960px", lineHeight: 1.4 }}>
            {subtitle}
          </div>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            borderTop: "1px solid #E2E2DC",
            paddingTop: "24px",
            fontSize: "20px",
            color: "#555555",
          }}
        >
          <span>Claude Code: {claudeCmd}</span>
          <span style={{ color: "#111111", fontWeight: 600 }}>tenten.co/pstack/skills/{slug}</span>
        </div>
      </div>
    ),
    size,
  );
}
