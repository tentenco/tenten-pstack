import { ImageResponse } from "next/og";

export const OG_CARD_SIZE = { width: 1200, height: 630 } as const;
export const OG_CARD_CONTENT_TYPE = "image/png";

interface OgCard {
  readonly kind: string;
  readonly badge: string;
  readonly title: string;
  readonly subtitle: string;
  readonly footerLeft: string;
  readonly footerRight: string;
}

const TITLE_FONT_SIZE_BY_LENGTH: readonly (readonly [number, number])[] = [
  [18, 84],
  [28, 68],
  [40, 54],
];
const SMALLEST_TITLE_FONT_SIZE = 44;

function titleFontSize(title: string): number {
  const match = TITLE_FONT_SIZE_BY_LENGTH.find(([maxLength]) => title.length <= maxLength);
  return match ? match[1] : SMALLEST_TITLE_FONT_SIZE;
}

export function renderOgCard(card: OgCard): ImageResponse {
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
            <span style={{ color: "#FF0421" }}>{card.kind}</span>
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
            {card.badge}
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
          <div
            style={{
              display: "flex",
              fontSize: `${titleFontSize(card.title)}px`,
              fontWeight: 700,
              letterSpacing: "-0.03em",
              lineHeight: 1.04,
            }}
          >
            {card.title}
          </div>
          <div style={{ display: "flex", fontSize: "28px", color: "#444444", maxWidth: "960px", lineHeight: 1.4 }}>
            {card.subtitle}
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
          <span>{card.footerLeft}</span>
          <span style={{ color: "#111111", fontWeight: 600 }}>{card.footerRight}</span>
        </div>
      </div>
    ),
    OG_CARD_SIZE,
  );
}
