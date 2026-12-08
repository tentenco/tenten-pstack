import { defineTheme } from "@astryxdesign/core/theme";
import { neutralTheme } from "@astryxdesign/theme-neutral/built";

const fontFamilyTokens = {
  "--font-family-body":
    "var(--font-figtree, 'Figtree'), var(--font-noto-tc, 'Noto Sans TC'), 'PingFang TC', -apple-system, BlinkMacSystemFont, sans-serif",
  "--font-family-heading":
    "var(--font-figtree, 'Figtree'), var(--font-noto-tc, 'Noto Sans TC'), 'PingFang TC', -apple-system, BlinkMacSystemFont, sans-serif",
  "--font-family-code":
    "var(--font-jetbrains-mono, 'JetBrains Mono'), ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace",
} as const;

const fontSizeTokens = {
  "--font-size-4xs": "0.75rem",
  "--font-size-3xs": "0.75rem",
  "--font-size-2xs": "0.75rem",
  "--font-size-xs": "0.8125rem",
  "--font-size-sm": "0.875rem",
  "--font-size-base": "1rem",
  "--font-size-lg": "1.125rem",
  "--font-size-xl": "1.375rem",
  "--font-size-2xl": "1.75rem",
  "--font-size-3xl": "2rem",
  "--font-size-4xl": "2.25rem",
  "--font-size-5xl": "clamp(2.25rem, 1.65rem + 2.67vw, 2.8125rem)",
} as const;

const typeRoleTokens = {
  "--text-heading-1-leading": "1.4286",
  "--text-heading-2-leading": "1.4545",
  "--text-heading-3-leading": "1.4444",
  "--text-heading-4-leading": "1.5",
  "--text-heading-5-leading": "1.4286",
  "--text-heading-6-leading": "1.5385",
  "--text-body-leading": "1.625",
  "--text-large-leading": "1.5556",
  "--text-label-size": "var(--font-size-sm)",
  "--text-label-leading": "1.4286",
  "--text-code-size": "var(--font-size-sm)",
  "--text-code-leading": "1.6",
  "--text-supporting-leading": "1.4286",
  "--text-display-1-leading": "1.2444",
  "--text-display-2-leading": "1.2222",
  "--text-display-3-leading": "1.25",
} as const;

const typographyTokens = {
  ...fontFamilyTokens,
  ...fontSizeTokens,
  ...typeRoleTokens,
} as const;

export const tentenTheme = defineTheme({
  name: "tenten",
  extends: neutralTheme,
  tokens: {
    "--color-background-body": ["#FFFFFF", "#0E0E10"],
    "--color-background-surface": ["#FFFFFF", "#141417"],
    "--color-background-card": ["#FAFAF8", "#1A1A1E"],
    "--color-background-popover": ["#FFFFFF", "#1F1F24"],
    "--color-background-muted": ["#F4F4F1", "#222227"],
    "--color-background-inverted": ["#111111", "#F5F5F3"],
    "--color-text-primary": ["#111111", "#F4F4F2"],
    "--color-text-secondary": ["#555555", "#A6A6AD"],
    "--color-text-accent": ["#FF0421", "#FF4D61"],
    "--color-icon-primary": ["#111111", "#F4F4F2"],
    "--color-icon-secondary": ["#666666", "#9E9EA6"],
    "--color-icon-accent": ["#FF0421", "#FF4D61"],
    "--color-accent": ["#111111", "#F4F4F2"],
    "--color-accent-muted": ["rgba(255, 4, 33, 0.08)", "rgba(255, 77, 97, 0.16)"],
    "--color-on-accent": ["#FFFFFF", "#111111"],
    "--color-error": ["#FF0421", "#FF4D61"],
    "--color-error-muted": ["rgba(255, 4, 33, 0.08)", "rgba(255, 77, 97, 0.16)"],
    "--color-text-error": ["#D80019", "#FF6B7B"],
    "--color-border": ["#E6E6E2", "#2A2A30"],
    "--color-border-control": ["#D8D8D2", "#35353D"],
    ...typographyTokens,
  },
  adaptations: {
    rules: [
      {
        when: { pointer: "coarse", width: { below: "lg" } },
        value: { tokens: typographyTokens },
      },
    ],
  },
});
