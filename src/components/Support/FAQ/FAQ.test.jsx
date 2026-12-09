import React from "react";
import { render, screen, fireEvent, cleanup } from "@testing-library/react";
import { describe, it, expect, afterEach } from "vitest";
import FAQ from ".";

describe("FAQ", () => {
  afterEach(() => {
    cleanup();
  });

  it("shows and hides an answer when a question is clicked", () => {
    render(<FAQ />);

    const question = screen.getByRole("button", {
      name: /what is unfold/i,
    });

    expect(question.getAttribute("aria-expanded")).toBe("false");
    expect(screen.queryByText(/reading support application/i)).toBeNull();

    fireEvent.click(question);

    expect(question.getAttribute("aria-expanded")).toBe("true");
    expect(screen.getByText(/reading support application/i)).not.toBeNull();

    fireEvent.click(question);

    expect(question.getAttribute("aria-expanded")).toBe("false");
    expect(screen.queryByText(/reading support application/i)).toBeNull();
  });
});
