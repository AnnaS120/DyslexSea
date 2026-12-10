import { fixBrokenHyphens } from "./cleanText";

const SECTION_NAMES = [
  "Abstract",
  "Keywords",
  "Introduction",
  "Background",
  "Literature review",
  "Theoretical framework",
  "Materials and methods",
  "Methodology",
  "Methods",
  "Method",
  "Participants",
  "Procedure",
  "Measures",
  "Data analysis",
  "Results",
  "Findings",
  "General discussion",
  "Discussion",
  "Limitations",
  "Conclusions",
  "Conclusion",
  "Acknowledgements",
  "Acknowledgments",
  "References",
  "Bibliography",
  "Appendix",
];

const namePattern = SECTION_NAMES.map((name) => name.replace(/ /g, "\\s+")).join("|");

const HEADING_PATTERN = new RegExp(
  `(^|\\n|[.?!]["')\\]]?[ \\t]+)[ \\t]*(?:(\\d{1,2}(?:\\.\\d{1,2})*)\\.?[ \\t]+)?(${namePattern})\\b[ \\t]*:?`,
  "gi",
);

function formatLabel(name) {
  const clean = name.replace(/\s+/g, " ");
  const lower = clean.toLowerCase();
  return lower.charAt(0).toUpperCase() + lower.slice(1);
}

function isHeading(text, boundary, number, name, endIndex) {
  if (name.charAt(0) !== name.charAt(0).toUpperCase()) return false;

  const after = text.slice(endIndex);

  if (/^[ \t]*(\n|$)/.test(after)) return true;

  const startsLine = boundary === "" || boundary === "\n";

  if (!startsLine && !number) return false;

  const nextChar = after.trimStart().charAt(0);

  return /[A-Z0-9(]/.test(nextChar);
}

export function splitIntoSections(text) {
  if (!text) return [];

  const blocks = [];
  let lastIndex = 0;

  for (const match of text.matchAll(HEADING_PATTERN)) {
    const [fullMatch, boundary, number, name] = match;
    const endIndex = match.index + fullMatch.length;

    if (!isHeading(text, boundary, number, name, endIndex)) continue;

    const headingStart = match.index + boundary.trimEnd().length;
    const before = text.slice(lastIndex, headingStart);

    if (before.trim()) {
      blocks.push({ type: "text", text: before.replace(/^\s+/, "") });
    }

    blocks.push({
      type: "heading",
      label: number ? `${number} ${formatLabel(name)}` : formatLabel(name),
    });

    lastIndex = endIndex;
  }

  const rest = text.slice(lastIndex);

  if (rest.trim()) {
    blocks.push({ type: "text", text: rest.replace(/^\s+/, "") });
  }

  return blocks;
}

export function buildReadingPages(pages) {
  let headingCount = 0;

  return pages.map((page) => ({
    ...page,
    blocks: splitIntoSections(fixBrokenHyphens(page.text ?? "")).map((block) =>
      block.type === "heading"
        ? { ...block, id: `section-${++headingCount}` }
        : block,
    ),
  }));
}

export function buildReadingBlocks(text) {
  return buildReadingPages([{ text }])[0].blocks;
}