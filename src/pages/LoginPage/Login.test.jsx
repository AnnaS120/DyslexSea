import React from "react";
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { screen, render, cleanup } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Routes, Route } from "react-router-dom";

import * as matchers from "@testing-library/jest-dom/matchers";
expect.extend(matchers);

import Login from ".";

describe("Login page", () => {
    beforeEach(() => {
        vi.stubGlobal("fetch", vi.fn());
        render(
            <MemoryRouter initialEntries={["/login"]}>
                <Routes>
                    <Route path="/login" element={<Login />} />
                    <Route path="/" element={<h1>Home page</h1>} />
                </Routes>
            </MemoryRouter>
        );
    });

    afterEach(() => {
        cleanup();
        vi.unstubAllGlobals();
        localStorage.clear();
    });

    it("renders the email and password fields and the login button", () => {
        expect(screen.getByLabelText(/e-mail/i)).toBeInTheDocument();
        expect(screen.getByLabelText(/password/i)).toBeInTheDocument();
        expect(screen.getByRole("button", { name: /login/i })).toBeInTheDocument();
    });

    it("shows an error when the form is submitted empty", async () => {
        expect(screen.queryByRole("alert")).not.toBeInTheDocument();

        await userEvent.click(screen.getByRole("button", { name: /login/i }));

        expect(screen.getByRole("alert")).toHaveTextContent(/please enter your email and password/i);
    });

    it("goes to the home page after a successful login", async () => {
        fetch
            .mockResolvedValueOnce({
                ok: true,
                json: async () => ({ success: true, message: "User login successful" }),
            })
            .mockResolvedValueOnce({
                ok: true,
                json: async () => ({ user_id: 7 }),
            });

        await userEvent.type(screen.getByLabelText(/e-mail/i), "sam@example.com");
        await userEvent.type(screen.getByLabelText(/password/i), "secret123");
        await userEvent.click(screen.getByRole("button", { name: /login/i }));

        const homeHeading = await screen.findByRole("heading", { name: /home page/i }, { timeout: 2000 });
        expect(homeHeading).toBeInTheDocument();

        expect(fetch).toHaveBeenCalledWith(
            expect.stringMatching(/\/users\/login$/),
            expect.objectContaining({
                method: "POST",
                body: JSON.stringify({ email: "sam@example.com", password: "secret123" }),
            })
        );
        expect(fetch).toHaveBeenCalledWith(expect.stringMatching(/\/users\/sam%40example\.com$/));
        expect(localStorage.getItem("user_id")).toBe("7");
    });

    it("shows the error from the server when login fails", async () => {
        fetch.mockResolvedValue({
            ok: false,
            json: async () => ({ error: "Invalid name or password" }),
        });

        await userEvent.type(screen.getByLabelText(/e-mail/i), "sam@example.com");
        await userEvent.type(screen.getByLabelText(/password/i), "wrongpass");
        await userEvent.click(screen.getByRole("button", { name: /login/i }));

        expect(await screen.findByRole("alert")).toHaveTextContent(/invalid name or password/i);
        expect(screen.queryByRole("heading", { name: /home page/i })).not.toBeInTheDocument();
        expect(localStorage.getItem("user_id")).toBeNull();
    });
});