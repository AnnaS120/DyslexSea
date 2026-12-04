import { describe, it, expect, vi, afterEach } from "vitest";
import { screen, render, cleanup, fireEvent } from "@testing-library/react";

import * as matchers from "@testing-library/jest-dom/matchers";
expect.extend(matchers);

import LineSpacingSelector from ".";
import { MIN_SPACING, MAX_SPACING, SPACING_STEP, DEFAULT_SPACING } from "./spacing";

describe("LineSpacingSelector component", () => {
    afterEach(() => {
        cleanup();
    });

    it("renders a slider with the correct range and default value", () => {
        render(<LineSpacingSelector />);

        const slider = screen.getByRole("slider", { name: /line spacing/i });
        expect(slider).toHaveAttribute("min", String(MIN_SPACING));
        expect(slider).toHaveAttribute("max", String(MAX_SPACING));
        expect(slider).toHaveAttribute("step", String(SPACING_STEP));
        expect(slider).toHaveValue(String(DEFAULT_SPACING));
    });

    it("shows the current spacing to one decimal place", () => {
        render(<LineSpacingSelector />);

        expect(screen.getByText("1.5×")).toBeInTheDocument();
        expect(screen.getByRole("slider")).toHaveAttribute(
            "aria-valuetext",
            "1.5 times font size",
        );
    });

    it("reflects a value passed in", () => {
        render(<LineSpacingSelector value={3} />);

        expect(screen.getByRole("slider")).toHaveValue("3");
        expect(screen.getByText("3.0×")).toBeInTheDocument();
    });

    it("calls onChange with a rounded number when the slider moves", () => {
        const handleChange = vi.fn();
        render(<LineSpacingSelector onChange={handleChange} />);

        fireEvent.change(screen.getByRole("slider"), { target: { value: "2.3" } });

        expect(handleChange).toHaveBeenCalledWith(2.3);
    });
});
