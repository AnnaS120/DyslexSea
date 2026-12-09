import React from "react";
import { render, screen, fireEvent, cleanup } from "@testing-library/react";
import { describe, it, expect, vi, afterEach } from "vitest";
import Dictionary from ".";
import { DictionaryContext } from "../../context/DictionaryContext";

vi.mock("../../components/Backlink", () => ({
  default: () => <div>Back Link</div>,
}));

vi.mock("../../components/Dictionary/SearchWords", () => ({
  default: ({ searchTerm, setSearchTerm, onSearch }) => (
    <div>
      <input
        aria-label="Search words"
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value)}
      />
      <button onClick={() => onSearch(searchTerm)}>Search</button>
    </div>
  ),
}));

vi.mock("../../components/Dictionary/WordCard/WordCard", () => ({
  default: ({ word, onClick }) => (
    <button onClick={onClick}>{word.word}</button>
  ),
}));

vi.mock("../../components/Dictionary/WordDetails/WordDetails", () => ({
  default: ({ word, onClose }) => (
    <div>
      <p>{word.word} details</p>
      <button onClick={onClose}>Close</button>
    </div>
  ),
}));

describe("Dictionary", () => {
  afterEach(() => {
    cleanup();
  });

  it("displays saved words in alphabetical order", () => {
    const savedWords = [
      { id: 1, word: "Ocean", definition: "A large body of water" },
      { id: 2, word: "Apple", definition: "A fruit" },
      { id: 3, word: "Beach", definition: "An area of sand" },
    ];

    const { container } = render(
      <DictionaryContext.Provider value={{ savedWords }}>
        <Dictionary />
      </DictionaryContext.Provider>,
    );

    const wordCards = Array.from(
      container.querySelectorAll(".dictionary-word-list button"),
    ).map((button) => button.textContent);

    expect(wordCards).toEqual(["Apple", "Beach", "Ocean"]);
    expect(screen.getByText("3 words")).not.toBeNull();
  });

  it("filters saved words when a search is submitted", () => {
    const savedWords = [
      { id: 1, word: "Ocean", definition: "A large body of water" },
      { id: 2, word: "Apple", definition: "A fruit" },
      { id: 3, word: "Beach", definition: "An area of sand" },
    ];

    render(
      <DictionaryContext.Provider value={{ savedWords }}>
        <Dictionary />
      </DictionaryContext.Provider>,
    );

    fireEvent.change(screen.getByLabelText("Search words"), {
      target: { value: "Be" },
    });

    fireEvent.click(screen.getByRole("button", { name: "Search" }));

    expect(screen.getByText("Beach")).not.toBeNull();
    expect(screen.queryByText("Apple")).toBeNull();
    expect(screen.queryByText("Ocean")).toBeNull();
    expect(screen.getByText("1 words")).not.toBeNull();
  });
});
