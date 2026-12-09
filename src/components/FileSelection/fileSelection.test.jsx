import React from "react";
import { render, screen, fireEvent, cleanup } from "@testing-library/react";
import { describe, it, expect, vi, afterEach } from "vitest";
import FileSelection from ".";

describe("FileSelection", () => {
  afterEach(() => {
    cleanup();
  });

  it("displays the selected file in the upload modal", () => {
    render(<FileSelection onAdd={vi.fn()} onAddAndOpen={vi.fn()} />);

    const file = new File(["Example content"], "Example.pdf", {
      type: "application/pdf",
    });

    fireEvent.change(screen.getByLabelText("Choose file"), {
      target: { files: [file] },
    });

    expect(screen.getByRole("dialog")).not.toBeNull();
    expect(screen.getByText("Example.pdf")).not.toBeNull();
    expect(screen.getByText("Add & Open")).not.toBeNull();
    expect(screen.getByText("Add")).not.toBeNull();
    expect(screen.getByText("Cancel")).not.toBeNull();
  });

  it("closes the modal and clears the selected file when Cancel is clicked", () => {
    render(<FileSelection onAdd={vi.fn()} onAddAndOpen={vi.fn()} />);

    const file = new File(["Example content"], "Example.pdf", {
      type: "application/pdf",
    });

    fireEvent.change(screen.getByLabelText("Choose file"), {
      target: { files: [file] },
    });

    expect(screen.getByRole("dialog")).not.toBeNull();

    fireEvent.click(screen.getByRole("button", { name: "Cancel" }));

    expect(screen.queryByRole("dialog")).toBeNull();
    expect(screen.queryByText("Example.pdf")).toBeNull();
  });
});
