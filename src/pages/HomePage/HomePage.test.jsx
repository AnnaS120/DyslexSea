import React from "react";
import { render, screen, fireEvent, cleanup } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import HomePage from ".";

vi.mock("../../components/FileSelection", () => ({
  default: () => <div>File Selection</div>,
}));

vi.mock("../../components/FileColourSelector", () => ({
  default: () => <div>Colour Selector</div>,
  getFileColour: vi.fn(() => null),
}));

vi.mock("../../components/SearchFiles", () => ({
  default: ({ searchTerm, setSearchTerm, onSearch }) => (
    <div>
      <input
        aria-label="Search documents"
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value)}
      />
      <button onClick={() => onSearch(searchTerm)}>Search</button>
    </div>
  ),
}));

describe("HomePage", () => {
  beforeEach(() => {
    localStorage.setItem("user_id", "1");
    vi.stubGlobal("fetch", vi.fn());
  });

  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
    localStorage.clear();
  });

  it("displays saved documents fetched from the backend", async () => {
    fetch.mockResolvedValue({
      ok: true,
      json: async () => [
        {
          file_id: 1,
          title: "Example.pdf",
          color: null,
          pdf_url: "https://example.com/example.pdf",
        },
      ],
    });

    render(
      <MemoryRouter>
        <HomePage />
      </MemoryRouter>,
    );

    expect(await screen.findByText("Example.pdf")).not.toBeNull();
  });

  it("filters documents when a search is submitted", async () => {
    fetch.mockResolvedValue({
      ok: true,
      json: async () => [
        {
          file_id: 1,
          title: "Example.pdf",
          color: null,
          pdf_url: "https://example.com/example.pdf",
        },
        {
          file_id: 2,
          title: "Notes.pdf",
          color: null,
          pdf_url: "https://example.com/notes.pdf",
        },
      ],
    });

    render(
      <MemoryRouter>
        <HomePage />
      </MemoryRouter>,
    );

    expect(await screen.findByText("Example.pdf")).not.toBeNull();

    expect(screen.getByText("Notes.pdf")).not.toBeNull();

    fireEvent.change(screen.getByLabelText("Search documents"), {
      target: { value: "Example" },
    });

    fireEvent.click(screen.getByRole("button", { name: "Search" }));

    expect(screen.getByText("Example.pdf")).not.toBeNull();

    expect(screen.queryByText("Notes.pdf")).toBeNull();
  });
});
