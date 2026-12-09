import React from "react";
import { render, screen, fireEvent, cleanup } from "@testing-library/react";
import { describe, it, expect, vi, afterEach } from "vitest";
import SearchWords from ".";

vi.mock("../../SpeechToText", () => ({
  default: () => <div>Speech to text</div>,
}));

describe("SearchWords", () => {
  afterEach(() => {
    cleanup();
  });

  it("updates the search input and submits the search term", () => {
    const setSearchTerm = vi.fn();
    const onSearch = vi.fn();

    render(
      <SearchWords
        searchTerm=""
        setSearchTerm={setSearchTerm}
        onSearch={onSearch}
      />,
    );

    fireEvent.change(screen.getByPlaceholderText("Search for a word..."), {
      target: { value: "intelligent" },
    });

    expect(setSearchTerm).toHaveBeenCalledWith("intelligent");

    fireEvent.click(screen.getByRole("button", { name: "Search words" }));

    expect(onSearch).toHaveBeenCalledTimes(1);
    expect(onSearch).toHaveBeenCalledWith("");
  });
});
