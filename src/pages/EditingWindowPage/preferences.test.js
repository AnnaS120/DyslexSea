import { describe, it, expect, vi, afterEach } from "vitest";

import { DEFAULT_PREFERENCES, normalisePreferences, savePreferences } from "./preferences";

const validPreferences = {
  font: "Arial, Helvetica, sans-serif",
  fontSize: 24,
  textColour: "#4b3621",
  backgroundColour: "#DCEBF7",
  textWidth: 90,
  lineSpacing: 2.5,
};

describe("normalisePreferences", () => {
  it("returns the defaults when nothing has been saved", () => {
    expect(normalisePreferences(null)).toEqual(DEFAULT_PREFERENCES);
    expect(normalisePreferences(undefined)).toEqual(DEFAULT_PREFERENCES);
  });

  it("keeps valid saved preferences", () => {
    expect(normalisePreferences(validPreferences)).toEqual(validPreferences);
  });

  it("fills in missing preferences with defaults", () => {
    expect(normalisePreferences({ fontSize: 24 })).toEqual({
      ...DEFAULT_PREFERENCES,
      fontSize: 24,
    });
  });

  it("replaces invalid values with defaults", () => {
    const result = normalisePreferences({
      font: "Not A Real Font",
      fontSize: 999,
      textColour: "red",
      backgroundColour: 42,
      textWidth: "wide",
      lineSpacing: null,
    });

    expect(result).toEqual(DEFAULT_PREFERENCES);
  });
});

describe("savePreferences", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("sends a PATCH request with the user id and preferences", async () => {
    const mockFetch = vi.fn().mockResolvedValue({
      ok: true,
      json: () => Promise.resolve({ file_id: 7, preferences: validPreferences }),
    });
    vi.stubGlobal("fetch", mockFetch);

    const result = await savePreferences(7, "1", validPreferences);

    expect(mockFetch).toHaveBeenCalledWith(
      "http://localhost:3000/files/7/preferences",
      {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ user_id: "1", preferences: validPreferences }),
      },
    );
    expect(result).toEqual(validPreferences);
  });

  it("returns the sent preferences if the response doesn't include them", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({ ok: true, json: () => Promise.resolve({}) }),
    );

    expect(await savePreferences(7, "1", validPreferences)).toEqual(validPreferences);
  });

  it("throws the backend's error message when saving fails", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: false,
        json: () => Promise.resolve({ error: "Unable to locate paper" }),
      }),
    );

    await expect(savePreferences(7, "1", validPreferences)).rejects.toThrow(
      "Unable to locate paper",
    );
  });

  it("throws a friendly message when the response isn't JSON", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: false,
        json: () => Promise.reject(new SyntaxError("Unexpected token <")),
      }),
    );

    await expect(savePreferences(7, "1", validPreferences)).rejects.toThrow(
      "Could not save your preferences. Please try again.",
    );
  });
});
