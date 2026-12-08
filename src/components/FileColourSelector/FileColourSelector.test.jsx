import { describe, it, expect, vi, afterEach } from "vitest";
import { screen, render, cleanup } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import * as matchers from "@testing-library/jest-dom/matchers";
expect.extend(matchers);

import FileColourSelector from ".";
import { FILE_COLOUR_OPTIONS, getFileColour } from "./colours";

describe("FileColourSelector component", () => {
    afterEach(() => {
        cleanup();
    });

    it("renders a swatch for every file colour plus a 'No colour' option", () => {
        render(<FileColourSelector fileName="paper.pdf" />);

        expect(screen.getByRole("radiogroup", { name: "Colour for paper.pdf" })).toBeInTheDocument();
        expect(screen.getAllByRole("radio")).toHaveLength(FILE_COLOUR_OPTIONS.length + 1);

        FILE_COLOUR_OPTIONS.forEach((colour) => {
            expect(screen.getByRole("radio", { name: colour.label })).toBeInTheDocument();
        });
        expect(screen.getByRole("radio", { name: "No colour" })).toBeInTheDocument();
    });

    it("marks 'No colour' as selected when no value is given", () => {
        render(<FileColourSelector />);

        expect(screen.getByRole("radio", { name: "No colour" })).toHaveAttribute("aria-checked", "true");
        expect(screen.getByRole("radio", { name: "Peach" })).toHaveAttribute("aria-checked", "false");
    });

    it("marks only the chosen colour as selected", () => {
        render(<FileColourSelector value="soft-green" />);

        expect(screen.getByRole("radio", { name: "Soft green" })).toHaveAttribute("aria-checked", "true");
        expect(screen.getByRole("radio", { name: "Soft blue" })).toHaveAttribute("aria-checked", "false");
        expect(screen.getByRole("radio", { name: "No colour" })).toHaveAttribute("aria-checked", "false");
    });

    it("calls onChange with the colour key when a swatch is clicked", async () => {
        const handleChange = vi.fn();
        render(<FileColourSelector onChange={handleChange} />);

        await userEvent.click(screen.getByRole("radio", { name: "Pale yellow" }));

        expect(handleChange).toHaveBeenCalledWith("pale-yellow");
    });

    it("calls onChange with null when 'No colour' is clicked", async () => {
        const handleChange = vi.fn();
        render(<FileColourSelector value="peach" onChange={handleChange} />);

        await userEvent.click(screen.getByRole("radio", { name: "No colour" }));

        expect(handleChange).toHaveBeenCalledWith(null);
    });

    it("does not call onChange when the selected colour is clicked again", async () => {
        const handleChange = vi.fn();
        render(<FileColourSelector value="peach" onChange={handleChange} />);

        await userEvent.click(screen.getByRole("radio", { name: "Peach" }));

        expect(handleChange).not.toHaveBeenCalled();
    });
});

describe("getFileColour", () => {
    it("returns the matching option for a stored key", () => {
        expect(getFileColour("soft-blue")).toMatchObject({ label: "Soft blue" });
    });

    it("returns null for no colour or an unknown key", () => {
        expect(getFileColour(null)).toBeNull();
        expect(getFileColour("purple")).toBeNull();
    });
});
