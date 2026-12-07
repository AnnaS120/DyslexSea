import { describe, it, expect, vi, afterEach } from "vitest";
import { screen, render, cleanup, fireEvent } from "@testing-library/react";

import * as matchers from "@testing-library/jest-dom/matchers";
expect.extend(matchers);

import ViewToggle, { VIEW_ORIGINAL, VIEW_TEXT } from ".";

describe("ViewToggle component", () => {
    afterEach(() => {
        cleanup();
    });

    it("renders both options", () => {
        render(<ViewToggle />);

        expect(screen.getByRole("button", { name: /original file/i })).toBeInTheDocument();
        expect(screen.getByRole("button", { name: /text editor/i })).toBeInTheDocument();
    });

    it("selects the text editor by default", () => {
        render(<ViewToggle />);

        expect(screen.getByRole("button", { name: /text editor/i })).toHaveAttribute("aria-pressed", "true");
        expect(screen.getByRole("button", { name: /original file/i })).toHaveAttribute("aria-pressed", "false");
    });

    it("reflects a value passed in", () => {
        render(<ViewToggle value={VIEW_ORIGINAL} />);

        expect(screen.getByRole("button", { name: /original file/i })).toHaveAttribute("aria-pressed", "true");
        expect(screen.getByRole("button", { name: /text editor/i })).toHaveAttribute("aria-pressed", "false");
    });

    it("calls onChange with the chosen view", () => {
        const handleChange = vi.fn();
        render(<ViewToggle value={VIEW_TEXT} onChange={handleChange} />);

        fireEvent.click(screen.getByRole("button", { name: /original file/i }));

        expect(handleChange).toHaveBeenCalledWith(VIEW_ORIGINAL);
    });

    it("does not call onChange when the selected option is clicked again", () => {
        const handleChange = vi.fn();
        render(<ViewToggle value={VIEW_TEXT} onChange={handleChange} />);

        fireEvent.click(screen.getByRole("button", { name: /text editor/i }));

        expect(handleChange).not.toHaveBeenCalled();
    });
});
