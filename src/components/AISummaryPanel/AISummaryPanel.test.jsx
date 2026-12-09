import { describe, it, expect, vi, afterEach } from "vitest";
import { screen, render, cleanup, fireEvent } from "@testing-library/react";

import * as matchers from "@testing-library/jest-dom/matchers";
expect.extend(matchers);

import AISummaryPanel, { AISummaryToggle } from ".";

describe("AISummaryToggle component", () => {
    afterEach(() => {
        cleanup();
    });

    it("says 'Show AI summary' when the window is closed", () => {
        render(<AISummaryToggle open={false} />);

        const button = screen.getByRole("button", { name: /show ai summary/i });
        expect(button).toBeInTheDocument();
        expect(button).toHaveAttribute("aria-expanded", "false");
    });

    it("says 'Hide AI summary' when the window is open", () => {
        render(<AISummaryToggle open={true} />);

        const button = screen.getByRole("button", { name: /hide ai summary/i });
        expect(button).toBeInTheDocument();
        expect(button).toHaveAttribute("aria-expanded", "true");
    });

    it("calls onToggle when clicked", () => {
        const handleToggle = vi.fn();
        render(<AISummaryToggle onToggle={handleToggle} />);

        fireEvent.click(screen.getByRole("button", { name: /show ai summary/i }));

        expect(handleToggle).toHaveBeenCalledTimes(1);
    });

    it("does not crash when clicked without onToggle", () => {
        render(<AISummaryToggle />);

        expect(() =>
            fireEvent.click(screen.getByRole("button", { name: /show ai summary/i }))
        ).not.toThrow();
    });
});

describe("AISummaryPanel component", () => {
    afterEach(() => {
        cleanup();
    });

    it("renders the AI Summary heading", () => {
        render(<AISummaryPanel summary="A summary." />);

        expect(screen.getByRole("heading", { name: "AI Summary" })).toBeInTheDocument();
    });

    it("shows the summary text", () => {
        render(<AISummaryPanel summary="This paper studies reading tools." />);

        expect(screen.getByText("This paper studies reading tools.")).toBeInTheDocument();
    });

    it("shows a loading message while the summary loads", () => {
        render(<AISummaryPanel summary={null} status="loading" />);

        expect(screen.getByText("Loading summary…")).toBeInTheDocument();
    });

    it("shows the error message when loading fails", () => {
        render(<AISummaryPanel status="error" error="Unable to locate paper" />);

        expect(screen.getByRole("alert")).toHaveTextContent("Unable to locate paper");
    });

    it("shows a default error message when none is given", () => {
        render(<AISummaryPanel status="error" />);

        expect(screen.getByRole("alert")).toHaveTextContent("Could not load the AI summary.");
    });

    it("tells the user when there is no summary", () => {
        render(<AISummaryPanel summary="" />);

        expect(
            screen.getByText("No AI summary is available for this document.")
        ).toBeInTheDocument();
    });
});
