import { describe, it, expect, vi, afterEach } from "vitest";
import { screen, render, cleanup } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import * as matchers from "@testing-library/jest-dom/matchers";
expect.extend(matchers);

import BackgroundColourSelector from ".";
import { BACKGROUND_OPTIONS, DEFAULT_BACKGROUND } from "./colours";

describe("BackgroundColourSelector component", () => {
    afterEach(() => {
        cleanup();
    });

    it("renders a swatch for every background colour", () => {
        render(<BackgroundColourSelector />);

        expect(screen.getByRole("radiogroup", { name: /background colour/i })).toBeInTheDocument();
        expect(screen.getAllByRole("radio")).toHaveLength(BACKGROUND_OPTIONS.length);

        BACKGROUND_OPTIONS.forEach((colour) => {
            expect(screen.getByRole("radio", { name: colour.label })).toBeInTheDocument();
        });
    });

    it("marks the default colour as selected when no value is given", () => {
        render(<BackgroundColourSelector />);

        const defaultLabel = BACKGROUND_OPTIONS.find((c) => c.value === DEFAULT_BACKGROUND).label;
        expect(screen.getByRole("radio", { name: defaultLabel })).toHaveAttribute("aria-checked", "true");
    });

    it("marks only the chosen colour as selected", () => {
        render(<BackgroundColourSelector value="#DCEBF7" />);

        expect(screen.getByRole("radio", { name: "Light blue" })).toHaveAttribute("aria-checked", "true");
        expect(screen.getByRole("radio", { name: "Cream" })).toHaveAttribute("aria-checked", "false");
    });

    it("calls onChange with the colour value when a swatch is clicked", async () => {
        const handleChange = vi.fn();
        render(<BackgroundColourSelector onChange={handleChange} />);

        await userEvent.click(screen.getByRole("radio", { name: "Peach" }));

        expect(handleChange).toHaveBeenCalledWith("#FFDAB9");
    });

    it("disables the swatches and shows a hint when disabled", async () => {
        const handleChange = vi.fn();
        render(<BackgroundColourSelector onChange={handleChange} disabled />);

        screen.getAllByRole("radio").forEach((swatch) => {
            expect(swatch).toBeDisabled();
        });
        expect(screen.getByText(/background colour follows dark mode/i)).toBeInTheDocument();

        await userEvent.click(screen.getByRole("radio", { name: "Peach" }));
        expect(handleChange).not.toHaveBeenCalled();
    });
});
