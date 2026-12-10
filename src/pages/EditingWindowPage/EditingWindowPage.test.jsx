import React from "react";
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { screen, render, cleanup, fireEvent, waitFor, act, within } from "@testing-library/react";
import { MemoryRouter, Routes, Route } from "react-router-dom";

import * as matchers from "@testing-library/jest-dom/matchers";
expect.extend(matchers);

import EditingWindow from ".";
import { ThemeContext } from "../../context/ThemeContext";
import { DictionaryContext } from "../../context/DictionaryContext";
import { DEFAULT_PREFERENCES } from "./preferences";

// The real PDFReader loads pdf.js, which can't run in the test environment
vi.mock("../../components/PDFReader", () => ({
    default: ({ file }) => <div data-testid="pdf-reader">PDF: {file.name}</div>,
}));

const API_URL = import.meta.env.PROD
    ? "/api"
    : "http://localhost:3000";
const DICTIONARY_API = "https://api.dictionaryapi.dev/api/v2/entries/en";

const ARIAL = "Arial, Helvetica, sans-serif";

function makeArticle(overrides = {}) {
    return {
        file_id: 12,
        title: "Reading Tools",
        full_text: "This paper studies reading tools.",
        summary: "A short summary.",
        preferences: null,
        ...overrides,
    };
}

function jsonResponse(body, ok = true) {
    return { ok, json: async () => body };
}

function renderPage(state, { darkMode = false, addWord = vi.fn() } = {}) {
    const entry = state === undefined ? "/editing-window/12" : { pathname: "/editing-window/12", state };

    render(
        <ThemeContext.Provider value={{ darkMode, toggleTheme: vi.fn() }}>
            <DictionaryContext.Provider value={{ savedWords: [], addWord }}>
                <MemoryRouter initialEntries={[entry]}>
                    <Routes>
                        <Route path="/editing-window/:id" element={<EditingWindow />} />
                        <Route path="/" element={<h1>Documents page</h1>} />
                    </Routes>
                </MemoryRouter>
            </DictionaryContext.Provider>
        </ThemeContext.Provider>
    );

    return { addWord };
}

// Compare inline styles. A reference element normalises values the same way (e.g. "#36454f" -> "rgb(54, 69, 79)")
function expectInlineStyle(element, expected) {
    const reference = document.createElement("div");
    Object.assign(reference.style, expected);

    Object.keys(expected).forEach((property) => {
        expect(element.style[property], property).toBe(reference.style[property]);
    });
}

function content() {
    return screen.getByTestId("editing-content");
}

// Pretend the user has highlighted some text on screen
function selectText(text, rect = { left: 100, top: 100, bottom: 120 }) {
    vi.spyOn(window, "getSelection").mockReturnValue({
        toString: () => text,
        getRangeAt: () => ({ getBoundingClientRect: () => rect }),
    });
    fireEvent.mouseUp(content());
}

