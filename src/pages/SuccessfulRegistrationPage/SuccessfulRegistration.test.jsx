import React from "react";
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { screen, render, cleanup } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Routes, Route } from "react-router-dom";

import * as matchers from "@testing-library/jest-dom/matchers";
expect.extend(matchers);

import RegisterSuccess from ".";

describe("RegisterSuccess page", () => {
    beforeEach(() => {
        render(
            <MemoryRouter initialEntries={["/register/success"]}>
                <Routes>
                    <Route path="/register/success" element={<RegisterSuccess />} />
                    <Route path="/login" element={<h1>Login page</h1>} />
                </Routes>
            </MemoryRouter>
        );
    });

    afterEach(() => {
        cleanup();
    });

    it("shows the success message", () => {
        expect(screen.getByText(/sign up successful/i)).toBeInTheDocument();
    });

    it("goes to the login page when the link is clicked", async () => {
        await userEvent.click(screen.getByRole("link", { name: /go to login page/i }));

        expect(screen.getByRole("heading", { name: /login page/i })).toBeInTheDocument();
    });
});