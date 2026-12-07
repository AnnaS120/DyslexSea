import React, { useEffect, useState } from "react";
import { FaVolumeUp, FaBookOpen, FaTimes } from "react-icons/fa";
import "./wordPopup.css";

const DICTIONARY_API = "https://api.dictionaryapi.dev/api/v2/entries/en";

export default function WordPopup({ word, onClose, onSave, position }) {
  const [definition, setDefinition] = useState(null);
  const [audio, setAudio] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!word) return;

    let cancelled = false;

    async function getDefinition() {
      try {
        setLoading(true);
        setError("");
        setDefinition(null);
        setAudio("");

        const response = await fetch(
          `${DICTIONARY_API}/${encodeURIComponent(word)}`,
        );

        if (!response.ok) {
          throw new Error("Definition not found.");
        }

        const data = await response.json();

        if (cancelled) return;

        const entry = data[0];
        const meaning = entry.meanings[0];

        setDefinition(
          meaning?.definitions[0]?.definition || "No definition available.",
        );

        const audioUrl = entry.phonetics?.find(
          (phonetic) => phonetic.audio,
        )?.audio;

        setAudio(audioUrl || "");
      } catch (err) {
        if (!cancelled) {
          setError(err.message);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    getDefinition();

    return () => {
      cancelled = true;
    };
  }, [word]);

  function playAudio() {
    if (audio) {
      new Audio(audio).play();
    } else {
      const utterance = new SpeechSynthesisUtterance(word);
      utterance.lang = "en-GB";
      window.speechSynthesis.speak(utterance);
    }
  }

  return (
    <div
      className="word-popup"
      style={{
        left: position.left,
        top: position.top,
      }}
    >
      <button
        className="popup-close"
        onClick={onClose}
        aria-label="Close dictionary popup"
      >
        <FaTimes />
      </button>

      <h3>{word}</h3>

      {loading && <p>Loading definition...</p>}

      {error && <p className="popup-error">{error}</p>}

      {definition && (
        <>
          <p className="word-definition">{definition}</p>

          <div className="popup-actions">
            <button onClick={playAudio} className="listen-word">
              <FaVolumeUp />
              Listen
            </button>

            <button
              onClick={() => onSave(word, definition)}
              className="save-word"
            >
              <FaBookOpen />
              Save to my dictionary
            </button>
          </div>
        </>
      )}
    </div>
  );
}
