import { describe, it, expect, vi, afterEach } from "vitest";
import { screen, render, cleanup, fireEvent } from "@testing-library/react";

import * as matchers from "@testing-library/jest-dom/matchers";
expect.extend(matchers);

import SavePreferencesButton from ".";

describe("SavePreferencesButton component", () => {
    afterEach(() => {
        cleanup();
    });

    it("renders a save preferences button", () => {
        render(<SavePreferencesButton />);

        expect(screen.getByRole("button", { name: /save preferences/i })).toBeEnabled();
    });

    it("calls onSave when clicked", () => {
        const handleSave = vi.fn();
        render(<SavePreferencesButton onSave={handleSave} />);

        fireEvent.click(screen.getByRole("button", { name: /save preferences/i }));

        expect(handleSave).toHaveBeenCalledTimes(1);
    });

    it("is disabled and shows progress while saving", () => {
        render(<SavePreferencesButton status="saving" />);

        expect(screen.getByRole("button", { name: /saving/i })).toBeDisabled();
    });

    it("shows a confirmation once saved", () => {
        render(<SavePreferencesButton status="saved" />);

        expect(screen.getByText("Preferences saved")).toBeInTheDocument();
    });

    it("shows the error message when saving fails", () => {
        render(<SavePreferencesButton status="error" error="Unable to locate paper" />);

        expect(screen.getByRole("alert")).toHaveTextContent("Unable to locate paper");
    });

    it("shows no messages when idle", () => {
        render(<SavePreferencesButton />);

        expect(screen.queryByText("Preferences saved")).not.toBeInTheDocument();
        expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    });
});