describe("EditingWindow page", () => {
    beforeEach(() => {
        vi.stubGlobal("fetch", vi.fn());
        localStorage.setItem("user_id", "7");
    });

    afterEach(() => {
        cleanup();
        vi.unstubAllGlobals();
        vi.restoreAllMocks();
        vi.useRealTimers();
        localStorage.clear();
    });

    describe("with no document", () => {
        it("shows 'No document selected' and a back link", () => {
            renderPage(undefined);

            expect(screen.getByRole("heading", { name: /no document selected/i })).toBeInTheDocument();
            expect(screen.getByRole("link", { name: /back to documents/i })).toHaveAttribute("href", "/");
            expect(screen.queryByTestId("editing-content")).not.toBeInTheDocument();
        });
    });

    describe("loading the text", () => {
        it("shows the full text passed in without fetching it", () => {
            renderPage({ article: makeArticle() });

            expect(content()).toHaveTextContent("This paper studies reading tools.");
            expect(fetch).not.toHaveBeenCalled();
        });

        it("fetches the text when the article does not include it", async () => {
            fetch.mockResolvedValue(jsonResponse({ full_text: "Fetched paper text." }));

            renderPage({ article: makeArticle({ full_text: undefined }) });

            expect(content()).toHaveTextContent("Loading text…");
            expect(await screen.findByText("Fetched paper text.")).toBeInTheDocument();
            expect(fetch).toHaveBeenCalledWith(`${API_URL}/files/Reading%20Tools`);
        });

        it("shows the server's error when the text can't be loaded", async () => {
            fetch.mockResolvedValue(jsonResponse({ error: "Unable to locate paper" }, false));

            renderPage({ article: makeArticle({ full_text: undefined }) });

            expect(await screen.findByText("Unable to locate paper")).toBeInTheDocument();
        });

        it("shows a default error when the server gives no message", async () => {
            fetch.mockResolvedValue({ ok: false, json: async () => { throw new Error("bad json"); } });

            renderPage({ article: makeArticle({ full_text: undefined }) });

            expect(await screen.findByText("Could not load the document text.")).toBeInTheDocument();
        });

        it("says no text could be extracted when the text is empty", () => {
            renderPage({ article: makeArticle({ full_text: "" }) });

            expect(content()).toHaveTextContent("No text could be extracted from this document.");
        });

        it("treats a missing full_text in the response as empty", async () => {
            fetch.mockResolvedValue(jsonResponse({}));

            renderPage({ article: makeArticle({ full_text: undefined }) });

            expect(await screen.findByText("No text could be extracted from this document.")).toBeInTheDocument();
        });

        it("reads and shows an uploaded .txt file", async () => {
            const file = new File(["Plain text notes."], "notes.txt", { type: "text/plain" });

            renderPage({ file });

            expect(await screen.findByText("Plain text notes.")).toBeInTheDocument();
            expect(fetch).not.toHaveBeenCalled();
        });
    });

    describe("title", () => {
        it("uses the article title", () => {
            renderPage({ article: makeArticle() });

            expect(screen.getByRole("heading", { level: 1, name: "Reading Tools" })).toBeInTheDocument();
        });

        it("uses the uploaded file's name when there is one", () => {
            const file = new File(["%PDF"], "upload.pdf", { type: "application/pdf" });

            renderPage({ file, article: makeArticle() });

            expect(screen.getByRole("heading", { level: 1, name: "upload.pdf" })).toBeInTheDocument();
        });
    });

    describe("original file / reading view", () => {
        it("starts in reading view", () => {
            renderPage({ article: makeArticle() });

            expect(screen.getByRole("button", { name: /reading view/i })).toHaveAttribute("aria-pressed", "true");
            expect(content()).toBeInTheDocument();
        });

        it("shows the uploaded PDF in the original file view and switches back", () => {
            const file = new File(["%PDF"], "upload.pdf", { type: "application/pdf" });

            renderPage({ file, article: makeArticle() });

            fireEvent.click(screen.getByRole("button", { name: /original file/i }));

            expect(screen.getByTestId("pdf-reader")).toHaveTextContent("PDF: upload.pdf");
            expect(screen.queryByTestId("editing-content")).not.toBeInTheDocument();

            fireEvent.click(screen.getByRole("button", { name: /reading view/i }));

            expect(screen.queryByTestId("pdf-reader")).not.toBeInTheDocument();
            expect(content()).toBeInTheDocument();
        });

        it("says the original isn't available when there is no uploaded PDF", () => {
            renderPage({ article: makeArticle() });

            fireEvent.click(screen.getByRole("button", { name: /original file/i }));

            expect(screen.getByText(/original file isn't available/i)).toBeInTheDocument();
            expect(screen.queryByTestId("pdf-reader")).not.toBeInTheDocument();
        });

        it("doesn't show the PDF reader for a .txt file", () => {
            const file = new File(["notes"], "notes.txt", { type: "text/plain" });

            renderPage({ file });

            fireEvent.click(screen.getByRole("button", { name: /original file/i }));

            expect(screen.getByText(/original file isn't available/i)).toBeInTheDocument();
        });
    });

    describe("reading settings", () => {
        it("starts with the default settings", () => {
            renderPage({ article: makeArticle() });

            expectInlineStyle(content(), {
                fontSize: `${DEFAULT_PREFERENCES.fontSize}px`,
                color: DEFAULT_PREFERENCES.textColour,
                backgroundColor: DEFAULT_PREFERENCES.backgroundColour,
                maxWidth: `${DEFAULT_PREFERENCES.textWidth}ch`,
                lineHeight: String(DEFAULT_PREFERENCES.lineSpacing),
            });
        });

        it("starts with the article's saved preferences", () => {
            renderPage({
                article: makeArticle({
                    preferences: {
                        font: ARIAL,
                        fontSize: 24,
                        textColour: "#1b2a4a",
                        backgroundColour: "#DCEBF7",
                        textWidth: 90,
                        lineSpacing: 2,
                    },
                }),
            });

            expectInlineStyle(content(), {
                fontFamily: ARIAL,
                fontSize: "24px",
                color: "#1b2a4a",
                backgroundColor: "#DCEBF7",
                maxWidth: "90ch",
                lineHeight: "2",
            });
            expect(screen.getByRole("combobox", { name: /font/i })).toHaveValue(ARIAL);
        });

        it("falls back to defaults for invalid saved preferences", () => {
            renderPage({ article: makeArticle({ preferences: { fontSize: 999, font: "Nope" } }) });

            expectInlineStyle(content(), { fontSize: `${DEFAULT_PREFERENCES.fontSize}px` });
            expect(screen.getByRole("combobox", { name: /font/i })).toHaveValue(DEFAULT_PREFERENCES.font);
        });

        it("updates the text styling when settings change", () => {
            renderPage({ article: makeArticle() });

            fireEvent.change(screen.getByRole("combobox", { name: /font/i }), { target: { value: ARIAL } });
            fireEvent.change(screen.getByRole("slider", { name: /font size/i }), { target: { value: "30" } });
            fireEvent.change(screen.getByRole("slider", { name: /text width/i }), { target: { value: "100" } });
            fireEvent.change(screen.getByRole("slider", { name: /line spacing/i }), { target: { value: "3" } });
            fireEvent.click(screen.getByRole("radio", { name: "Dark navy" }));
            fireEvent.click(screen.getByRole("radio", { name: "Light blue" }));

            expectInlineStyle(content(), {
                fontFamily: ARIAL,
                fontSize: "30px",
                maxWidth: "100ch",
                lineHeight: "3",
                color: "#1b2a4a",
                backgroundColor: "#DCEBF7",
            });
        });

        it("disables the colour pickers and ignores custom colours in dark mode", () => {
            renderPage(
                { article: makeArticle({ preferences: { textColour: "#1b2a4a", backgroundColour: "#DCEBF7" } }) },
                { darkMode: true }
            );

            expect(screen.getByRole("radio", { name: "Dark navy" })).toBeDisabled();
            expect(screen.getByRole("radio", { name: "Light blue" })).toBeDisabled();
            expect(content().style.color).toBe("");
            expect(content().style.backgroundColor).toBe("");
        });
    });

    describe("settings sidebar", () => {
        it("collapses and expands the settings", () => {
            renderPage({ article: makeArticle() });

            expect(screen.getByRole("heading", { name: "Settings" })).toBeInTheDocument();

            fireEvent.click(screen.getByRole("button", { name: /collapse settings/i }));

            expect(screen.queryByRole("heading", { name: "Settings" })).not.toBeInTheDocument();
            expect(screen.queryByRole("combobox", { name: /font/i })).not.toBeInTheDocument();
            expect(screen.queryByRole("button", { name: /save preferences/i })).not.toBeInTheDocument();

            fireEvent.click(screen.getByRole("button", { name: /expand settings/i }));

            expect(screen.getByRole("heading", { name: "Settings" })).toBeInTheDocument();
            expect(screen.getByRole("combobox", { name: /font/i })).toBeInTheDocument();
        });
    });

    describe("saving preferences", () => {
        it("sends the current settings to the backend and confirms", async () => {
            fetch.mockResolvedValue(jsonResponse({ preferences: { ...DEFAULT_PREFERENCES, fontSize: 30 } }));

            renderPage({ article: makeArticle() });

            fireEvent.change(screen.getByRole("slider", { name: /font size/i }), { target: { value: "30" } });
            fireEvent.click(screen.getByRole("button", { name: /save preferences/i }));

            expect(screen.getByRole("button", { name: /saving/i })).toBeDisabled();
            expect(await screen.findByText("Preferences saved")).toBeInTheDocument();

            expect(fetch).toHaveBeenCalledWith(
                `${API_URL}/files/12/preferences`,
                expect.objectContaining({
                    method: "PATCH",
                    body: JSON.stringify({
                        user_id: "7",
                        preferences: { ...DEFAULT_PREFERENCES, fontSize: 30 },
                    }),
                })
            );

            // The page keeps the settings it saved
            expectInlineStyle(content(), { fontSize: "30px" });
        });

        it("hides the 'Preferences saved' message after 3 seconds", async () => {
            vi.useFakeTimers();
            fetch.mockResolvedValue(jsonResponse({ preferences: DEFAULT_PREFERENCES }));

            renderPage({ article: makeArticle() });

            fireEvent.click(screen.getByRole("button", { name: /save preferences/i }));

            // Let the save request finish
            await act(async () => {
                await vi.advanceTimersByTimeAsync(0);
            });
            expect(screen.getByText("Preferences saved")).toBeInTheDocument();

            await act(async () => {
                await vi.advanceTimersByTimeAsync(2999);
            });
            expect(screen.getByText("Preferences saved")).toBeInTheDocument();

            await act(async () => {
                await vi.advanceTimersByTimeAsync(1);
            });
            expect(screen.queryByText("Preferences saved")).not.toBeInTheDocument();
        });

        it("shows the error when saving fails", async () => {
            fetch.mockResolvedValue(jsonResponse({ error: "Unable to locate paper" }, false));

            renderPage({ article: makeArticle() });

            fireEvent.click(screen.getByRole("button", { name: /save preferences/i }));

            expect(await screen.findByRole("alert")).toHaveTextContent("Unable to locate paper");
            expect(screen.getByRole("button", { name: /save preferences/i })).toBeEnabled();
        });
    });

    describe("AI summary", () => {
        it("is hidden until toggled, then shows the summary passed in", () => {
            renderPage({ article: makeArticle() });

            expect(screen.queryByRole("heading", { name: "AI Summary" })).not.toBeInTheDocument();

            fireEvent.click(screen.getByRole("button", { name: /show ai summary/i }));

            expect(screen.getByRole("heading", { name: "AI Summary" })).toBeInTheDocument();
            expect(screen.getByText("A short summary.")).toBeInTheDocument();
            expect(fetch).not.toHaveBeenCalled();

            fireEvent.click(screen.getByRole("button", { name: /hide ai summary/i }));

            expect(screen.queryByRole("heading", { name: "AI Summary" })).not.toBeInTheDocument();
        });

        it("appears above the text and matches its width", () => {
            renderPage({ article: makeArticle({ preferences: { textWidth: 90 } }) });

            fireEvent.click(screen.getByRole("button", { name: /show ai summary/i }));

            const panel = document.getElementById("ai-summary-panel");
            expect(panel.compareDocumentPosition(content()) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
            expectInlineStyle(panel, { maxWidth: "90ch" });
        });

        it("fetches the summary when the article doesn't include it", async () => {
            fetch.mockResolvedValue(jsonResponse({ summary: "Fetched summary." }));

            renderPage({ article: makeArticle({ summary: undefined }) });

            fireEvent.click(screen.getByRole("button", { name: /show ai summary/i }));

            expect(screen.getByText("Loading summary…")).toBeInTheDocument();
            expect(await screen.findByText("Fetched summary.")).toBeInTheDocument();
            expect(fetch).toHaveBeenCalledWith(`${API_URL}/files/Reading%20Tools`);
        });

        it("shows an error when the summary can't be loaded", async () => {
            fetch.mockResolvedValue(jsonResponse({}, false));

            renderPage({ article: makeArticle({ summary: undefined }) });

            fireEvent.click(screen.getByRole("button", { name: /show ai summary/i }));

            expect(await screen.findByText("Could not load the AI summary.")).toBeInTheDocument();
        });

        it("says no summary is available when the fetched summary is missing", async () => {
            fetch.mockResolvedValue(jsonResponse({}));

            renderPage({ article: makeArticle({ summary: undefined }) });

            fireEvent.click(screen.getByRole("button", { name: /show ai summary/i }));

            expect(await screen.findByText(/no ai summary is available/i)).toBeInTheDocument();
        });

        it("says no summary is available for a .txt file", () => {
            const file = new File(["notes"], "notes.txt", { type: "text/plain" });

            renderPage({ file });

            fireEvent.click(screen.getByRole("button", { name: /show ai summary/i }));

            expect(screen.getByText(/no ai summary is available/i)).toBeInTheDocument();
            expect(fetch).not.toHaveBeenCalled();
        });
    });

    describe("reading ruler toolbar", () => {
        it("enables snap and line buttons only when the ruler is on", () => {
            renderPage({ article: makeArticle() });

            const ruler = screen.getByRole("switch", { name: "Reading ruler" });
            const snap = screen.getByRole("switch", { name: "Snap to line" });
            const previous = screen.getByRole("button", { name: /previous line/i });
            const next = screen.getByRole("button", { name: /next line/i });

            expect(screen.queryByTestId("reading-ruler")).not.toBeInTheDocument();
            expect(snap).toBeDisabled();
            expect(previous).toBeDisabled();
            expect(next).toBeDisabled();

            fireEvent.click(ruler);

            expect(screen.getByTestId("reading-ruler")).toBeInTheDocument();
            expect(snap).toBeEnabled();
            expect(previous).toBeDisabled();

            fireEvent.click(snap);

            expect(previous).toBeEnabled();
            expect(next).toBeEnabled();
        });

        it("moves the ruler with the line buttons without errors", () => {
            renderPage({ article: makeArticle() });

            fireEvent.click(screen.getByRole("switch", { name: "Reading ruler" }));
            fireEvent.click(screen.getByRole("switch", { name: "Snap to line" }));

            expect(() => {
                fireEvent.click(screen.getByRole("button", { name: /next line/i }));
                fireEvent.click(screen.getByRole("button", { name: /previous line/i }));
            }).not.toThrow();
            expect(screen.getByTestId("reading-ruler")).toBeInTheDocument();
        });

        it("turns the ruler off again", () => {
            renderPage({ article: makeArticle() });

            const ruler = screen.getByRole("switch", { name: "Reading ruler" });
            fireEvent.click(ruler);
            fireEvent.click(ruler);

            expect(screen.queryByTestId("reading-ruler")).not.toBeInTheDocument();
        });

        it("collapses and expands the toolbar", () => {
            renderPage({ article: makeArticle() });

            const toggle = screen.getByRole("button", { name: /collapse reading tools/i });
            expect(toggle).toHaveAttribute("aria-expanded", "true");

            fireEvent.click(toggle);

            const expand = screen.getByRole("button", { name: /expand reading tools/i });
            expect(expand).toHaveAttribute("aria-expanded", "false");
            expect(expand.closest(".reading-ruler-toolbar")).toHaveClass("collapsed");

            fireEvent.click(expand);

            expect(screen.getByRole("button", { name: /collapse reading tools/i })).toBeInTheDocument();
        });
    });

    describe("dictionary popup", () => {
        const definitionResponse = [
            {
                word: "reading",
                phonetics: [],
                meanings: [{ definitions: [{ definition: "The action of reading." }] }],
            },
        ];

        it("opens a popup with the definition when one word is selected", async () => {
            fetch.mockResolvedValue(jsonResponse(definitionResponse));

            renderPage({ article: makeArticle() });
            selectText("reading");

            expect(screen.getByRole("heading", { level: 3, name: "reading" })).toBeInTheDocument();
            expect(await screen.findByText("The action of reading.")).toBeInTheDocument();
            expect(fetch).toHaveBeenCalledWith(`${DICTIONARY_API}/reading`);
        });

        it("places the popup below the selected word", () => {
            fetch.mockResolvedValue(jsonResponse(definitionResponse));

            renderPage({ article: makeArticle() });
            selectText("reading", { left: 100, top: 100, bottom: 120 });

            const popup = document.querySelector(".word-popup");
            expect(popup).toHaveStyle({ left: "100px", top: "130px" });
        });

        it("places the popup above the word when there's no room below", () => {
            fetch.mockResolvedValue(jsonResponse(definitionResponse));

            renderPage({ article: makeArticle() });
            selectText("reading", { left: 100, top: window.innerHeight - 40, bottom: window.innerHeight - 20 });

            const popup = document.querySelector(".word-popup");
            expect(popup).toHaveStyle({ top: `${window.innerHeight - 40 - 250 - 10}px` });
        });

        it("does not open a popup when several words are selected", () => {
            renderPage({ article: makeArticle() });
            selectText("reading tools");

            expect(document.querySelector(".word-popup")).not.toBeInTheDocument();
            expect(fetch).not.toHaveBeenCalled();
        });

        it("closes an open popup when the selection is cleared", () => {
            fetch.mockResolvedValue(jsonResponse(definitionResponse));

            renderPage({ article: makeArticle() });
            selectText("reading");
            expect(document.querySelector(".word-popup")).toBeInTheDocument();

            selectText("");

            expect(document.querySelector(".word-popup")).not.toBeInTheDocument();
        });

        it("opens the popup from the keyboard too", () => {
            fetch.mockResolvedValue(jsonResponse(definitionResponse));

            renderPage({ article: makeArticle() });
            vi.spyOn(window, "getSelection").mockReturnValue({
                toString: () => "reading",
                getRangeAt: () => ({ getBoundingClientRect: () => ({ left: 100, top: 100, bottom: 120 }) }),
            });
            fireEvent.keyUp(content());

            expect(document.querySelector(".word-popup")).toBeInTheDocument();
        });

        it("closes the popup with the close button", () => {
            fetch.mockResolvedValue(jsonResponse(definitionResponse));

            renderPage({ article: makeArticle() });
            selectText("reading");

            fireEvent.click(screen.getByRole("button", { name: /close dictionary popup/i }));

            expect(document.querySelector(".word-popup")).not.toBeInTheDocument();
        });

        it("saves the word to the dictionary and closes the popup", async () => {
            fetch.mockResolvedValue(jsonResponse(definitionResponse));

            const { addWord } = renderPage({ article: makeArticle() });
            selectText("reading");

            const popup = document.querySelector(".word-popup");
            fireEvent.click(await within(popup).findByRole("button", { name: /save to my dictionary/i }));

            expect(addWord).toHaveBeenCalledWith(
                "reading",
                expect.objectContaining({ word: "reading", meanings: definitionResponse[0].meanings })
            );
            await waitFor(() => expect(document.querySelector(".word-popup")).not.toBeInTheDocument());
        });

        it("hides the popup in the original file view", () => {
            fetch.mockResolvedValue(jsonResponse(definitionResponse));

            renderPage({ article: makeArticle() });
            selectText("reading");
            expect(document.querySelector(".word-popup")).toBeInTheDocument();

            fireEvent.click(screen.getByRole("button", { name: /original file/i }));

            expect(document.querySelector(".word-popup")).not.toBeInTheDocument();
        });
    });
});
