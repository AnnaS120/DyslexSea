import React from "react";
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { screen, render, cleanup } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { BrowserRouter } from "react-router-dom";

import * as matchers from "@testing-library/jest-dom/matchers";
expect.extend(matchers);

import Header from ".";
import { ThemeContext } from "../../context/ThemeContext";

describe("Header component", () => {
  beforeEach(() => {
    render(
      <ThemeContext.Provider
        value={{
          darkMode: false,
          toggleTheme: vi.fn(),
        }}
      >
        <BrowserRouter>
          <Header />
        </BrowserRouter>
      </ThemeContext.Provider>,
    );
  });

  afterEach(() => {
    cleanup();
    localStorage.clear();
  });

  it("Displays a nav bar with three children", () => {
    const nav = screen.getByRole("navigation");

    expect(nav).toBeInTheDocument();
    expect(nav.childNodes.length).toEqual(3);
  });

  it("Changes location when a navlink is clicked", async () => {
    expect(window.location.href).not.toContain("/dictionary");

    const dictionary = screen.getByText("Dictionary");
    await userEvent.click(dictionary);

    expect(window.location.href).toContain("/dictionary");
  });

  it("Clears the saved user and goes to the login page when Logout is clicked", async () => {
    localStorage.setItem("user_id", "7");

    await userEvent.click(screen.getByText("Logout"));

    expect(localStorage.getItem("user_id")).toBeNull();
    expect(window.location.pathname).toBe("/login");
  });
});
