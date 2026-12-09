import React from "react";
import { render, screen, fireEvent, cleanup } from "@testing-library/react";
import { describe, it, expect, vi, afterEach } from "vitest";
import SearchFiles from ".";

vi.mock("../SpeechToText", () => ({
  default: ({ onTranscript }) => (
    <button type="button" onClick={() => onTranscript("Transcript text")}>
      Dictate
    </button>
  ),
}));

describe("SearchFiles", () => {
  afterEach(() => {
    cleanup();
    vi.clearAllMocks();
  });

  it("updates the search input when the user types", () => {
    const setSearchTerm = vi.fn();

    render(
      <SearchFiles
        searchTerm=""
        setSearchTerm={setSearchTerm}
        onSearch={vi.fn()}
      />,
    );

    const input = screen.getByPlaceholderText("Search for a file...");

    fireEvent.change(input, {
      target: { value: "My document" },
    });

    expect(setSearchTerm).toHaveBeenCalledWith("My document");
  });

  it("submits the search term when the search button is clicked", () => {
    const onSearch = vi.fn();

    render(
      <SearchFiles
        searchTerm="My document"
        setSearchTerm={vi.fn()}
        onSearch={onSearch}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: "Search files" }));

    expect(onSearch).toHaveBeenCalledWith("My document");
  });

  it("passes speech transcripts to setSearchTerm", () => {
    const setSearchTerm = vi.fn();

    render(
      <SearchFiles
        searchTerm=""
        setSearchTerm={setSearchTerm}
        onSearch={vi.fn()}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: "Dictate" }));

    expect(setSearchTerm).toHaveBeenCalledWith("Transcript text");
  });
});
