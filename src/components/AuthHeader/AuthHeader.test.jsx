import React from "react";
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { screen, render, cleanup } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Routes, Route } from "react-router-dom";

import * as matchers from "@testing-library/jest-dom/matchers";
expect.extend(matchers);

import AuthHeader from ".";

describe("AuthHeader component", () => {
    beforeEach(() => {
        render(
            <MemoryRouter initialEntries={["/login"]}>
                <Routes>
                    <Route element={<AuthHeader />}>
                        <Route path="/login" element={<h1>Login page</h1>} />
                    </Route>
                    <Route path="/" element={<h1>Home page</h1>} />
                </Routes>
            </MemoryRouter>
        );
    });

    afterEach(() => {
        cleanup();
    });

    it("renders the header with the logo", () => {
        expect(screen.getByRole("banner")).toBeInTheDocument();
        expect(screen.getByRole("link", { name: /dyslexsea/i })).toBeInTheDocument();
    });

    it("renders the current page below the header", () => {
        expect(screen.getByRole("heading", { name: /login page/i })).toBeInTheDocument();
    });

    it("goes to the home page when the logo is clicked", async () => {
        await userEvent.click(screen.getByRole("link", { name: /dyslexsea/i }));

        expect(screen.getByRole("heading", { name: /home page/i })).toBeInTheDocument();
    });
});