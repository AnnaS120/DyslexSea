const KEEP_HYPHEN_PREFIXES = new Set([
  "socio", "self", "well", "non", "co", "cross", "long", "short",
  "high", "low", "pre", "post", "multi", "inter", "semi", "anti",
  "meta", "full", "part", "half", "first", "second", "third",
  "large", "small", "real", "old", "ill", "so", "un", "re", "ex",
]);

export function fixBrokenHyphens(text) {
  if (!text) return text;

  
  return text.replace(/([A-Za-z]+)-\s+([a-z]+)/g, (match, first, second) =>
    KEEP_HYPHEN_PREFIXES.has(first.toLowerCase())
      ? `${first}-${second}`
      : first + second
  );
}