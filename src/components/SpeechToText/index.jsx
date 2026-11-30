import React, { useEffect } from "react";
import useSpeechToText from "react-hook-speech-to-text";
import { FaMicrophone, FaPause } from "react-icons/fa";
import "./speechToText.css";

export default function SpeechToText({ onTranscript }) {
  const {
    interimResult,
    results,
    startSpeechToText,
    stopSpeechToText,
    isRecording,
    error,
  } = useSpeechToText({
    continuous: true,
    useLegacyResults: false,
    speechRecognitionProperties: {
      lang: "en-GB",
      interimResults: true,
    },
  });

  // Update input when speaking
  useEffect(() => {
    if (interimResult && typeof onTranscript === "function") {
      onTranscript(interimResult);
    }
  }, [interimResult, onTranscript]);

  //final speech results
  useEffect(() => {
    if (results.length > 0 && typeof onTranscript === "function") {
      const lastResult = results[results.length - 1];
      onTranscript(lastResult.transcript);
    }
  }, [results, onTranscript]);

  // Start or pause the mic
  async function handleMicrophone() {
    try {
      if (isRecording) {
        stopSpeechToText();
      } else {
        await startSpeechToText();
      }
    } catch (err) {
      console.error("Speech recognition error:", err);
    }
  }

  return (
    <div className="speech-to-text">
      <div className="mic-tooltip">
        <button
          type="button"
          className="mic-button"
          onClick={handleMicrophone}
          aria-label={isRecording ? "Pause recording" : "Dictate"}
        >
          {isRecording ? <FaPause /> : <FaMicrophone />}
        </button>

        <span className="tooltip-text">
          {isRecording ? "Pause" : "Dictate"}
        </span>
      </div>

      {error && <p className="error">{error}</p>}
    </div>
  );
}
