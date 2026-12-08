import { Button } from "@astryxdesign/core/Button";
import { EmptyState } from "@astryxdesign/core/EmptyState";
import { HStack, Stack, VStack } from "@astryxdesign/core/Stack";

export default function NotFoundPage() {
  return (
    <Stack as="section" paddingBlock={10}>
      <VStack gap={4} align="center" className="pstack-container">
        <EmptyState
          title="找不到這個 pstack 頁面"
          description="該技能或 Playbook 可能不存在，或網址拼寫有誤。"
        />
        <HStack gap={2}>
          <Button label="回到技能目錄" variant="primary" href="/" />
          <Button label="開啟情境路由器" variant="secondary" href="/router" />
        </HStack>
      </VStack>
    </Stack>
  );
}
