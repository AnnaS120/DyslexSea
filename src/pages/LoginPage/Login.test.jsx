import React from "react";
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { screen, render, cleanup } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Routes, Route } from "react-router-dom";

import * as matchers from "@testing-library/jest-dom/matchers";
expect.extend(matchers);

import Login from ".";

describe("Login page", () => {
    beforeEach(() => {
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
    });

    it("renders the email and password fields and the login button", () => {
        expect(screen.getByLabelText(/e-mail/i)).toBeInTheDocument();
        expect(screen.getByLabelText(/password/i)).toBeInTheDocument();
        expect(screen.getByRole("button", { name: /login/i })).toBeInTheDocument();
    });

    it("updates the inputs as the user types", async () => {
        const emailInput = screen.getByLabelText(/e-mail/i);
        const passwordInput = screen.getByLabelText(/password/i);

        await userEvent.type(emailInput, "sam@example.com");
        await userEvent.type(passwordInput, "secret123");

        expect(emailInput).toHaveValue("sam@example.com");
        expect(passwordInput).toHaveValue("secret123");
    });

    it("shows an error when the form is submitted empty", async () => {
        expect(screen.queryByRole("alert")).not.toBeInTheDocument();

        await userEvent.click(screen.getByRole("button", { name: /login/i }));

        expect(screen.getByRole("alert")).toHaveTextContent(/please enter your email and password/i);
    });

    it("shows an error when the password is incorrect", async () => {
        await userEvent.type(screen.getByLabelText(/e-mail/i), "sam@example.com");
        await userEvent.type(screen.getByLabelText(/password/i), "123");
        await userEvent.click(screen.getByRole("button", { name: /login/i }));

        const error = await screen.findByRole("alert", {}, { timeout: 2000 });
        expect(error).toHaveTextContent(/incorrect email or password/i);
    });

    it("goes to the home page after a successful login", async () => {
        await userEvent.type(screen.getByLabelText(/e-mail/i), "sam@example.com");
        await userEvent.type(screen.getByLabelText(/password/i), "secret123");
        await userEvent.click(screen.getByRole("button", { name: /login/i }));

        const homeHeading = await screen.findByRole("heading", { name: /home page/i }, { timeout: 2000 });
        expect(homeHeading).toBeInTheDocument();
    });
});