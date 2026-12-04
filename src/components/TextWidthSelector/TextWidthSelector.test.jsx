import { describe, it, expect, vi, afterEach } from "vitest";
import { screen, render, cleanup, fireEvent } from "@testing-library/react";

import * as matchers from "@testing-library/jest-dom/matchers";
expect.extend(matchers);

import TextWidthSelector from ".";
import { MIN_WIDTH, MAX_WIDTH, WIDTH_STEP, DEFAULT_WIDTH } from "./widths";

describe("TextWidthSelector component", () => {
    afterEach(() => {
        cleanup();
    });

    it("renders a slider with the correct range and default value", () => {
        render(<TextWidthSelector />);

        const slider = screen.getByRole("slider", { name: /text width/i });
        expect(slider).toHaveAttribute("min", String(MIN_WIDTH));
        expect(slider).toHaveAttribute("max", String(MAX_WIDTH));
        expect(slider).toHaveAttribute("step", String(WIDTH_STEP));
        expect(slider).toHaveValue(String(DEFAULT_WIDTH));
    });

    it("shows the current width", () => {
        render(<TextWidthSelector />);

        expect(screen.getByText(`${DEFAULT_WIDTH} characters`)).toBeInTheDocument();
        expect(screen.getByRole("slider")).toHaveAttribute(
            "aria-valuetext",
            `${DEFAULT_WIDTH} characters per line`,
        );
    });

    it("reflects a value passed in", () => {
        render(<TextWidthSelector value={90} />);

        expect(screen.getByRole("slider")).toHaveValue("90");
        expect(screen.getByText("90 characters")).toBeInTheDocument();
    });

    it("calls onChange with a number when the slider moves", () => {
        const handleChange = vi.fn();
        render(<TextWidthSelector onChange={handleChange} />);

        fireEvent.change(screen.getByRole("slider"), { target: { value: "55" } });

        expect(handleChange).toHaveBeenCalledWith(55);
    });
});
