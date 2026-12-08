import type { Metadata } from "next";
import { Button } from "@astryxdesign/core/Button";
import { Heading } from "@astryxdesign/core/Heading";
import { HStack, Stack, VStack } from "@astryxdesign/core/Stack";
import { Text } from "@astryxdesign/core/Text";

export const metadata: Metadata = {
  title: "找不到頁面",
  description: "這個 pstack 頁面不存在。請回到技能目錄或使用情境路由器。",
  alternates: {},
  robots: { index: false, follow: true },
};

export default function NotFoundPage() {
  return (
    <Stack as="section" paddingBlock={10}>
      <VStack gap={4} align="center" className="pstack-container">
        <Heading level={1}>找不到這個 pstack 頁面</Heading>
        <Text size="base" color="secondary" as="p">
          這個技能或 Playbook 可能不存在，或是網址拼錯了。
        </Text>
        <HStack gap={2}>
          <Button label="回到技能目錄" variant="primary" href="/" />
          <Button label="開啟情境路由器" variant="secondary" href="/router" />
        </HStack>
      </VStack>
    </Stack>
  );
}
