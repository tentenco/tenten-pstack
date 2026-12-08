"use client";

import { Heading } from "@astryxdesign/core/Heading";
import { VStack } from "@astryxdesign/core/Stack";
import { Text } from "@astryxdesign/core/Text";
import { useAppState } from "@/components/AppProvider";
import type { FaqEntry } from "@/lib/siteFacts";

interface FaqSectionProps {
  readonly entries: readonly FaqEntry[];
  readonly headingLevel?: 2 | 3;
}

export function FaqSection({ entries, headingLevel = 2 }: FaqSectionProps) {
  const { locale } = useAppState();
  const questionLevel = headingLevel === 2 ? 3 : 4;
  return (
    <VStack as="section" gap={5} id="faq">
      <Heading level={headingLevel}>
        {locale === "zh" ? "pstack 常見問題" : "pstack FAQ"}
      </Heading>
      <VStack gap={4}>
        {entries.map((entry) => (
          <VStack key={entry.id} gap={1.5} id={`faq-${entry.id}`} className="pstack-red-rule">
            <Heading level={questionLevel}>{entry.question[locale]}</Heading>
            <Text size="base" color="secondary" as="p">
              {entry.answer[locale]}
            </Text>
          </VStack>
        ))}
      </VStack>
    </VStack>
  );
}
