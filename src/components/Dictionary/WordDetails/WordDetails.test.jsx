import React from "react";
import { render, screen, fireEvent, cleanup } from "@testing-library/react";
import { describe, it, expect, vi, afterEach } from "vitest";
import WordDetails from "./WordDetails";

describe("WordDetails", () => {
  afterEach(() => {
    cleanup();
  });

  it("displays the word, phonetic spelling, definition and example", () => {
    const word = {
      word: "intelligent",
      phonetics: [
        {
          text: "/ɪnˈtel.ɪ.dʒənt/",
          audio: "",
        },
      ],
      meanings: [
        {
          partOfSpeech: "adjective",
          definitions: [
            {
              definition: "Having or showing intelligence.",
              example: "She is an intelligent student.",
            },
          ],
        },
      ],
    };

    render(<WordDetails word={word} onClose={vi.fn()} />);

    expect(screen.getByText("intelligent")).not.toBeNull();
    expect(screen.getByText("/ɪnˈtel.ɪ.dʒənt/")).not.toBeNull();
    expect(screen.getByText("adjective")).not.toBeNull();
    expect(screen.getByText("Having or showing intelligence.")).not.toBeNull();
    expect(
      screen.getByText('Example: "She is an intelligent student."'),
    ).not.toBeNull();
  });

  it("calls onClose when the close button is clicked", () => {
    const onClose = vi.fn();

    const word = {
      word: "intelligent",
      phonetics: [],
      meanings: [],
    };

    render(<WordDetails word={word} onClose={onClose} />);

    fireEvent.click(screen.getByRole("button", { name: "Close definition" }));

    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("renders nothing when no word is provided", () => {
    const { container } = render(<WordDetails word={null} onClose={vi.fn()} />);

    expect(container.firstChild).toBeNull();
  });
});
