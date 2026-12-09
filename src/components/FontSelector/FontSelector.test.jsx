import { describe, it, expect, vi, afterEach } from "vitest";
import { screen, render, cleanup, fireEvent, within } from "@testing-library/react";

import * as matchers from "@testing-library/jest-dom/matchers";
expect.extend(matchers);

import FontSelector from ".";
import { FONT_OPTIONS, DEFAULT_FONT } from "./fonts";

// The browser drops quotes around font names (e.g. 'Lexend' -> Lexend), so compare without them
const withoutQuotes = (fontFamily) => fontFamily.replace(/['"]/g, "");

describe("FontSelector component", () => {
    afterEach(() => {
        cleanup();
    });

    it("renders a dropdown labelled Font", () => {
        render(<FontSelector />);

        expect(screen.getByRole("combobox", { name: /font/i })).toBeInTheDocument();
    });

    it("lists every font option in order", () => {
        render(<FontSelector />);

        const options = within(screen.getByRole("combobox")).getAllByRole("option");

        expect(options).toHaveLength(FONT_OPTIONS.length);
        options.forEach((option, index) => {
            expect(option).toHaveTextContent(FONT_OPTIONS[index].label);
            expect(option).toHaveValue(FONT_OPTIONS[index].value);
        });
    });

    it("shows each option in its own font", () => {
        render(<FontSelector />);

        FONT_OPTIONS.forEach((font) => {
            const option = screen.getByRole("option", { name: font.label });
            expect(withoutQuotes(option.style.fontFamily)).toBe(withoutQuotes(font.value));
        });
    });

    it("selects the default font when no value is passed", () => {
        render(<FontSelector />);

        const select = screen.getByRole("combobox");
        expect(select).toHaveValue(DEFAULT_FONT);
        expect(withoutQuotes(select.style.fontFamily)).toBe(withoutQuotes(DEFAULT_FONT));
    });

    it("reflects a value passed in", () => {
        const lexend = FONT_OPTIONS.find((font) => font.label === "Lexend");
        render(<FontSelector value={lexend.value} />);

        const select = screen.getByRole("combobox");
        expect(select).toHaveValue(lexend.value);
        expect(withoutQuotes(select.style.fontFamily)).toBe(withoutQuotes(lexend.value));
        expect(screen.getByRole("option", { name: "Lexend" }).selected).toBe(true);
    });

    it("calls onChange with the chosen font's value", () => {
        const handleChange = vi.fn();
        const arial = FONT_OPTIONS.find((font) => font.label === "Arial");
        render(<FontSelector onChange={handleChange} />);

        fireEvent.change(screen.getByRole("combobox"), { target: { value: arial.value } });

        expect(handleChange).toHaveBeenCalledTimes(1);
        expect(handleChange).toHaveBeenCalledWith(arial.value);
    });

    it("does not crash when changed without onChange", () => {
        render(<FontSelector />);

        expect(() =>
            fireEvent.change(screen.getByRole("combobox"), {
                target: { value: FONT_OPTIONS[1].value },
            })
        ).not.toThrow();
    });
});
