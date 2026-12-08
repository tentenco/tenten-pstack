"use client";

import { ArrowRightIcon, ArrowTopRightOnSquareIcon } from "@heroicons/react/24/outline";
import { BreadcrumbItem, Breadcrumbs } from "@astryxdesign/core/Breadcrumbs";
import { Button } from "@astryxdesign/core/Button";
import { Heading } from "@astryxdesign/core/Heading";
import { Icon } from "@astryxdesign/core/Icon";
import { Link } from "@astryxdesign/core/Link";
import { HStack, Stack, VStack } from "@astryxdesign/core/Stack";
import { StatusDot } from "@astryxdesign/core/StatusDot";
import { Text } from "@astryxdesign/core/Text";
import { Token } from "@astryxdesign/core/Token";
import { useAppState } from "@/components/AppProvider";
import { CopyButton } from "@/components/CopyButton";
import { FaqSection } from "@/components/FaqSection";
import { PageByline } from "@/components/PageByline";
import type { RawCatalog } from "@/domain/pstack";
import {
  type FaqEntry,
  FIRST_TASK_PROMPT,
  INSTALL_TARGETS,
  SITE_RELATIONSHIP,
  UPSTREAM_README_URL,
  UPSTREAM_SETUP_GUIDE_URL,
} from "@/lib/siteFacts";

interface InstallViewProps {
  readonly meta: RawCatalog["meta"];
  readonly faq: readonly FaqEntry[];
  readonly publishedDate: string;
  readonly modifiedDate: string;
}

