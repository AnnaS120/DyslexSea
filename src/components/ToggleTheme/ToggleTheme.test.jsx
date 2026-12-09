import { render, screen, fireEvent } from "@testing-library/react";
import { describe, it, expect, vi } from "vitest";
import ToggleTheme from ".";

describe("ToggleTheme", () => {
  it("displays the correct icon and toggles the theme", () => {
    const onToggle = vi.fn();

    const { rerender } = render(
      <ToggleTheme darkMode={false} onToggle={onToggle} />,
    );

    const button = screen.getByRole("button", {
      name: "Switch to dark mode",
    });

    expect(button).not.toBeNull();
    expect(button.querySelector("svg")).not.toBeNull();

    fireEvent.click(button);

    expect(onToggle).toHaveBeenCalledTimes(1);

    rerender(<ToggleTheme darkMode={true} onToggle={onToggle} />);

    expect(
      screen.getByRole("button", { name: "Switch to light mode" }),
    ).not.toBeNull();
  });
});
