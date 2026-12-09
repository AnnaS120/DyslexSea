import React from "react";
import { render, screen, fireEvent, cleanup } from "@testing-library/react";
import { describe, it, expect, vi, afterEach } from "vitest";
import "@testing-library/jest-dom/vitest";

import WordCard from "./WordCard";

describe("WordCard", () => {
  afterEach(() => {
    cleanup();
  });

  it("displays the word", () => {
    const word = {
      word: "intelligent",
    };

    render(<WordCard word={word} onClick={vi.fn()} />);

    expect(screen.getByText("intelligent")).toBeInTheDocument();
  });

  it("calls onClick when the word card is clicked", () => {
    const onClick = vi.fn();

    const word = {
      word: "intelligent",
    };

    render(<WordCard word={word} onClick={onClick} />);

    fireEvent.click(screen.getByRole("button"));

    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it("renders as a button", () => {
    const word = {
      word: "intelligent",
    };

    render(<WordCard word={word} onClick={vi.fn()} />);

    expect(screen.getByRole("button")).toHaveAttribute("type", "button");
  });
});
