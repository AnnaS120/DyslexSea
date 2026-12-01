import React from "react";
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { screen, render, cleanup } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Routes, Route } from "react-router-dom";

import * as matchers from "@testing-library/jest-dom/matchers";
expect.extend(matchers);

import Registration from ".";

describe("Registration page", () => {
    beforeEach(() => {
        render(
            <MemoryRouter initialEntries={["/register"]}>
                <Routes>
                    <Route path="/register" element={<Registration />} />
                    <Route path="/register/success" element={<h1>Sign up successful</h1>} />
                </Routes>
            </MemoryRouter>
        );
    });

    afterEach(() => {
        cleanup();
    });

    it("renders all four fields and the signup button", () => {
        expect(screen.getByLabelText("Name:")).toBeInTheDocument();
        expect(screen.getByLabelText("E-mail:")).toBeInTheDocument();
        expect(screen.getByLabelText("Password:")).toBeInTheDocument();
        expect(screen.getByLabelText("Re-enter password:")).toBeInTheDocument();
        expect(screen.getByRole("button", { name: /signup/i })).toBeInTheDocument();
    });

    it("shows an error when the form is submitted empty", async () => {
        expect(screen.queryByRole("alert")).not.toBeInTheDocument();

        await userEvent.click(screen.getByRole("button", { name: /signup/i }));

        expect(screen.getByRole("alert")).toHaveTextContent(/please fill in all fields/i);
    });

    it("goes to the success page after a valid signup", async () => {
        await userEvent.type(screen.getByLabelText("Name:"), "Sam");
        await userEvent.type(screen.getByLabelText("E-mail:"), "sam@example.com");
        await userEvent.type(screen.getByLabelText("Password:"), "secret123");
        await userEvent.type(screen.getByLabelText("Re-enter password:"), "secret123");
        await userEvent.click(screen.getByRole("button", { name: /signup/i }));

        const successHeading = await screen.findByRole("heading", { name: /sign up successful/i }, { timeout: 2000 });
        expect(successHeading).toBeInTheDocument();
    });
});