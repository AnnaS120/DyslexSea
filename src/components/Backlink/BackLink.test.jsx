import { describe, it, expect, afterEach } from "vitest";
import { screen, render, cleanup } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Routes, Route } from "react-router-dom";

import * as matchers from "@testing-library/jest-dom/matchers";
expect.extend(matchers);

import BackLink from ".";

function renderWithRouter(ui, { initialPath = "/start" } = {}) {
    return render(
        <MemoryRouter initialEntries={[initialPath]}>
            <Routes>
                <Route path="/start" element={ui} />
                <Route path="/" element={<h1>Documents page</h1>} />
                <Route path="/dictionary" element={<h1>Dictionary page</h1>} />
            </Routes>
        </MemoryRouter>
    );
}

describe("BackLink component", () => {
    afterEach(() => {
        cleanup();
    });

    it("shows 'Back to documents' and links home by default", () => {
        renderWithRouter(<BackLink />);

        const link = screen.getByRole("link", { name: /back to documents/i });
        expect(link).toHaveAttribute("href", "/");
        expect(link).toHaveClass("back-link");
    });

    it("uses a custom destination and text when given", () => {
        renderWithRouter(<BackLink to="/dictionary">Back to dictionary</BackLink>);

        const link = screen.getByRole("link", { name: /back to dictionary/i });
        expect(link).toHaveAttribute("href", "/dictionary");
        expect(screen.queryByText(/back to documents/i)).not.toBeInTheDocument();
    });

    it("hides the arrow icon from screen readers", () => {
        renderWithRouter(<BackLink />);

        const icon = screen.getByRole("link").querySelector("svg");
        expect(icon).toBeInTheDocument();
        expect(icon).toHaveAttribute("aria-hidden", "true");
    });

    it("navigates to the documents page when clicked", async () => {
        renderWithRouter(<BackLink />);

        await userEvent.click(screen.getByRole("link", { name: /back to documents/i }));

        expect(await screen.findByRole("heading", { name: /documents page/i })).toBeInTheDocument();
    });

    it("navigates to a custom destination when clicked", async () => {
        renderWithRouter(<BackLink to="/dictionary">Back to dictionary</BackLink>);

        await userEvent.click(screen.getByRole("link", { name: /back to dictionary/i }));

        expect(await screen.findByRole("heading", { name: /dictionary page/i })).toBeInTheDocument();
    });
});
