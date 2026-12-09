import { FONT_OPTIONS, DEFAULT_FONT } from "../../components/FontSelector/fonts";
import { MIN_SIZE, MAX_SIZE, DEFAULT_SIZE } from "../../components/FontSizeSelector/sizes";
import { COLOUR_OPTIONS, DEFAULT_COLOUR } from "../../components/TextColourSelector/colours";
import { BACKGROUND_OPTIONS, DEFAULT_BACKGROUND } from "../../components/BackgroundColourSelector/colours";
import { MIN_WIDTH, MAX_WIDTH, DEFAULT_WIDTH } from "../../components/TextWidthSelector/widths";
import { MIN_SPACING, MAX_SPACING, DEFAULT_SPACING } from "../../components/LineSpacingSelector/spacing";

const API_URL = import.meta.env.PROD
    ? "/api"
    : "http://localhost:3000";

export const DEFAULT_PREFERENCES = {
  font: DEFAULT_FONT,
  fontSize: DEFAULT_SIZE,
  textColour: DEFAULT_COLOUR,
  backgroundColour: DEFAULT_BACKGROUND,
  textWidth: DEFAULT_WIDTH,
  lineSpacing: DEFAULT_SPACING,
};

function isOneOf(value, options) {
  return options.some((option) => option.value === value);
}

function isInRange(value, min, max) {
  return typeof value === "number" && Number.isFinite(value) && value >= min && value <= max;
}

// Turn whatever the backend stored into a full, valid set of preferences.
// Anything missing or invalid (e.g. a font that's since been removed) falls back to its default.
export function normalisePreferences(saved) {
  if (!saved || typeof saved !== "object") {
    return { ...DEFAULT_PREFERENCES };
  }

  return {
    font: isOneOf(saved.font, FONT_OPTIONS) ? saved.font : DEFAULT_PREFERENCES.font,
    fontSize: isInRange(saved.fontSize, MIN_SIZE, MAX_SIZE)
      ? saved.fontSize
      : DEFAULT_PREFERENCES.fontSize,
    textColour: isOneOf(saved.textColour, COLOUR_OPTIONS)
      ? saved.textColour
      : DEFAULT_PREFERENCES.textColour,
    backgroundColour: isOneOf(saved.backgroundColour, BACKGROUND_OPTIONS)
      ? saved.backgroundColour
      : DEFAULT_PREFERENCES.backgroundColour,
    textWidth: isInRange(saved.textWidth, MIN_WIDTH, MAX_WIDTH)
      ? saved.textWidth
      : DEFAULT_PREFERENCES.textWidth,
    lineSpacing: isInRange(saved.lineSpacing, MIN_SPACING, MAX_SPACING)
      ? saved.lineSpacing
      : DEFAULT_PREFERENCES.lineSpacing,
  };
}

// Save a document's reading preferences. Returns the preferences the backend stored.
export async function savePreferences(fileId, userId, preferences) {
  const response = await fetch(
    `${API_URL}/files/${encodeURIComponent(fileId)}/preferences`,
    {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ user_id: userId, preferences }),
    },
  );

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.error || "Could not save your preferences. Please try again.");
  }

  return data.preferences ?? preferences;
}
