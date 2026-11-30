import React, { useState, useEffect } from "react";
import "./searchFiles.css";
import useSpeechToText from "react-hook-speech-to-text";

export default function SearchFiles({ searchTerm, setSearchTerm }) {
  const [isListening, setIsListening] = useState(false);

  const { interimResult, startSpeechToText, stopSpeechToText, isRecording } =
    useSpeechToText({
      continuous: false,
      useLegacyResults: false,
      speechRecognitionProperties: {
        lang: "en-GB",
        interimResults: true,
      },
    });

  // Update search input with recognised speech
  useEffect(() => {
    if (interimResult) {
      setSearchTerm(interimResult);
    }
  }, [interimResult, setSearchTerm]);

  // Start recording
  function handleStart() {
    startSpeechToText();
    setIsListening(true);
  }

  // Stop recording
  function handleStop() {
    stopSpeechToText();
    setIsListening(false);
  }

  // Toggle microphone
  function handleMicrophone() {
    if (isListening || isRecording) {
      handleStop();
    } else {
      handleStart();
    }
  }

  // Keep indicator in sync with the hook
  useEffect(() => {
    setIsListening(isRecording);
  }, [isRecording]);

  return (
    <div className="search-bar">
      <input
        type="text"
        placeholder="Search for a file..."
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value)}
      />

      <button
        type="button"
        onClick={handleMicrophone}
        aria-label={isListening ? "Stop voice search" : "Start voice search"}
      >
        {isListening ? "Stop" : "mic"}
      </button>

      {isListening && <p>Listening... Speak now</p>}
    </div>
  );
}
