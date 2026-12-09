import React from "react";
import { render, screen, fireEvent, cleanup } from "@testing-library/react";
import { describe, it, expect, vi, afterEach } from "vitest";
import ContactForm from ".";

describe("ContactForm", () => {
  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it("displays a success message after submitting the form", () => {
    vi.spyOn(console, "log").mockImplementation(() => {});

    render(<ContactForm />);

    const message = screen.getByLabelText("Your message");

    fireEvent.change(message, {
      target: { value: "I need help with my document." },
    });

    fireEvent.click(screen.getByRole("button", { name: /send message/i }));

    expect(screen.getByText("Message sent!")).not.toBeNull();

    expect(screen.getByText(/thank you for contacting us/i)).not.toBeNull();

    expect(
      screen.getByRole("button", { name: /send another message/i }),
    ).not.toBeNull();

    expect(console.log).toHaveBeenCalledWith(
      "Support message submitted:",
      "I need help with my document.",
    );
  });
});
