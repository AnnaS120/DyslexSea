import React from "react";
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { screen, render, cleanup } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Routes, Route } from "react-router-dom";

import * as matchers from "@testing-library/jest-dom/matchers";
expect.extend(matchers);

import Registration from ".";

describe("Registration page", () => {
    beforeEach(() => {
        vi.stubGlobal("fetch", vi.fn());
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
        vi.unstubAllGlobals();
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
        fetch.mockResolvedValue({
            ok: true,
            json: async () => ({ id: 1, username: "Sam", email: "sam@example.com" }),
        });

        await userEvent.type(screen.getByLabelText("Name:"), "Sam");
        await userEvent.type(screen.getByLabelText("E-mail:"), "sam@example.com");
        await userEvent.type(screen.getByLabelText("Password:"), "secret123");
        await userEvent.type(screen.getByLabelText("Re-enter password:"), "secret123");
        await userEvent.click(screen.getByRole("button", { name: /signup/i }));

        const successHeading = await screen.findByRole("heading", { name: /sign up successful/i }, { timeout: 2000 });
        expect(successHeading).toBeInTheDocument();

        expect(fetch).toHaveBeenCalledWith(
            expect.stringMatching(/\/users\/register$/),
            expect.objectContaining({
                method: "POST",
                body: JSON.stringify({ name: "Sam", email: "sam@example.com", password: "secret123" }),
            })
        );
    });

    it("shows the error from the server when signup fails", async () => {
        fetch.mockResolvedValue({
            ok: false,
            json: async () => ({ error: "duplicate key value violates unique constraint" }),
        });

        await userEvent.type(screen.getByLabelText("Name:"), "Sam");
        await userEvent.type(screen.getByLabelText("E-mail:"), "sam@example.com");
        await userEvent.type(screen.getByLabelText("Password:"), "secret123");
        await userEvent.type(screen.getByLabelText("Re-enter password:"), "secret123");
        await userEvent.click(screen.getByRole("button", { name: /signup/i }));

        expect(await screen.findByRole("alert")).toHaveTextContent(/duplicate key/i);
        expect(screen.queryByRole("heading", { name: /sign up successful/i })).not.toBeInTheDocument();
    });
});