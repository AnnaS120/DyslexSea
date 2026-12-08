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

        const dictionaryData = {
          word: entry.word,
          phonetics: entry.phonetics || [],
          meanings: entry.meanings || [],
        };

        setDefinition(dictionaryData);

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
    window.speechSynthesis.cancel();

    if (!audio) {
      const utterance = new SpeechSynthesisUtterance(word);
      utterance.lang = "en-GB";
      window.speechSynthesis.speak(utterance);
      return;
    }

    const audioPlayer = new Audio(
      audio.startsWith("//") ? `https:${audio}` : audio,
    );

    let fallbackUsed = false;

    function useSpeechSynthesis() {
      if (fallbackUsed) return;
      fallbackUsed = true;

      const utterance = new SpeechSynthesisUtterance(word);
      utterance.lang = "en-GB";
      window.speechSynthesis.speak(utterance);
    }

    audioPlayer.onerror = useSpeechSynthesis;

    audioPlayer.play().catch(useSpeechSynthesis);
  }

  const firstDefinition = definition?.meanings?.[0]?.definitions?.[0];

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
          <p className="word-definition">
            {firstDefinition?.definition || "No definition available."}
          </p>

          {firstDefinition?.example && (
            <p className="word-example">Example: "{firstDefinition.example}"</p>
          )}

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
