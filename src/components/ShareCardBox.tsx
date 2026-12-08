"use client";

import { ArrowTopRightOnSquareIcon, ShareIcon } from "@heroicons/react/24/outline";
import { Button } from "@astryxdesign/core/Button";
import { Icon } from "@astryxdesign/core/Icon";
import { HStack, VStack } from "@astryxdesign/core/Stack";
import { Text } from "@astryxdesign/core/Text";
import { useAppState } from "@/components/AppProvider";
import { CopyButton } from "@/components/CopyButton";
import { buildSharePost, OFFICIAL_SITE_URL } from "@/domain/pstack";

interface ShareCardBoxProps {
  readonly path: string;
  readonly title: string;
  readonly command: string;
  readonly summary: string;
}

export function ShareCardBox({ path, title, command, summary }: ShareCardBoxProps) {
  const { locale } = useAppState();
  const cleanPath = path.startsWith("/") ? path : `/${path}`;
  const url = `${OFFICIAL_SITE_URL}${cleanPath === "/" ? "" : cleanPath}`;
  const postText = buildSharePost({ title, command, summary, url, locale });

  const xUrl = `https://x.com/intent/tweet?text=${encodeURIComponent(postText)}`;
  const linkedInUrl = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`;

  return (
    <VStack gap={3} padding={4} className="pstack-card-editorial">
      <HStack gap={1.5} align="center">
        <Icon icon={ShareIcon} size="sm" color="accent" />
        <Text size="2xs" weight="semibold" color="secondary" className="pstack-eyebrow">
          {locale === "zh" ? "分享與收藏" : "SHARE & BOOKMARK"}
        </Text>
      </HStack>
      <Text size="xsm" color="secondary" as="p">
        {locale === "zh"
          ? "每頁皆含獨立 Open Graph 社群預覽圖，貼到 X、Threads、LinkedIn 或團隊 Slack 會自動顯示技能卡片。"
          : "Includes a dedicated Open Graph preview card for X, Threads, LinkedIn, and Slack."}
      </Text>
      <HStack gap={2} wrap="wrap">
        <CopyButton
          text={url}
          labelZh="複製網址"
          labelEn="Copy URL"
          variant="secondary"
          size="sm"
        />
        <CopyButton
          text={postText}
          labelZh="複製貼文"
          labelEn="Copy post"
          variant="secondary"
          size="sm"
        />
      </HStack>
      <HStack gap={2} wrap="wrap">
        <Button
          label={locale === "zh" ? "發到 X" : "Share on X"}
          variant="ghost"
          size="sm"
          href={xUrl}
          target="_blank"
          rel="noopener noreferrer"
          endContent={<Icon icon={ArrowTopRightOnSquareIcon} size="xsm" />}
        />
        <Button
          label="LinkedIn"
          variant="ghost"
          size="sm"
          href={linkedInUrl}
          target="_blank"
          rel="noopener noreferrer"
          endContent={<Icon icon={ArrowTopRightOnSquareIcon} size="xsm" />}
        />
      </HStack>
    </VStack>
  );
}
