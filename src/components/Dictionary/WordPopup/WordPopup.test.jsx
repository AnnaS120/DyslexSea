import React from "react";
import {
  render,
  screen,
  fireEvent,
  cleanup,
  waitFor,
} from "@testing-library/react";
import { describe, it, expect, vi, afterEach } from "vitest";
import WordPopup from ".";

describe("WordPopup", () => {
  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
  });

  it("displays the word definition and example", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => [
          {
            word: "intelligent",
            phonetics: [],
            meanings: [
              {
                definitions: [
                  {
                    definition: "Having or showing intelligence.",
                    example: "She is an intelligent student.",
                  },
                ],
              },
            ],
          },
        ],
      }),
    );

    render(
      <WordPopup
        word="intelligent"
        onClose={vi.fn()}
        onSave={vi.fn()}
        position={{ left: 100, top: 100 }}
      />,
    );

    expect(
      await screen.findByText("Having or showing intelligence."),
    ).not.toBeNull();

    expect(
      screen.getByText('Example: "She is an intelligent student."'),
    ).not.toBeNull();
  });

  it("saves the word and its definition when clicked", async () => {
    const onSave = vi.fn();

    const dictionaryData = {
      word: "intelligent",
      phonetics: [],
      meanings: [
        {
          definitions: [
            {
              definition: "Having or showing intelligence.",
              example: "She is an intelligent student.",
            },
          ],
        },
      ],
    };

    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => [dictionaryData],
      }),
    );

    render(
      <WordPopup
        word="intelligent"
        onClose={vi.fn()}
        onSave={onSave}
        position={{ left: 100, top: 100 }}
      />,
    );

    fireEvent.click(
      await screen.findByRole("button", {
        name: /save to my dictionary/i,
      }),
    );

    await waitFor(() => {
      expect(onSave).toHaveBeenCalledTimes(1);
      expect(onSave).toHaveBeenCalledWith("intelligent", dictionaryData);
    });
  });
});
