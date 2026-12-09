import React from "react";
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { screen, render, cleanup, fireEvent } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Routes, Route } from "react-router-dom";

import * as matchers from "@testing-library/jest-dom/matchers";
expect.extend(matchers);

import SupportPage from ".";

const QUESTIONS = [
  "What is Unfold?",
  "How do I add a word to my dictionary?",
  "Can I change the reading settings?",
  "What file types are supported?",
  "Is my data kept private and secure?",
];

function renderSupport() {
  render(
    <MemoryRouter initialEntries={["/support"]}>
      <Routes>
        <Route path="/support" element={<SupportPage />} />
        <Route path="/" element={<h1>Documents page</h1>} />
      </Routes>
    </MemoryRouter>,
  );
}

function question(text) {
  return screen.getByRole("button", { name: text });
}

describe("Support page", () => {
  beforeEach(() => {
    // The contact form logs the message until it's connected to the backend
    vi.spyOn(console, "log").mockImplementation(() => {});
    renderSupport();
  });

  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  describe("layout", () => {
    it("shows the Support heading and intro", () => {
      expect(
        screen.getByRole("heading", { level: 1, name: "Support" }),
      ).toBeInTheDocument();

      expect(
        screen.getByText("Get help, find answers, or get in touch with us."),
      ).toBeInTheDocument();
    });

    it("shows a back link to the documents page", () => {
      expect(
        screen.getByRole("link", { name: /back to documents/i }),
      ).toHaveAttribute("href", "/");
    });

    it("goes to the documents page when the back link is clicked", async () => {
      await userEvent.click(
        screen.getByRole("link", { name: /back to documents/i }),
      );

      expect(
        await screen.findByRole("heading", { name: "Documents page" }),
      ).toBeInTheDocument();
    });

    it("shows the contact form and the FAQ", () => {
      expect(
        screen.getByRole("heading", { name: "Contact us" }),
      ).toBeInTheDocument();

      expect(
        screen.getByRole("heading", {
          name: "Frequently Asked Questions",
        }),
      ).toBeInTheDocument();
    });
  });

  describe("FAQ", () => {
    it("lists every question with all answers hidden", () => {
      QUESTIONS.forEach((text) => {
        expect(question(text)).toHaveAttribute("aria-expanded", "false");
      });

      expect(document.querySelectorAll(".faq-answer")).toHaveLength(0);
    });

    it("shows an answer when its question is clicked", () => {
      fireEvent.click(question("What is Unfold?"));

      expect(question("What is Unfold?")).toHaveAttribute(
        "aria-expanded",
        "true",
      );

      expect(
        screen.getByText(/Unfold is a reading support application/),
      ).toBeInTheDocument();
    });

    it("hides the answer when the question is clicked again", () => {
      fireEvent.click(question("What is Unfold?"));
      fireEvent.click(question("What is Unfold?"));

      expect(question("What is Unfold?")).toHaveAttribute(
        "aria-expanded",
        "false",
      );

      expect(
        screen.queryByText(/Unfold is a reading support application/),
      ).not.toBeInTheDocument();
    });

    it("keeps only one answer open at a time", () => {
      fireEvent.click(question("What is Unfold?"));
      fireEvent.click(question("What file types are supported?"));

      expect(question("What is Unfold?")).toHaveAttribute(
        "aria-expanded",
        "false",
      );

      expect(question("What file types are supported?")).toHaveAttribute(
        "aria-expanded",
        "true",
      );

      expect(document.querySelectorAll(".faq-answer")).toHaveLength(1);

      const visibleAnswer = document.querySelector(".faq-answer");

      expect(visibleAnswer).toBeInTheDocument();
      expect(visibleAnswer.textContent.trim()).not.toBe("");
    });
  });

  describe("contact form", () => {
    it("has a required message box", () => {
      const textbox = screen.getByRole("textbox", {
        name: "Your message",
      });

      expect(textbox).toBeRequired();
      expect(textbox).toHaveValue("");
    });

    it("shows a confirmation after a message is sent", async () => {
      await userEvent.type(
        screen.getByRole("textbox", { name: "Your message" }),
        "I need help",
      );

      await userEvent.click(
        screen.getByRole("button", { name: /send message/i }),
      );

      expect(
        screen.getByRole("heading", { name: "Message sent!" }),
      ).toBeInTheDocument();

      expect(
        screen.queryByRole("textbox", { name: "Your message" }),
      ).not.toBeInTheDocument();

      expect(console.log).toHaveBeenCalledWith(
        "Support message submitted:",
        "I need help",
      );
    });

    it("brings back an empty form for another message", async () => {
      await userEvent.type(
        screen.getByRole("textbox", { name: "Your message" }),
        "I need help",
      );

      await userEvent.click(
        screen.getByRole("button", { name: /send message/i }),
      );

      await userEvent.click(
        screen.getByRole("button", { name: /send another message/i }),
      );

      expect(
        screen.queryByRole("heading", { name: "Message sent!" }),
      ).not.toBeInTheDocument();

      expect(screen.getByRole("textbox", { name: "Your message" })).toHaveValue(
        "",
      );
    });
  });
});
