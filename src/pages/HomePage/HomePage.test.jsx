import React from "react";
import { render, screen, fireEvent, cleanup, within, waitFor } from "@testing-library/react";
import { MemoryRouter, Routes, Route, useLocation } from "react-router-dom";
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";

import * as matchers from "@testing-library/jest-dom/matchers";
expect.extend(matchers);

import HomePage from ".";

const API_URL = import.meta.env.PROD
    ? "/api"
    : "http://localhost:3000";

// A sample upload: 2048 bytes = 2.0 KB
const testFile = new File(["a".repeat(2048)], "upload.pdf", { type: "application/pdf" });

// Stand-in for the upload widget: two buttons that hand the page a file
vi.mock("../../components/FileSelection", () => ({
  default: ({ onAdd, onAddAndOpen }) => (
    <div>
      <button onClick={() => onAdd(testFile)}>Add test file</button>
      <button onClick={() => onAddAndOpen(testFile)}>Add & open test file</button>
    </div>
  ),
}));

vi.mock("../../components/SearchFiles", () => ({
  default: ({ searchTerm, setSearchTerm, onSearch }) => (
    <div>
      <input
        aria-label="Search documents"
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value)}
      />
      <button onClick={() => onSearch(searchTerm)}>Search</button>
    </div>
  ),
}));

// Shows what the home page passed when it navigated here
function EditingStub() {
  const { pathname, state } = useLocation();

  return (
    <div>
      <h1>Editing page</h1>
      <p data-testid="path">{pathname}</p>
      <p data-testid="article-title">{state?.article?.title}</p>
      <p data-testid="file-name">{state?.file?.name ?? "no file"}</p>
      <p data-testid="pdf-url">{state?.pdfUrl}</p>
    </div>
  );
}

function renderHome() {
  return render(
    <MemoryRouter initialEntries={["/"]}>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/editing-window/:id" element={<EditingStub />} />
      </Routes>
    </MemoryRouter>,
  );
}

function jsonResponse(body, ok = true) {
  return { ok, json: async () => body };
}

const savedFiles = [
  { file_id: 1, title: "Example.pdf", color: null, pdf_url: "https://example.com/example.pdf" },
  { file_id: 2, title: "Notes.pdf", color: null, pdf_url: "https://example.com/notes.pdf" },
];

const uploadedRecord = {
  file_id: 5,
  title: "Uploaded Paper",
  pdf_url: "https://example.com/uploaded.pdf",
};

// Answer the page's requests by method
function mockBackend({ list = jsonResponse(savedFiles), upload = jsonResponse(uploadedRecord), patch = jsonResponse({}), del = jsonResponse({}) } = {}) {
  fetch.mockImplementation(async (url, options = {}) => {
    const method = options.method ?? "GET";

    if (method === "POST") return typeof upload === "function" ? upload() : upload;
    if (method === "PATCH") return patch;
    if (method === "DELETE") return del;
    return typeof list === "function" ? list() : list;
  });
}

function deferred() {
  let resolve;
  const promise = new Promise((r) => {
    resolve = r;
  });
  return { promise, resolve };
}

function card(name) {
  return screen.getByText(name, { selector: ".document-name" }).closest(".document-card");
}

// The page makes a new preview link whenever the list changes, so use the most recent one
function latestObjectUrl() {
  return URL.createObjectURL.mock.results.at(-1).value;
}

function callsWithMethod(method) {
  return fetch.mock.calls.filter(([, options]) => (options?.method ?? "GET") === method);
}

