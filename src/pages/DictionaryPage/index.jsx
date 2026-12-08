import React, { useState } from "react";
import "./dictionary.css";
import { Link } from "react-router-dom";
import BackLink from "../../components/BackLink";

import SearchWords from "../../components/Dictionary/SearchWords";
import WordCard from "../../components/Dictionary/WordCard/WordCard";
import WordDetails from "../../components/Dictionary/WordDetails/WordDetails";

export default function Dictionary() {
  const [searchTerm, setSearchTerm] = useState("");
  const [submittedSearch, setSubmittedSearch] = useState("");

  const [savedWords, setSavedWords] = useState([]);

  const [selectedWord, setSelectedWord] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Filter and sort saved words alphabetically
  const filteredWords = savedWords
    .filter((item) =>
      item.word.toLowerCase().includes(submittedSearch.toLowerCase()),
    )
    .sort((a, b) => a.word.localeCompare(b.word));

  function handleSearch(value) {
    setSubmittedSearch(value);
  }

  // Fetch definition from API
  async function handleSelectWord(word) {
    try {
      setLoading(true);
      setError("");
      setSelectedWord(null);

      const response = await fetch(
        `http://localhost:5000/api/dictionary/${encodeURIComponent(word.word)}`,
      );

      if (!response.ok) {
        throw new Error("Definition not found");
      }

      const data = await response.json();

      setSelectedWord(data);
    } catch (error) {
      console.error("Error fetching definition:", error);
      setError("Unable to load the definition. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="dictionary-layout">
      <BackLink />
      <div className="dictionary-page">
        <div className="dictionary-heading">
          <h1>My Dictionary</h1>
          <p>Your personal collection of saved words.</p>
        </div>

        <SearchWords
          searchTerm={searchTerm}
          setSearchTerm={setSearchTerm}
          onSearch={handleSearch}
        />

        <section className="dictionary-content">
          <div className="dictionary-list-heading">
            <h2>Saved vocabulary</h2>
            <span>{filteredWords.length} words</span>
          </div>

          {filteredWords.length > 0 ? (
            <div className="dictionary-word-list">
              {filteredWords.map((word) => (
                <WordCard
                  key={word.id || word.word}
                  word={word}
                  onClick={() => handleSelectWord(word)}
                />
              ))}
            </div>
          ) : (
            <p className="dictionary-empty">
              {submittedSearch
                ? "No matching words found."
                : "You haven't saved any words yet. Select a word in a document and add it to your dictionary."}
            </p>
          )}

          {loading && (
            <p className="dictionary-loading">Loading definition...</p>
          )}

          {error && <p className="dictionary-error">{error}</p>}

          {selectedWord && (
            <WordDetails
              word={selectedWord}
              onClose={() => setSelectedWord(null)}
            />
          )}
        </section>
      </div>
    </main>
  );
}
