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
});
