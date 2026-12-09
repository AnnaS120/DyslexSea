import React from "react";
import { render, screen, fireEvent, cleanup } from "@testing-library/react";
import { describe, it, expect, vi, afterEach } from "vitest";
import SpeechToText from ".";

const { mockUseSpeechToText } = vi.hoisted(() => ({
  mockUseSpeechToText: vi.fn(),
}));

vi.mock("react-hook-speech-to-text", () => ({
  default: mockUseSpeechToText,
}));

describe("SpeechToText", () => {
  afterEach(() => {
    cleanup();
    vi.clearAllMocks();
  });

  it("starts and pauses speech recording", async () => {
    const startSpeechToText = vi.fn();
    const stopSpeechToText = vi.fn();

    mockUseSpeechToText.mockReturnValue({
      interimResult: "",
      results: [],
      startSpeechToText,
      stopSpeechToText,
      isRecording: false,
      error: "",
    });

    const { rerender } = render(<SpeechToText onTranscript={vi.fn()} />);

    fireEvent.click(screen.getByRole("button", { name: "Dictate" }));

    expect(startSpeechToText).toHaveBeenCalledTimes(1);

    mockUseSpeechToText.mockReturnValue({
      interimResult: "",
      results: [],
      startSpeechToText,
      stopSpeechToText,
      isRecording: true,
      error: "",
    });

    rerender(<SpeechToText onTranscript={vi.fn()} />);

    fireEvent.click(screen.getByRole("button", { name: "Pause recording" }));

    expect(stopSpeechToText).toHaveBeenCalledTimes(1);
  });

  it("passes interim and final speech results to onTranscript", () => {
    const onTranscript = vi.fn();

    mockUseSpeechToText.mockReturnValue({
      interimResult: "Hello",
      results: [],
      startSpeechToText: vi.fn(),
      stopSpeechToText: vi.fn(),
      isRecording: true,
      error: "",
    });

    const { rerender } = render(<SpeechToText onTranscript={onTranscript} />);

    expect(onTranscript).toHaveBeenCalledWith("Hello");

    mockUseSpeechToText.mockReturnValue({
      interimResult: "",
      results: [{ transcript: "Hello world" }],
      startSpeechToText: vi.fn(),
      stopSpeechToText: vi.fn(),
      isRecording: true,
      error: "",
    });

    rerender(<SpeechToText onTranscript={onTranscript} />);

    await expect(onTranscript).toHaveBeenCalledWith("Hello world");
  });
});
