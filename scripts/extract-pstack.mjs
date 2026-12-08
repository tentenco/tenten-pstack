import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const ROOT = path.resolve(import.meta.dirname, "..");
const SOURCE_DIR = path.join(ROOT, ".research", "cursor-plugins", "pstack");
const REPO_DIR = path.join(ROOT, ".research", "cursor-plugins");
const OUT_DIR = path.join(ROOT, "src", "data", "generated");
const DETAILS_DIR = path.join(OUT_DIR, "details");
const GITHUB_BASE = "https://github.com/cursor/plugins/blob/main/pstack";
const GITHUB_TREE = "https://github.com/cursor/plugins/tree/main/pstack";
const CHECK_MODE = process.argv.includes("--check");

function readUtf8(filePath) {
  return fs.readFileSync(filePath, "utf8").replace(/\r\n/g, "\n");
}

function unquote(value) {
  const trimmed = value.trim();
  if (
    (trimmed.startsWith('"') && trimmed.endsWith('"')) ||
    (trimmed.startsWith("'") && trimmed.endsWith("'"))
  ) {
    return trimmed
      .slice(1, -1)
      .replace(/\\"/g, '"')
      .replace(/\\'/g, "'")
      .replace(/\\n/g, "\n");
  }
  return trimmed;
}

function parseFrontmatter(markdown) {
  const match = markdown.match(/^---\n([\s\S]*?)\n---\n?/);
  if (!match) {
    return { data: {}, body: markdown.trim() };
  }
  const rawBlock = match[1];
  const body = markdown.slice(match[0].length).trim();
  const lines = rawBlock.split("\n");
  const data = {};

  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i];
    if (!line || line.trim().startsWith("#")) {
      continue;
    }
    const colonIdx = line.indexOf(":");
    if (colonIdx <= 0 || line.startsWith(" ") || line.startsWith("\t")) {
      continue;
    }
    const key = line.slice(0, colonIdx).trim();
    const rest = line.slice(colonIdx + 1).trim();

    if (rest === ">" || rest === ">-" || rest === "|" || rest === "|-") {
      const folded = rest.startsWith(">");
      const collected = [];
      while (i + 1 < lines.length && (lines[i + 1].startsWith(" ") || lines[i + 1].startsWith("\t") || lines[i + 1].trim() === "")) {
        i += 1;
        collected.push(lines[i].trim());
      }
      data[key] = folded
        ? collected.join(" ").replace(/\s+/g, " ").trim()
        : collected.join("\n").trim();
      continue;
    }

    if (rest.startsWith("[") && rest.endsWith("]")) {
      const inner = rest.slice(1, -1).trim();
      data[key] = inner
        ? inner.split(",").map((part) => unquote(part)).filter(Boolean)
        : [];
      continue;
    }

    if (rest === "true") {
      data[key] = true;
      continue;
    }
    if (rest === "false") {
      data[key] = false;
      continue;
    }

    data[key] = unquote(rest);
  }

  return { data, body };
}

function listFilesRecursive(dir) {
  const out = [];
  const stack = [dir];
  while (stack.length > 0) {
    const current = stack.pop();
    const entries = fs.readdirSync(current, { withFileTypes: true });
    for (const entry of entries) {
      const full = path.join(current, entry.name);
      if (entry.isDirectory()) {
        stack.push(full);
      } else if (entry.isFile()) {
        out.push(full);
      }
    }
  }
  return out.sort();
}

