import { describe, it, expect, vi, afterEach } from "vitest";
import { screen, render, cleanup, fireEvent } from "@testing-library/react";

import * as matchers from "@testing-library/jest-dom/matchers";
expect.extend(matchers);

import FontSizeSelector from ".";
import { MIN_SIZE, MAX_SIZE, SIZE_STEP, DEFAULT_SIZE } from "./sizes";

describe("FontSizeSelector component", () => {
    afterEach(() => {
        cleanup();
    });

    it("renders a slider with the correct range and step", () => {
        render(<FontSizeSelector />);

        const slider = screen.getByRole("slider", { name: /font size/i });
        expect(slider).toHaveAttribute("min", String(MIN_SIZE));
        expect(slider).toHaveAttribute("max", String(MAX_SIZE));
        expect(slider).toHaveAttribute("step", String(SIZE_STEP));
    });

    it("shows the default size", () => {
        render(<FontSizeSelector />);

        expect(screen.getByText(`${DEFAULT_SIZE}px`)).toBeInTheDocument();
        expect(screen.getByRole("slider")).toHaveAttribute(
            "aria-valuetext",
            `${DEFAULT_SIZE} pixels`,
        );
    });

    it("reflects a value passed in", () => {
        render(<FontSizeSelector value={24} />);

        expect(screen.getByRole("slider")).toHaveValue("24");
        expect(screen.getByText("24px")).toBeInTheDocument();
    });

    it("calls onChange with a number when the slider moves", () => {
        const handleChange = vi.fn();
        render(<FontSizeSelector onChange={handleChange} />);

        fireEvent.change(screen.getByRole("slider"), { target: { value: "22" } });

        expect(handleChange).toHaveBeenCalledWith(22);
    });
});
