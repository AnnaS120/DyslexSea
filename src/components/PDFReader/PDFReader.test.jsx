import React from "react";
import { render, screen, cleanup } from "@testing-library/react";
import { describe, it, expect, vi, afterEach } from "vitest";
import PDFReader from ".";

vi.mock("react-pdf", () => ({
  pdfjs: {
    GlobalWorkerOptions: {
      workerSrc: "",
    },
  },
  Document: ({ children, onLoadSuccess }) => {
    React.useEffect(() => {
      onLoadSuccess({ numPages: 2 });
    }, [onLoadSuccess]);

    return <div data-testid="pdf-document">{children}</div>;
  },
  Page: ({ pageNumber }) => <div data-testid="pdf-page">Page {pageNumber}</div>,
}));

describe("PDFReader", () => {
  afterEach(() => {
    cleanup();
  });

  it("displays all PDF pages after the document loads", async () => {
    render(<PDFReader file="example.pdf" />);

    expect(await screen.findByText("Page 1")).not.toBeNull();

    expect(screen.getByText("Page 2")).not.toBeNull();
    expect(screen.getAllByTestId("pdf-page")).toHaveLength(2);
  });
});