function extractHeadings(markdown) {
  const headings = [];
  let inFence = false;
  for (const line of markdown.split("\n")) {
    if (line.trim().startsWith("```")) {
      inFence = !inFence;
      continue;
    }
    if (inFence) {
      continue;
    }
    const m = line.match(/^(#{1,4})\s+(.+?)\s*$/);
    if (m) {
      headings.push({ level: m[1].length, text: m[2].replace(/`/g, "").trim() });
    }
  }
  return headings;
}

function countWords(text) {
  const cleaned = text.replace(/```[\s\S]*?```/g, " ").trim();
  if (!cleaned) {
    return 0;
  }
  return cleaned.split(/\s+/).length;
}

function parseReadmeTables(readme) {
  const skillWhen = new Map();
  const principleMeta = new Map();
  const playbookMeta = new Map();
  const readmeExamples = new Map();

  for (const line of readme.split("\n")) {
    const pb = line.match(/^\|\s*\[([^\]]+)\]\(\.\/skills\/poteto-mode\/playbooks\/([^)]+)\.md\)\s*\|\s*(.+?)\s*\|$/);
    if (pb) {
      playbookMeta.set(pb[2], { label: pb[1].trim(), summary: pb[3].trim() });
    }

    const sk = line.match(/^\|\s*\[`\/([^`]+)`\]\(\.\/skills\/([^/]+)\/SKILL\.md\)\s*\|\s*(.+?)\s*\|$/);
    if (sk) {
      skillWhen.set(sk[2], sk[3].trim());
    }

    const pr = line.match(/^\|\s*\[([^\]]+)\]\(\.\/skills\/(principle-[^/]+)\/SKILL\.md\)\s*\|\s*([a-z-]+)\s*\|\s*(.+?)\s*\|$/);
    if (pr) {
      principleMeta.set(pr[2], {
        shortName: pr[1].trim(),
        group: pr[3].trim(),
        rule: pr[4].trim(),
      });
    }
  }

  const exampleMatch = readme.match(/<summary>all the examples<\/summary>[\s\S]*?```\n([\s\S]*?)\n```/);
  if (exampleMatch) {
    let currentKey = null;
    for (const rawLine of exampleMatch[1].split("\n")) {
      const m = rawLine.match(/^([a-z0-9 -]+?):\s+(.+)$/);
      if (m) {
        currentKey = m[1].trim();
        readmeExamples.set(currentKey, m[2].trim());
      } else if (currentKey && rawLine.trim()) {
        readmeExamples.set(currentKey, `${readmeExamples.get(currentKey)} ${rawLine.trim()}`);
      }
    }
  }

  return { skillWhen, principleMeta, playbookMeta, readmeExamples };
}

function extractNumberedSteps(body) {
  const steps = [];
  let inFence = false;
  for (const line of body.split("\n")) {
    if (line.trim().startsWith("```")) {
      inFence = !inFence;
      continue;
    }
    if (inFence) {
      continue;
    }
    const m = line.match(/^(\d+)\.\s+(.+)$/);
    if (m) {
      steps.push(m[2].trim());
    }
  }
  return steps;
}

function findCrossRefs(body, selfSlug, allSkillSlugs, allPrincipleSlugs, allPlaybookSlugs) {
  const lower = body.toLowerCase();
  const skills = [];
  const principles = [];
  const playbooks = [];

  for (const slug of allSkillSlugs) {
    if (slug === selfSlug) {
      continue;
    }
    const patterns = [
      `/${slug}`,
      `**${slug}**`,
      `\`${slug}\``,
      `skills/${slug}/`,
      `../${slug}/`,
    ];
    if (patterns.some((p) => lower.includes(p))) {
      skills.push(slug);
    }
  }

  for (const slug of allPrincipleSlugs) {
    if (slug === selfSlug) {
      continue;
    }
    const short = slug.replace(/^principle-/, "");
    const titleWords = short.replace(/-/g, " ");
    const patterns = [slug, `**${short}**`, `**${titleWords}**`, `**${titleWords}.**`];
    if (patterns.some((p) => lower.includes(p))) {
      principles.push(slug);
    }
  }

  for (const slug of allPlaybookSlugs) {
    if (slug === selfSlug) {
      continue;
    }
    const patterns = [`playbooks/${slug}.md`, `\`${slug}\``, `**${slug.replace(/-/g, " ")}**`];
    if (patterns.some((p) => lower.includes(p))) {
      playbooks.push(slug);
    }
  }

  return {
    skills: skills.sort(),
    principles: principles.sort(),
    playbooks: playbooks.sort(),
  };
}

function summarizeSubfiles(dir, allFiles, ignoreName) {
  const rel = allFiles
    .map((f) => path.relative(dir, f).split(path.sep).join("/"))
    .filter((f) => f !== ignoreName);
  const topGroups = new Map();
  for (const item of rel) {
    const first = item.includes("/") ? `${item.split("/")[0]}/` : item;
    topGroups.set(first, (topGroups.get(first) || 0) + 1);
  }
  return {
    total: rel.length,
    preview: rel.slice(0, 24),
    groups: Array.from(topGroups.entries())
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => a.name.localeCompare(b.name)),
  };
}

function getGitInfo() {
  try {
    const commit = execFileSync("git", ["-C", REPO_DIR, "rev-parse", "HEAD"], { encoding: "utf8" }).trim();
    const shortCommit = commit.slice(0, 8);
    const commitDate = execFileSync("git", ["-C", REPO_DIR, "log", "-1", "--format=%cI"], { encoding: "utf8" }).trim();
    return { commit, shortCommit, commitDate };
  } catch {
    return { commit: "unknown", shortCommit: "unknown", commitDate: "2026-12-07T00:00:00Z" };
  }
}

function buildPayload() {
  if (!fs.existsSync(SOURCE_DIR)) {
    throw new Error(`Missing upstream pstack directory at ${SOURCE_DIR}`);
  }

  const pluginJson = JSON.parse(readUtf8(path.join(SOURCE_DIR, ".cursor-plugin", "plugin.json")));
  const readme = readUtf8(path.join(SOURCE_DIR, "README.md"));
  const { skillWhen, principleMeta, playbookMeta, readmeExamples } = parseReadmeTables(readme);
  const git = getGitInfo();

  const skillDirs = fs
    .readdirSync(path.join(SOURCE_DIR, "skills"), { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .map((d) => d.name)
    .sort();

  const workflowSlugs = skillDirs.filter((s) => !s.startsWith("principle-"));
  const principleSlugs = skillDirs.filter((s) => s.startsWith("principle-"));
  const playbookFiles = fs
    .readdirSync(path.join(SOURCE_DIR, "skills", "poteto-mode", "playbooks"))
    .filter((f) => f.endsWith(".md"))
    .sort();
  const playbookSlugs = playbookFiles.map((f) => f.replace(/\.md$/, ""));

  const details = new Map();

  const skills = workflowSlugs.map((slug) => {
    const dir = path.join(SOURCE_DIR, "skills", slug);
    const skillPath = path.join(dir, "SKILL.md");
    const raw = readUtf8(skillPath);
    const { data, body } = parseFrontmatter(raw);
    const allFiles = listFilesRecursive(dir);
    const subfiles = summarizeSubfiles(dir, allFiles, "SKILL.md");
    const headings = extractHeadings(body);
    const refs = findCrossRefs(body, slug, workflowSlugs, principleSlugs, playbookSlugs);
    const sourcePath = `skills/${slug}/SKILL.md`;
    const readmeExampleKey = slug === "poteto-help" ? "help" : slug;

    details.set(`skill/${slug}`, {
      kind: "skill",
      slug,
      sourcePath,
      githubUrl: `${GITHUB_BASE}/${sourcePath}`,
      rawMarkdown: raw,
      bodyMarkdown: body,
      headings,
      subfiles,
    });

    return {
      kind: "skill",
      slug,
      name: typeof data.name === "string" ? data.name : slug,
      slashCommand: `/${slug}`,
      claudeCommand: `/pstack:${slug}`,
      description: typeof data.description === "string" ? data.description : "",
      useWhenEn: skillWhen.get(slug) || (typeof data.description === "string" ? data.description : ""),
      readmeExample: readmeExamples.get(readmeExampleKey) || null,
      disableModelInvocation: data["disable-model-invocation"] === true,
      icon: typeof data.icon === "string" ? data.icon : null,
      color: typeof data.color === "string" ? data.color : null,
      paths: Array.isArray(data.paths) ? data.paths : [],
      lineCount: raw.split("\n").length,
      charCount: raw.length,
      estTokens: Math.ceil(raw.length / 4),
      wordCount: countWords(body),
      extraFileCount: subfiles.total,
      refs,
      sourcePath,
      githubUrl: `${GITHUB_BASE}/${sourcePath}`,
    };
  });

  const principles = principleSlugs.map((slug) => {
    const dir = path.join(SOURCE_DIR, "skills", slug);
    const skillPath = path.join(dir, "SKILL.md");
    const raw = readUtf8(skillPath);
    const { data, body } = parseFrontmatter(raw);
    const headings = extractHeadings(body);
    const meta = principleMeta.get(slug);
    const refs = findCrossRefs(body, slug, workflowSlugs, principleSlugs, playbookSlugs);
    const sourcePath = `skills/${slug}/SKILL.md`;
    const headingTitle = headings.find((h) => h.level === 1)?.text || slug.replace(/^principle-/, "");

    details.set(`principle/${slug}`, {
      kind: "principle",
      slug,
      sourcePath,
      githubUrl: `${GITHUB_BASE}/${sourcePath}`,
      rawMarkdown: raw,
      bodyMarkdown: body,
      headings,
      subfiles: { total: 0, preview: [], groups: [] },
    });

    return {
      kind: "principle",
      slug,
      shortName: meta?.shortName || slug.replace(/^principle-/, ""),
      title: headingTitle,
      group: meta?.group || "core",
      ruleEn: meta?.rule || (typeof data.description === "string" ? data.description : ""),
      description: typeof data.description === "string" ? data.description : "",
      slashCommand: `/${slug}`,
      claudeCommand: `/pstack:${slug}`,
      disableModelInvocation: data["disable-model-invocation"] === true,
      lineCount: raw.split("\n").length,
      charCount: raw.length,
      estTokens: Math.ceil(raw.length / 4),
      wordCount: countWords(body),
      refs,
      sourcePath,
      githubUrl: `${GITHUB_BASE}/${sourcePath}`,
    };
  });

  const playbooks = playbookSlugs.map((slug) => {
    const filePath = path.join(SOURCE_DIR, "skills", "poteto-mode", "playbooks", `${slug}.md`);
    const raw = readUtf8(filePath);
    const { body } = parseFrontmatter(raw);
    const headings = extractHeadings(body);
    const meta = playbookMeta.get(slug);
    const steps = extractNumberedSteps(body);
    const refs = findCrossRefs(body, slug, workflowSlugs, principleSlugs, playbookSlugs);
    const sourcePath = `skills/poteto-mode/playbooks/${slug}.md`;
    const title = headings[0]?.text || meta?.label || slug;

    details.set(`playbook/${slug}`, {
      kind: "playbook",
      slug,
      sourcePath,
      githubUrl: `${GITHUB_BASE}/${sourcePath}`,
      rawMarkdown: raw,
      bodyMarkdown: body,
      headings,
      steps,
      subfiles: { total: 0, preview: [], groups: [] },
    });

    return {
      kind: "playbook",
      slug,
      title,
      label: meta?.label || title.toLowerCase(),
      summaryEn: meta?.summary || "",
      stepCount: steps.length,
      lineCount: raw.split("\n").length,
      charCount: raw.length,
      estTokens: Math.ceil(raw.length / 4),
      wordCount: countWords(body),
      refs,
      sourcePath,
      githubUrl: `${GITHUB_BASE}/${sourcePath}`,
    };
  });

  const agentFiles = fs
    .readdirSync(path.join(SOURCE_DIR, "agents"))
    .filter((f) => f.endsWith(".md"))
    .sort();

  const agents = agentFiles.map((file) => {
    const slug = file.replace(/\.md$/, "");
    const raw = readUtf8(path.join(SOURCE_DIR, "agents", file));
    const { data, body } = parseFrontmatter(raw);
    const headings = extractHeadings(body);
    const refs = findCrossRefs(body, slug, workflowSlugs, principleSlugs, playbookSlugs);
    const sourcePath = `agents/${file}`;

    details.set(`agent/${slug}`, {
      kind: "agent",
      slug,
      sourcePath,
      githubUrl: `${GITHUB_BASE}/${sourcePath}`,
      rawMarkdown: raw,
      bodyMarkdown: body,
      headings,
      subfiles: { total: 0, preview: [], groups: [] },
    });

    return {
      kind: "agent",
      slug,
      name: typeof data.name === "string" ? data.name : slug,
      description: typeof data.description === "string" ? data.description : "",
      model: typeof data.model === "string" ? data.model : null,
      isBackground: data.is_background === true,
      lineCount: raw.split("\n").length,
      charCount: raw.length,
      estTokens: Math.ceil(raw.length / 4),
      wordCount: countWords(body),
      refs,
      sourcePath,
      githubUrl: `${GITHUB_BASE}/${sourcePath}`,
    };
  });

  const bennyDir = path.join(SOURCE_DIR, "automations", "benny");
  const bennyReadme = readUtf8(path.join(bennyDir, "README.md"));
  const bennyFiles = listFilesRecursive(bennyDir);
  const bennySubfiles = summarizeSubfiles(bennyDir, bennyFiles, "README.md");

  details.set("automation/benny", {
    kind: "automation",
    slug: "benny",
    sourcePath: "automations/benny/README.md",
    githubUrl: `${GITHUB_TREE}/automations/benny`,
    rawMarkdown: bennyReadme,
    bodyMarkdown: bennyReadme,
    headings: extractHeadings(bennyReadme),
    subfiles: bennySubfiles,
  });

  const automations = [
    {
      kind: "automation",
      slug: "benny",
      name: "benny",
      description:
        "Two Cursor automations for Slack issue reports: triage each report, then reproduce confirmed bugs with real UI evidence and optionally prepare a small draft fix.",
      cursorOnly: true,
      fileCount: bennyFiles.length,
      lineCount: bennyReadme.split("\n").length,
      sourcePath: "automations/benny/README.md",
      githubUrl: `${GITHUB_TREE}/automations/benny`,
    },
  ];

  const guideFiles = fs
    .readdirSync(path.join(SOURCE_DIR, "docs", "guide"))
    .filter((f) => f.endsWith(".md"))
    .sort();

  const guides = guideFiles.map((file, idx) => {
    const slug = file.replace(/\.md$/, "").toLowerCase();
    const raw = readUtf8(path.join(SOURCE_DIR, "docs", "guide", file));
    const headings = extractHeadings(raw);
    const sourcePath = `docs/guide/${file}`;
    return {
      slug,
      order: idx,
      title: headings[0]?.text || slug,
      lineCount: raw.split("\n").length,
      charCount: raw.length,
      estTokens: Math.ceil(raw.length / 4),
      wordCount: countWords(raw),
      sourcePath,
      githubUrl: `${GITHUB_BASE}/${sourcePath}`,
    };
  });

  const usedByMap = new Map();
  for (const s of [...skills, ...principles]) {
    usedByMap.set(s.slug, { skills: [], playbooks: [] });
  }
  for (const s of skills) {
    for (const target of [...s.refs.skills, ...s.refs.principles]) {
      usedByMap.get(target)?.skills.push(s.slug);
    }
  }
  for (const p of playbooks) {
    for (const target of [...p.refs.skills, ...p.refs.principles]) {
      usedByMap.get(target)?.playbooks.push(p.slug);
    }
  }

  for (const s of skills) {
    const entry = usedByMap.get(s.slug);
    s.referencedBy = {
      skills: entry.skills.sort(),
      playbooks: entry.playbooks.sort(),
    };
  }
  for (const p of principles) {
    const entry = usedByMap.get(p.slug);
    p.referencedBy = {
      skills: entry.skills.sort(),
      playbooks: entry.playbooks.sort(),
    };
  }

  const workerRaw = readUtf8(path.join(SOURCE_DIR, "skills", "poteto-mode", "worker.md"));
  const claudeAdapterRaw = readUtf8(path.join(SOURCE_DIR, "docs", "harness", "claude-code.md"));
  const potetoModeSkill = skills.find((s) => s.slug === "poteto-mode");
  const avgPlaybookChars = Math.round(
    playbooks.reduce((sum, p) => sum + p.charCount, 0) / playbooks.length,
  );
  const avgPrincipleChars = Math.round(
    principles.reduce((sum, p) => sum + p.charCount, 0) / principles.length,
  );
  const totalWorkflowChars = skills.reduce((sum, s) => sum + s.charCount, 0);
  const autoInvocableSkills = skills
    .filter((s) => !s.disableModelInvocation)
    .map((s) => s.slug);

  const catalog = {
    meta: {
      name: pluginJson.name,
      displayName: pluginJson.displayName,
      version: pluginJson.version,
      description: pluginJson.description,
      author: pluginJson.author?.name || "Lauren Tan",
      authorHandle: "@poteto",
      license: pluginJson.license,
      homepage: pluginJson.homepage,
      repository: pluginJson.repository,
      commit: git.commit,
      shortCommit: git.shortCommit,
      commitDate: git.commitDate,
      counts: {
        totalSkills: skills.length + principles.length,
        workflowSkills: skills.length,
        principles: principles.length,
        playbooks: playbooks.length,
        agents: agents.length,
        automations: automations.length,
        guides: guides.length,
      },
      contextBenchmarks: {
        potetoModeChars: potetoModeSkill?.charCount ?? 0,
        workerChars: workerRaw.length,
        claudeAdapterChars: claudeAdapterRaw.length,
        avgPlaybookChars,
        avgPrincipleChars,
        totalWorkflowChars,
        autoInvocableSkills,
        typicalCursorRunChars:
          (potetoModeSkill?.charCount ?? 0) +
          workerRaw.length +
          avgPlaybookChars +
          avgPrincipleChars * 3,
        typicalClaudeRunChars:
          (potetoModeSkill?.charCount ?? 0) +
          workerRaw.length +
          avgPlaybookChars +
          avgPrincipleChars * 3 +
          claudeAdapterRaw.length,
      },
    },
    skills,
    principles,
    playbooks,
    agents,
    automations,
    guides,
  };

  return { catalog, details };
}

function stableStringify(obj) {
  return `${JSON.stringify(obj, null, 2)}\n`;
}

function main() {
  const { catalog, details } = buildPayload();
  const expectedFiles = new Map();
  expectedFiles.set(path.join(OUT_DIR, "catalog.json"), stableStringify(catalog));

  for (const [key, value] of details.entries()) {
    expectedFiles.set(path.join(DETAILS_DIR, `${key}.json`), stableStringify(value));
  }

  if (CHECK_MODE) {
    const drift = [];
    for (const [filePath, expected] of expectedFiles.entries()) {
      if (!fs.existsSync(filePath)) {
        drift.push(`MISSING ${path.relative(ROOT, filePath)}`);
        continue;
      }
      const actual = fs.readFileSync(filePath, "utf8");
      if (actual !== expected) {
        drift.push(`CHANGED ${path.relative(ROOT, filePath)}`);
      }
    }
    if (drift.length > 0) {
      console.error("pstack extracted data drift detected:");
      for (const line of drift) {
        console.error(`  - ${line}`);
      }
      process.exit(1);
    }
    console.log(
      `OK extract:check (${catalog.meta.counts.workflowSkills} workflow skills, ${catalog.meta.counts.principles} principles, ${catalog.meta.counts.playbooks} playbooks, ${catalog.meta.counts.agents} agents, ${catalog.meta.counts.automations} automation)`
    );
    return;
  }

  fs.rmSync(OUT_DIR, { recursive: true, force: true });
  for (const [filePath, content] of expectedFiles.entries()) {
    fs.mkdirSync(path.dirname(filePath), { recursive: true });
    fs.writeFileSync(filePath, content, "utf8");
  }

  const catalogSizeKb = (Buffer.byteLength(stableStringify(catalog)) / 1024).toFixed(1);
  console.log(
    `Generated ${expectedFiles.size} files (catalog.json = ${catalogSizeKb} KB): ` +
      `${catalog.meta.counts.workflowSkills} workflow skills, ` +
      `${catalog.meta.counts.principles} principles, ` +
      `${catalog.meta.counts.playbooks} playbooks, ` +
      `${catalog.meta.counts.agents} agents, ` +
      `${catalog.meta.counts.automations} automation, ` +
      `${catalog.meta.counts.guides} guides.`
  );
}

main();
