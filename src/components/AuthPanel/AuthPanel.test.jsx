import React from "react";
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { screen, render, cleanup } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Routes, Route } from "react-router-dom";

import * as matchers from "@testing-library/jest-dom/matchers";
expect.extend(matchers);

import AuthPanel from ".";

describe("AuthPanel component", () => {
    beforeEach(() => {
        render(
            <MemoryRouter initialEntries={["/login"]}>
                <Routes>
                    <Route
                        path="/login"
                        element={<AuthPanel><p>Login form</p></AuthPanel>}
                    />
                    <Route
                        path="/register"
                        element={<AuthPanel><p>Signup form</p></AuthPanel>}
                    />
                </Routes>
            </MemoryRouter>
        );
    });

    afterEach(() => {
        cleanup();
    });

    it("renders the welcome heading and message", () => {
        expect(screen.getByRole("heading", { name: /welcome/i })).toBeInTheDocument();
        expect(screen.getByText(/sign up or login to try an easier reading experience/i)).toBeInTheDocument();
    });

    it("renders the Login and Signup tabs", () => {
        expect(screen.getByRole("link", { name: /login/i })).toBeInTheDocument();
        expect(screen.getByRole("link", { name: /signup/i })).toBeInTheDocument();
    });

    it("renders the content passed in as children", () => {
        expect(screen.getByText(/login form/i)).toBeInTheDocument();
    });

    it("marks the Login tab as active on the login page", () => {
        expect(screen.getByRole("link", { name: /login/i })).toHaveClass("active");
        expect(screen.getByRole("link", { name: /signup/i })).not.toHaveClass("active");
    });

    it("switches to the Signup tab when it is clicked", async () => {
        await userEvent.click(screen.getByRole("link", { name: /signup/i }));

        expect(screen.getByText(/signup form/i)).toBeInTheDocument();
        expect(screen.getByRole("link", { name: /signup/i })).toHaveClass("active");
        expect(screen.getByRole("link", { name: /login/i })).not.toHaveClass("active");
    });
});