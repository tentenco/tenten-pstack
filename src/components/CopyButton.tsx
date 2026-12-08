"use client";

import { useState } from "react";
import { CheckIcon, ClipboardDocumentIcon } from "@heroicons/react/24/outline";
import { Button } from "@astryxdesign/core/Button";
import { Icon } from "@astryxdesign/core/Icon";
import { useAppState } from "@/components/AppProvider";
import { copyToClipboard } from "@/lib/clipboard";

interface CopyButtonProps {
  readonly text: string;
  readonly labelZh?: string;
  readonly labelEn?: string;
  readonly copiedZh?: string;
  readonly copiedEn?: string;
  readonly variant?: "primary" | "secondary" | "ghost";
  readonly size?: "sm" | "md" | "lg";
  readonly toastText?: string;
}

export function CopyButton({
  text,
  labelZh = "複製",
  labelEn = "Copy",
  copiedZh = "已複製",
  copiedEn = "Copied",
  variant = "secondary",
  size = "sm",
  toastText,
}: CopyButtonProps) {
  const { locale, showToast } = useAppState();
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    const ok = await copyToClipboard(text);
    if (!ok) {
      showToast(locale === "zh" ? "無法存取剪貼簿，請手動選取複製" : "Clipboard blocked; copy manually");
      return;
    }
    setCopied(true);
    showToast(
      toastText ??
        (locale === "zh" ? "已複製到剪貼簿，可直接貼進 Agent" : "Copied to clipboard"),
    );
    window.setTimeout(() => setCopied(false), 1800);
  };

  const label = copied
    ? locale === "zh"
      ? copiedZh
      : copiedEn
    : locale === "zh"
      ? labelZh
      : labelEn;

  return (
    <Button
      label={label}
      variant={variant}
      size={size}
      icon={<Icon icon={copied ? CheckIcon : ClipboardDocumentIcon} size="sm" />}
      onClick={handleCopy}
    />
  );
}