export function InstallView({ meta, faq, publishedDate, modifiedDate }: InstallViewProps) {
  const { locale } = useAppState();
  const isZh = locale === "zh";
  return (
    <Stack as="section" paddingBlock={10}>
      <VStack gap={10} className="pstack-container">
        <VStack gap={4}>
          <Breadcrumbs variant="supporting" label="Breadcrumb">
            <BreadcrumbItem href="https://tenten.co/">Tenten</BreadcrumbItem>
            <BreadcrumbItem href="/">pstack</BreadcrumbItem>
            <BreadcrumbItem>{isZh ? "安裝教學" : "Install"}</BreadcrumbItem>
          </Breadcrumbs>
          <VStack gap={3} maxWidth={760}>
            <HStack gap={2} align="center">
              <StatusDot variant="error" label="Install" />
              <Text size="2xs" color="secondary" weight="semibold" className="pstack-eyebrow">
                INSTALL · PSTACK V{meta.version}
              </Text>
            </HStack>
            <Heading level={1} type="display-1">
              {isZh
                ? "pstack 安裝教學：Cursor、Claude Code、Codex 與 Antigravity"
                : "Install pstack in Cursor, Claude Code, Codex and Antigravity"}
            </Heading>
            <Text size="base" color="secondary" as="p">
              {isZh
                ? "Cursor 只要一行 /add-plugin pstack。Claude Code 要先加入 cursor/plugins marketplace 再安裝，之後指令改用 /pstack: 前綴。這一頁列出每種工具的安裝指令、指令寫法、模型設定位置與更新方式，內容對照上游 README 整理。"
                : "Cursor needs one line: /add-plugin pstack. Claude Code adds the cursor/plugins marketplace first, then uses a /pstack: prefix. This page lists the install command, command syntax, model settings and update path for each tool, checked against the upstream README."}
            </Text>
            <PageByline publishedDate={publishedDate} modifiedDate={modifiedDate} meta={meta} />
          </VStack>
        </VStack>

        <VStack as="section" gap={4} id="overview">
          <Heading level={2}>{isZh ? "各工具安裝指令總表" : "Install commands at a glance"}</Heading>
          <Stack className="pstack-table-scroll">
            <table className="pstack-plain-table">
              <thead>
                <tr>
                  <th scope="col">{isZh ? "工具" : "Tool"}</th>
                  <th scope="col">{isZh ? "安裝指令" : "Install command"}</th>
                  <th scope="col">{isZh ? "指令寫法" : "Command syntax"}</th>
                  <th scope="col">{isZh ? "模型設定" : "Model setup"}</th>
                  <th scope="col">{isZh ? "更新方式" : "Updates"}</th>
                </tr>
              </thead>
              <tbody>
                {INSTALL_TARGETS.map((target) => (
                  <tr key={target.id}>
                    <th scope="row">
                      <Link href={`#${target.anchor}`}>{target.name}</Link>
                    </th>
                    <td>
                      <code className="pstack-mono">{target.command}</code>
                    </td>
                    <td>{target.commandSyntax[locale]}</td>
                    <td>{target.modelSetup[locale]}</td>
                    <td>{target.update[locale]}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Stack>
        </VStack>

        {INSTALL_TARGETS.map((target) => (
          <VStack as="section" key={target.id} gap={4} id={target.anchor}>
            <HStack gap={3} align="center" wrap="wrap">
              <Heading level={2}>
                {isZh ? `在 ${target.name} 安裝 pstack` : `Install pstack in ${target.name}`}
              </Heading>
              <Token
                label={
                  target.isUpstreamSupported
                    ? isZh
                      ? "上游 README 記載"
                      : "Documented upstream"
                    : isZh
                      ? "本站整理的通用做法"
                      : "Generic approach"
                }
                size="sm"
              />
            </HStack>
            <VStack gap={3} padding={4} className="pstack-surface-box" maxWidth={820}>
              <HStack justify="between" align="start" gap={3} wrap="wrap">
                <pre className="pstack-prompt-preview pstack-card-grow">{target.command}</pre>
                <CopyButton
                  text={target.command}
                  labelZh={`複製 ${target.name} 安裝指令`}
                  labelEn={`Copy ${target.name} install`}
                  variant="secondary"
                  size="sm"
                />
              </HStack>
            </VStack>
            <ol className="pstack-step-list">
              {target.steps.map((step) => (
                <li key={step.zh}>
                  <Text size="base" as="p">
                    {step[locale]}
                  </Text>
                </li>
              ))}
            </ol>
          </VStack>
        ))}

        <VStack as="section" gap={4} id="first-task">
          <Heading level={2}>{isZh ? "裝好之後的兩個步驟" : "Two steps after installing"}</Heading>
          <ol className="pstack-step-list">
            <li>
              <Text size="base" as="p">
                {isZh
                  ? "執行 /setup-pstack（Claude Code 是 /pstack:setup-pstack），選擇推理預算與要使用的模型。"
                  : "Run /setup-pstack (/pstack:setup-pstack in Claude Code), pick a reasoning budget and choose your models."}{" "}
                <Link href="/skills/setup-pstack">
                  {isZh ? "/setup-pstack 設定說明" : "/setup-pstack reference"}
                </Link>
              </Text>
            </li>
            <li>
              <Text size="base" as="p">
                {isZh
                  ? "需要嚴謹處理的任務，一律從 /poteto-mode 開始：寫下目標和怎麼驗證，它會挑一套 Playbook 並依步驟呼叫其他技能。其餘技能視情況才需要直接呼叫。"
                  : "Start any task that needs rigor with /poteto-mode: state the goal and how to verify it. It picks a playbook and runs the other skills as the steps need them."}{" "}
                <Link href="/skills/poteto-mode">
                  {isZh ? "/poteto-mode 用法與範例" : "/poteto-mode usage and examples"}
                </Link>
              </Text>
            </li>
          </ol>
          <VStack gap={2} padding={4} className="pstack-surface-box" maxWidth={820}>
            <Text size="2xs" color="secondary" weight="semibold" className="pstack-eyebrow">
              {isZh ? "第一個任務的範例 PROMPT（取自上游 README）" : "FIRST-TASK PROMPT (FROM THE UPSTREAM README)"}
            </Text>
            <HStack justify="between" align="start" gap={3} wrap="wrap">
              <pre className="pstack-prompt-preview pstack-card-grow">{FIRST_TASK_PROMPT}</pre>
              <CopyButton text={FIRST_TASK_PROMPT} labelZh="複製範例 Prompt" labelEn="Copy prompt" />
            </HStack>
          </VStack>
          <HStack gap={3} wrap="wrap">
            <Button
              label={isZh ? "看 22 種情境該用哪個指令" : "Pick a skill by scenario"}
              variant="primary"
              href="/guide"
              endContent={<Icon icon={ArrowRightIcon} size="sm" />}
            />
            <Button
              label={isZh ? "瀏覽全部技能" : "Browse all skills"}
              variant="secondary"
              href="/"
            />
          </HStack>
        </VStack>

        <VStack as="section" gap={3} id="sources">
          <Heading level={2}>{isZh ? "來源與官方版本" : "Sources and the official version"}</Heading>
          <Text size="base" color="secondary" as="p">
            {isZh
              ? `官方原始碼與安裝說明在 GitHub 的 cursor/plugins 儲存庫。本頁對應 pstack v${meta.version}（commit ${meta.shortCommit}）。${SITE_RELATIONSHIP.zh}`
              : `The official source and install notes live in the cursor/plugins repository on GitHub. This page tracks pstack v${meta.version} (commit ${meta.shortCommit}). ${SITE_RELATIONSHIP.en}`}
          </Text>
          <HStack gap={4} wrap="wrap">
            <Link href={UPSTREAM_README_URL}>
              <HStack gap={1} align="center">
                {isZh ? "上游 README 的 install 段落" : "Upstream README: install"}
                <Icon icon={ArrowTopRightOnSquareIcon} size="xsm" />
              </HStack>
            </Link>
            <Link href={UPSTREAM_SETUP_GUIDE_URL}>
              <HStack gap={1} align="center">
                {isZh ? "上游指南 01：setup" : "Upstream guide 01: setup"}
                <Icon icon={ArrowTopRightOnSquareIcon} size="xsm" />
              </HStack>
            </Link>
          </HStack>
        </VStack>

        <FaqSection entries={faq} />
      </VStack>
    </Stack>
  );
}
