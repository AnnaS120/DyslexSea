import React from "react";
import { FaVolumeUp, FaTimes } from "react-icons/fa";
import "./wordDetails.css";

export default function WordDetails({ word, onClose }) {
  if (!word) return null;

  const phonetic = word.phonetics?.find((item) => item.text)?.text || "";

  const audioUrl = word.phonetics?.find((item) => item.audio)?.audio || "";

  function handlePlayAudio() {
    window.speechSynthesis.cancel();

    if (!audioUrl) {
      const utterance = new SpeechSynthesisUtterance(word.word);
      utterance.lang = "en-GB";
      window.speechSynthesis.speak(utterance);
      return;
    }

    const audio = new Audio(
      audioUrl.startsWith("//") ? `https:${audioUrl}` : audioUrl,
    );

    let fallbackUsed = false;

    function useSpeechSynthesis() {
      if (fallbackUsed) return;
      fallbackUsed = true;

      const utterance = new SpeechSynthesisUtterance(word.word);
      utterance.lang = "en-GB";
      window.speechSynthesis.speak(utterance);
    }

    audio.onerror = useSpeechSynthesis;

    audio.play().catch(useSpeechSynthesis);
  }

  return (
    <div className="word-details">
      <button
        className="close-details"
        onClick={onClose}
        aria-label="Close definition"
      >
        <FaTimes />
      </button>

      <h2>{word.word}</h2>

      {phonetic && <p className="phonetic">{phonetic}</p>}

      <button className="pronunciation-button" onClick={handlePlayAudio}>
        <FaVolumeUp /> Listen
      </button>

      {word.meanings?.map((meaning, index) => (
        <div key={index} className="word-meaning">
          <h4>{meaning.partOfSpeech}</h4>

          {meaning.definitions?.map((definition, defIndex) => (
            <div key={defIndex} className="word-definition">
              <p>{definition.definition}</p>

              {definition.example && (
                <p className="word-example">Example: "{definition.example}"</p>
              )}
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}
