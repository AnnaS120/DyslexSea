import React from "react";
import "./searchFiles.css";
import SpeechToText from "../SpeechToText";

import { FaSearch } from "react-icons/fa";

export default function SearchFiles({ searchTerm, setSearchTerm, onSearch }) {
  function handleSubmit(e) {
    e.preventDefault();
    onSearch(searchTerm);
  }

  return (
    <form className="search-bar" onSubmit={handleSubmit}>
      <input
        type="text"
        placeholder="Search for a file..."
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value)}
      />

      <SpeechToText onTranscript={setSearchTerm} />

      <div className="search-tooltip">
        <button
          type="submit"
          className="search-button"
          aria-label="Search files"
        >
          <FaSearch />
        </button>

        <span className="tooltip-text">Search files</span>
      </div>
    </form>
  );
}