describe("HomePage", () => {
  beforeEach(() => {
    localStorage.setItem("user_id", "1");
    vi.stubGlobal("fetch", vi.fn());

    let nextUrl = 0;
    URL.createObjectURL = vi.fn(() => `blob:mock-${++nextUrl}`);
    URL.revokeObjectURL = vi.fn();
  });

  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
    localStorage.clear();
  });

  it("displays saved documents fetched from the backend", async () => {
    fetch.mockResolvedValue({
      ok: true,
      json: async () => [
        {
          file_id: 1,
          title: "Example.pdf",
          color: null,
          pdf_url: "https://example.com/example.pdf",
        },
      ],
    });

    renderHome();

    expect(await screen.findByText("Example.pdf")).not.toBeNull();
  });

  it("filters documents when a search is submitted", async () => {
    fetch.mockResolvedValue({
      ok: true,
      json: async () => [
        {
          file_id: 1,
          title: "Example.pdf",
          color: null,
          pdf_url: "https://example.com/example.pdf",
        },
        {
          file_id: 2,
          title: "Notes.pdf",
          color: null,
          pdf_url: "https://example.com/notes.pdf",
        },
      ],
    });

    renderHome();

    expect(await screen.findByText("Example.pdf")).not.toBeNull();

    expect(screen.getByText("Notes.pdf")).not.toBeNull();

    fireEvent.change(screen.getByLabelText("Search documents"), {
      target: { value: "Example" },
    });

    fireEvent.click(screen.getByRole("button", { name: "Search" }));

    expect(screen.getByText("Example.pdf")).not.toBeNull();

    expect(screen.queryByText("Notes.pdf")).toBeNull();
  });

  describe("loading documents", () => {
    it("requests the logged-in user's documents", async () => {
      mockBackend();

      renderHome();

      await screen.findByText("Example.pdf");
      expect(fetch).toHaveBeenCalledWith(`${API_URL}/files?user_id=1`);
    });

    it("says no documents have been uploaded when the list is empty", async () => {
      mockBackend({ list: jsonResponse([]) });

      renderHome();

      expect(await screen.findByText("No documents uploaded yet.")).toBeInTheDocument();
    });

    it("shows the server's error when the documents can't be loaded", async () => {
      mockBackend({ list: jsonResponse({ error: "Database down" }, false) });

      renderHome();

      expect((await screen.findAllByText("Database down"))[0]).toHaveAttribute("role", "alert");
    });

    it("shows a default error when the server gives no message", async () => {
      mockBackend({ list: { ok: false, json: async () => { throw new Error("bad json"); } } });

      renderHome();

      expect((await screen.findAllByText("Could not load your documents."))[0]).toBeInTheDocument();
    });

    it("makes no request when nobody is logged in", () => {
      localStorage.clear();

      renderHome();

      expect(fetch).not.toHaveBeenCalled();
      expect(screen.getByText("No documents uploaded yet.")).toBeInTheDocument();
    });

    it("shows a PDF preview when there's a URL and a placeholder when there isn't", async () => {
      mockBackend({
        list: jsonResponse([
          { file_id: 1, title: "Example.pdf", color: null, pdf_url: "https://example.com/example.pdf" },
          { file_id: 3, title: "No preview.pdf", color: null, pdf_url: null },
        ]),
      });

      renderHome();

      await screen.findByText("Example.pdf");

      expect(within(card("Example.pdf")).getByTitle("Example.pdf")).toHaveAttribute(
        "src",
        "https://example.com/example.pdf",
      );
      expect(within(card("No preview.pdf")).getByText("PDF")).toHaveClass("file-placeholder");
    });

    it("keeps a document uploaded while the list was still loading", async () => {
      const list = deferred();
      mockBackend({ list: () => list.promise });

      renderHome();

      fireEvent.click(screen.getByRole("button", { name: "Add test file" }));
      expect(await screen.findByText("Uploaded Paper")).toBeInTheDocument();

      list.resolve(jsonResponse(savedFiles));

      expect(await screen.findByText("Example.pdf")).toBeInTheDocument();
      expect(screen.getByText("Uploaded Paper")).toBeInTheDocument();
    });
  });

  describe("search", () => {
    beforeEach(() => {
      mockBackend();
    });

    function search(term) {
      fireEvent.change(screen.getByLabelText("Search documents"), { target: { value: term } });
      fireEvent.click(screen.getByRole("button", { name: "Search" }));
    }

    it("says no documents were found when nothing matches", async () => {
      renderHome();
      await screen.findByText("Example.pdf");

      search("zebra");

      expect(screen.getByText("No documents found.")).toBeInTheDocument();
      expect(screen.queryByText("Example.pdf")).not.toBeInTheDocument();
    });

    it("ignores upper and lower case", async () => {
      renderHome();
      await screen.findByText("Example.pdf");

      search("NOTES");

      expect(screen.getByText("Notes.pdf")).toBeInTheDocument();
      expect(screen.queryByText("Example.pdf")).not.toBeInTheDocument();
    });

    it("shows everything again when the search is cleared", async () => {
      renderHome();
      await screen.findByText("Example.pdf");

      search("Notes");
      search("");

      expect(screen.getByText("Example.pdf")).toBeInTheDocument();
      expect(screen.getByText("Notes.pdf")).toBeInTheDocument();
    });
  });

  describe("uploading", () => {
    it("sends the file and user ID to the backend", async () => {
      mockBackend();

      renderHome();
      fireEvent.click(screen.getByRole("button", { name: "Add test file" }));

      await screen.findByText("Uploaded Paper");

      const [[url, options]] = callsWithMethod("POST");
      expect(url).toBe(`${API_URL}/files`);
      expect(options.body).toBeInstanceOf(FormData);
      expect(options.body.get("file").name).toBe("upload.pdf");
      expect(options.body.get("user_id")).toBe("1");
    });

    it("shows 'Uploading…' while the upload is in progress", async () => {
      const upload = deferred();
      mockBackend({ upload: () => upload.promise });

      renderHome();
      fireEvent.click(screen.getByRole("button", { name: "Add test file" }));

      expect(await screen.findByText("Uploading…")).toBeInTheDocument();

      upload.resolve(jsonResponse(uploadedRecord));

      await waitFor(() => expect(screen.queryByText("Uploading…")).not.toBeInTheDocument());
    });

    it("adds a card with the server's title, the file size and a preview", async () => {
      mockBackend({ list: jsonResponse([]) });

      renderHome();
      fireEvent.click(screen.getByRole("button", { name: "Add test file" }));

      expect(await screen.findByText("Uploaded Paper")).toBeInTheDocument();

      const uploaded = card("Uploaded Paper");
      expect(within(uploaded).getByText("2.0 KB")).toBeInTheDocument();
      // The local preview replaces the server link one render after the card appears
      await waitFor(() =>
        expect(within(card("Uploaded Paper")).getByTitle("Uploaded Paper")).toHaveAttribute(
          "src",
          latestObjectUrl(),
        ),
      );
      expect(URL.createObjectURL).toHaveBeenCalledWith(testFile);
    });

    it("uses the file's own name when the server returns no title", async () => {
      mockBackend({ list: jsonResponse([]), upload: jsonResponse({ file_id: 6 }) });

      renderHome();
      fireEvent.click(screen.getByRole("button", { name: "Add test file" }));

      expect(await screen.findByText("upload.pdf", { selector: ".document-name" })).toBeInTheDocument();
    });

    it("shows the server's error when the upload fails", async () => {
      mockBackend({ upload: jsonResponse({ error: "You have already uploaded this paper." }, false) });

      renderHome();
      await screen.findByText("Example.pdf");
      fireEvent.click(screen.getByRole("button", { name: "Add test file" }));

      expect(
        (await screen.findAllByText("You have already uploaded this paper."))[0],
      ).toHaveAttribute("role", "alert");
      expect(screen.queryByText("Uploaded Paper")).not.toBeInTheDocument();
    });

    it("shows a default error when the upload fails without a message", async () => {
      mockBackend({ upload: { ok: false, json: async () => { throw new Error("bad json"); } } });

      renderHome();
      fireEvent.click(screen.getByRole("button", { name: "Add test file" }));

      expect((await screen.findAllByText("Upload failed. Please try again"))[0]).toBeInTheDocument();
    });

    it("asks the user to log in instead of uploading when logged out", () => {
      localStorage.clear();

      renderHome();
      fireEvent.click(screen.getByRole("button", { name: "Add test file" }));

      expect(screen.getAllByText("Please log in to upload documents.")[0]).toHaveAttribute("role", "alert");
      expect(fetch).not.toHaveBeenCalled();
    });
  });

  describe("Add & Open", () => {
    it("opens the uploaded document in the editing page", async () => {
      mockBackend();

      renderHome();
      fireEvent.click(screen.getByRole("button", { name: "Add & open test file" }));

      expect(await screen.findByRole("heading", { name: "Editing page" })).toBeInTheDocument();
      expect(screen.getByTestId("path")).toHaveTextContent("/editing-window/5");
      expect(screen.getByTestId("article-title")).toHaveTextContent("Uploaded Paper");
      expect(screen.getByTestId("file-name")).toHaveTextContent("upload.pdf");
      expect(screen.getByTestId("pdf-url")).toHaveTextContent("https://example.com/uploaded.pdf");
    });

    it("stays on the home page when the upload fails", async () => {
      mockBackend({ upload: jsonResponse({ error: "DOI is required" }, false) });

      renderHome();
      fireEvent.click(screen.getByRole("button", { name: "Add & open test file" }));

      expect((await screen.findAllByText("DOI is required"))[0]).toBeInTheDocument();
      expect(screen.queryByRole("heading", { name: "Editing page" })).not.toBeInTheDocument();
      expect(screen.getByRole("heading", { name: "Existing Documents" })).toBeInTheDocument();
    });
  });

  describe("Open Document", () => {
    it("opens a saved document in the editing page", async () => {
      mockBackend();

      renderHome();
      await screen.findByText("Notes.pdf");

      fireEvent.click(within(card("Notes.pdf")).getByRole("button", { name: "Open Document" }));

      expect(await screen.findByRole("heading", { name: "Editing page" })).toBeInTheDocument();
      expect(screen.getByTestId("path")).toHaveTextContent("/editing-window/2");
      expect(screen.getByTestId("article-title")).toHaveTextContent("Notes.pdf");
      expect(screen.getByTestId("file-name")).toHaveTextContent("no file");
      expect(screen.getByTestId("pdf-url")).toHaveTextContent("https://example.com/notes.pdf");
    });
  });

  describe("colours", () => {
    it("tints a card that has a saved colour", async () => {
      mockBackend({
        list: jsonResponse([{ file_id: 1, title: "Example.pdf", color: "soft-blue", pdf_url: null }]),
      });

      renderHome();
      await screen.findByText("Example.pdf");

      const tinted = card("Example.pdf");
      expect(tinted).toHaveClass("tinted");
      expect(tinted.style.getPropertyValue("--file-tint")).toBe("#D6E6F5");
      expect(tinted.style.getPropertyValue("--file-tint-dark")).toBe("#7FB3E6");
      expect(within(tinted).getByRole("radio", { name: "Soft blue" })).toHaveAttribute("aria-checked", "true");
    });

    it("doesn't tint a card with no colour", async () => {
      mockBackend();

      renderHome();
      await screen.findByText("Example.pdf");

      expect(card("Example.pdf")).not.toHaveClass("tinted");
    });

    it("saves a newly picked colour to the backend", async () => {
      mockBackend();

      renderHome();
      await screen.findByText("Example.pdf");

      fireEvent.click(within(card("Example.pdf")).getByRole("radio", { name: "Peach" }));

      expect(card("Example.pdf")).toHaveClass("tinted");
      await waitFor(() => expect(callsWithMethod("PATCH")).toHaveLength(1));

      const [[url, options]] = callsWithMethod("PATCH");
      expect(url).toBe(`${API_URL}/files/1/1`);
      expect(JSON.parse(options.body)).toEqual({ title: "Example.pdf", color: "peach" });
    });

    it("puts the old colour back and shows an error when saving fails", async () => {
      mockBackend({ patch: jsonResponse({ error: "file not found" }, false) });

      renderHome();
      await screen.findByText("Example.pdf");

      fireEvent.click(within(card("Example.pdf")).getByRole("radio", { name: "Peach" }));

      expect(await screen.findByText("file not found")).toHaveAttribute("role", "alert");
      expect(card("Example.pdf")).not.toHaveClass("tinted");
      expect(within(card("Example.pdf")).getByRole("radio", { name: "No colour" })).toHaveAttribute(
        "aria-checked",
        "true",
      );
    });

    it("shows a default error when saving fails without a message", async () => {
      mockBackend({ patch: { ok: false, json: async () => { throw new Error("bad json"); } } });

      renderHome();
      await screen.findByText("Example.pdf");

      fireEvent.click(within(card("Example.pdf")).getByRole("radio", { name: "Peach" }));

      expect(await screen.findByText("Could not update the document.")).toBeInTheDocument();
    });
  });

  describe("rename", () => {
    it("renames a document with the name entered", async () => {
      mockBackend();
      vi.spyOn(window, "prompt").mockReturnValue("  Renamed paper  ");

      renderHome();
      await screen.findByText("Example.pdf");

      fireEvent.click(within(card("Example.pdf")).getByRole("button", { name: /rename/i }));

      expect(screen.getByText("Renamed paper")).toBeInTheDocument();
      expect(screen.queryByText("Example.pdf", { selector: ".document-name" })).not.toBeInTheDocument();
      expect(screen.getByText("Notes.pdf")).toBeInTheDocument();
    });

    it("saves the new name to the backend, keeping the current colour", async () => {
      mockBackend({
        list: jsonResponse([{ ...savedFiles[0], color: "peach" }, savedFiles[1]]),
      });
      vi.spyOn(window, "prompt").mockReturnValue("  Renamed paper  ");

      renderHome();
      await screen.findByText("Example.pdf");

      fireEvent.click(within(card("Example.pdf")).getByRole("button", { name: /rename/i }));

      await waitFor(() => expect(callsWithMethod("PATCH")).toHaveLength(1));

      const [[url, options]] = callsWithMethod("PATCH");
      expect(url).toBe(`${API_URL}/files/1/1`);
      expect(JSON.parse(options.body)).toEqual({ title: "Renamed paper", color: "peach" });
    });

    it("puts the old name back and shows an error when saving fails", async () => {
      mockBackend({ patch: jsonResponse({ error: "file not found" }, false) });
      vi.spyOn(window, "prompt").mockReturnValue("Renamed paper");

      renderHome();
      await screen.findByText("Example.pdf");

      fireEvent.click(within(card("Example.pdf")).getByRole("button", { name: /rename/i }));

      expect(await screen.findByText("file not found")).toBeInTheDocument();
      expect(screen.getByText("Example.pdf", { selector: ".document-name" })).toBeInTheDocument();
      expect(screen.queryByText("Renamed paper")).not.toBeInTheDocument();
    });

    it.each([
      ["cancelled", null],
      ["blank", "   "],
    ])("keeps the old name and does not call the backend when the prompt is %s", async (_, answer) => {
      mockBackend();
      vi.spyOn(window, "prompt").mockReturnValue(answer);

      renderHome();
      await screen.findByText("Example.pdf");

      fireEvent.click(within(card("Example.pdf")).getByRole("button", { name: /rename/i }));

      expect(screen.getByText("Example.pdf", { selector: ".document-name" })).toBeInTheDocument();
      expect(callsWithMethod("PATCH")).toHaveLength(0);
    });
  });

  describe("delete", () => {
    it("deletes the document from the backend and removes it when confirmed", async () => {
      mockBackend({ del: { ok: true, json: async () => { throw new Error("no body"); } } });
      const confirm = vi.spyOn(window, "confirm").mockReturnValue(true);

      renderHome();
      await screen.findByText("Example.pdf");

      fireEvent.click(within(card("Example.pdf")).getByRole("button", { name: /delete/i }));

      expect(confirm).toHaveBeenCalledWith("Are you sure you want to delete this document?");
      await waitFor(() => expect(screen.queryByText("Example.pdf")).not.toBeInTheDocument());
      expect(screen.getByText("Notes.pdf")).toBeInTheDocument();

      const [[url]] = callsWithMethod("DELETE");
      expect(url).toBe(`${API_URL}/files/Example.pdf`);
    });

    it("encodes the title in the delete link", async () => {
      mockBackend({ list: jsonResponse([{ ...savedFiles[0], title: "A/B paper?" }]) });
      vi.spyOn(window, "confirm").mockReturnValue(true);

      renderHome();
      await screen.findByText("A/B paper?");

      fireEvent.click(within(card("A/B paper?")).getByRole("button", { name: /delete/i }));

      await waitFor(() => expect(callsWithMethod("DELETE")).toHaveLength(1));
      const [[url]] = callsWithMethod("DELETE");
      expect(url).toBe(`${API_URL}/files/A%2FB%20paper%3F`);
    });

    it("keeps the document and shows an error when the delete fails", async () => {
      mockBackend({ del: jsonResponse({ error: "Unable to locate paper" }, false) });
      vi.spyOn(window, "confirm").mockReturnValue(true);

      renderHome();
      await screen.findByText("Example.pdf");

      fireEvent.click(within(card("Example.pdf")).getByRole("button", { name: /delete/i }));

      expect(await screen.findByText("Unable to locate paper")).toBeInTheDocument();
      expect(screen.getByText("Example.pdf")).toBeInTheDocument();
    });

    it("keeps the document and does not call the backend when cancelled", async () => {
      mockBackend();
      vi.spyOn(window, "confirm").mockReturnValue(false);

      renderHome();
      await screen.findByText("Example.pdf");

      fireEvent.click(within(card("Example.pdf")).getByRole("button", { name: /delete/i }));

      expect(screen.getByText("Example.pdf")).toBeInTheDocument();
      expect(callsWithMethod("DELETE")).toHaveLength(0);
    });
  });

  describe("cleanup", () => {
    it("releases preview links for uploaded files when the page closes", async () => {
      mockBackend({ list: jsonResponse([]) });

      const { unmount } = renderHome();
      fireEvent.click(screen.getByRole("button", { name: "Add test file" }));
      await screen.findByText("Uploaded Paper");
      const previewUrl = latestObjectUrl();

      unmount();

      expect(URL.revokeObjectURL).toHaveBeenCalledWith(previewUrl);
    });
  });
});
