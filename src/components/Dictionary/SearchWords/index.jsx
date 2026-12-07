import React from "react";
import "./searchWords.css";
import SpeechToText from "../../SpeechToText";

import { FaSearch } from "react-icons/fa";

export default function SearchWords({ searchTerm, setSearchTerm, onSearch }) {
  function handleSubmit(e) {
    e.preventDefault();
    onSearch(searchTerm);
  }

  return (
    <form className="search-bar" onSubmit={handleSubmit}>
      <input
        type="text"
        placeholder="Search for a word..."
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value)}
      />

      <SpeechToText onTranscript={setSearchTerm} />

      <div className="search-tooltip">
        <button
          type="submit"
          className="search-button"
          aria-label="Search words"
        >
          <FaSearch />
        </button>

        <span className="tooltip-text">Search</span>
      </div>
    </form>
  );
}
