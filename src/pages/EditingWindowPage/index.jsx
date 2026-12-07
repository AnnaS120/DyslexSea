import React from "react";
import { useLocation } from "react-router-dom";
import BackLink from "../../components/BackLink";
import { useState, useEffect, useContext } from "react";

import WordPopup from "../../components/Dictionary/WordPopup";
import PDFReader from "../../components/PDFReader";
import Header from "../../components/Header";

import "./editingWindow.css";
import { ThemeContext } from "../../context/ThemeContext";

import FontSelector from "../../components/FontSelector";
import { DEFAULT_FONT } from "../../components/FontSelector/fonts";
import FontSizeSelector from "../../components/FontSizeSelector";
import { DEFAULT_SIZE } from "../../components/FontSizeSelector/sizes";
import TextColourSelector from "../../components/TextColourSelector";
import { DEFAULT_COLOUR } from "../../components/TextColourSelector/colours";
import BackgroundColourSelector from "../../components/BackgroundColourSelector";
import { DEFAULT_BACKGROUND } from "../../components/BackgroundColourSelector/colours";
import TextWidthSelector from "../../components/TextWidthSelector";
import { DEFAULT_WIDTH } from "../../components/TextWidthSelector/widths";
import LineSpacingSelector from "../../components/LineSpacingSelector";
import { DEFAULT_SPACING } from "../../components/LineSpacingSelector/spacing";
import ViewToggle, {
  VIEW_ORIGINAL,
  VIEW_TEXT,
} from "../../components/ViewToggle";

const API_URL = "http://localhost:3000";

async function fetchFullText(title) {
  const response = await fetch(`${API_URL}/files/${encodeURIComponent(title)}`);
  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.error || "Could not load the document text.");
  }

  return data.full_text ?? "";
}

export default function EditingWindow() {
  const location = useLocation();

  const file = location.state?.file;
  const article = location.state?.article;
  const darkMode = useContext(ThemeContext)?.darkMode ?? false;

  const [font, setFont] = useState(DEFAULT_FONT);
  const [fontSize, setFontSize] = useState(DEFAULT_SIZE);
  const [textColour, setTextColour] = useState(DEFAULT_COLOUR);
  const [backgroundColour, setBackgroundColour] = useState(DEFAULT_BACKGROUND);
  const [textWidth, setTextWidth] = useState(DEFAULT_WIDTH);
  const [lineSpacing, setLineSpacing] = useState(DEFAULT_SPACING);
  const [content, setContent] = useState("");
  const [fullText, setFullText] = useState(article?.full_text ?? null);
  const [textError, setTextError] = useState("");
  // Always open on the text editor, whether from "Open Document" or "Add & Open"
  const [viewMode, setViewMode] = useState(VIEW_TEXT);

  const isTextFile = file?.name?.toLowerCase().endsWith(".txt");
  const title = file?.name ?? article?.title;
  // Only a freshly uploaded PDF is in memory; saved documents don't have the PDF on the frontend yet
  const localPdf = file && !isTextFile ? file : null;

  // For dictionary functionality
  const [selectedWord, setSelectedWord] = useState("");
  const [popupPosition, setPopupPosition] = useState(null);

  useEffect(() => {
    if (isTextFile || fullText !== null || !article?.title) return;

    let cancelled = false;
    fetchFullText(article.title)
      .then((text) => {
        if (!cancelled) setFullText(text);
      })
      .catch((err) => {
        if (!cancelled) setTextError(err.message);
      });

    return () => {
      cancelled = true;
    };
  }, [article, isTextFile, fullText]);

  useEffect(() => {
    if (!isTextFile || typeof file.text !== "function") return;

    let cancelled = false;
    file.text().then((text) => {
      if (!cancelled) setContent(text);
    });

    return () => {
      cancelled = true;
    };
  }, [file, isTextFile]);

  if (!file && !article) {
    return (
      <div className="editing-window">
        <BackLink />
        <h2>No document selected</h2>
      </div>
    );
  }

  let displayText;
  if (isTextFile) {
    displayText = content;
  } else if (textError) {
    displayText = textError;
  } else if (fullText === null) {
    displayText = "Loading text…";
  } else {
    displayText = fullText || "No text could be extracted from this document.";
  }

  const originalView = localPdf ? (
    <main className="document-area">
      <PDFReader file={localPdf} />
    </main>
  ) : (
    <p className="original-file-message">
      Original file isn't available for this document yet.
    </p>
  );

  // Dictionary functionality
  function handleTextSelection() {
    const selection = window.getSelection();
    const selectedText = selection?.toString().trim();

    if (!selectedText || !/^[a-zA-Z'-]+$/.test(selectedText)) {
      setSelectedWord("");
      setPopupPosition(null);
      return;
    }

    const range = selection.getRangeAt(0);
    const rect = range.getBoundingClientRect();

    const popupWidth = 350;
    const popupHeight = 250;

    const left = Math.max(
      15,
      Math.min(rect.left, window.innerWidth - popupWidth - 15),
    );

    let top = rect.bottom + 10;

    if (top + popupHeight > window.innerHeight) {
      top = rect.top - popupHeight - 10;
    }

    top = Math.max(10, top);

    setSelectedWord(selectedText);
    setPopupPosition({ left, top });
  }

  function handleSaveWord(word, definition) {
    console.log("Word ready to save:", { word, definition });
    alert("Dictionary saving will be available once the backend is connected.");
  }

  return (
    <main>
      <BackLink />
      <div className="editing-window">
        <ViewToggle value={viewMode} onChange={setViewMode} />

        <h1>
          Editing: <br /> {title}
        </h1>

        {viewMode === VIEW_ORIGINAL ? (
          originalView
        ) : (
          <>
            <div className="editing-toolbar">
              <FontSelector value={font} onChange={setFont} />
              <FontSizeSelector value={fontSize} onChange={setFontSize} />
              <TextColourSelector
                value={textColour}
                onChange={setTextColour}
                disabled={darkMode}
              />
              <BackgroundColourSelector
                value={backgroundColour}
                onChange={setBackgroundColour}
                disabled={darkMode}
              />
              <TextWidthSelector value={textWidth} onChange={setTextWidth} />
              <LineSpacingSelector
                value={lineSpacing}
                onChange={setLineSpacing}
              />
            </div>

            <div
              className="editing-content"
              data-testid="editing-content"
              // In dark mode the theme's colours override the chosen colours
              onMouseUp={handleTextSelection}
              onKeyUp={handleTextSelection}
              style={{
                fontFamily: font,
                fontSize: `${fontSize}px`,
                color: darkMode ? undefined : textColour,
                backgroundColor: darkMode ? undefined : backgroundColour,
                maxWidth: `${textWidth}ch`,
                lineHeight: lineSpacing,
              }}
            >
              {displayText}
            </div>
          </>
        )}

        {selectedWord && popupPosition && viewMode === VIEW_TEXT && (
          <WordPopup
            word={selectedWord}
            position={popupPosition}
            onClose={() => {
              setSelectedWord("");
              setPopupPosition(null);
            }}
            onSave={handleSaveWord}
          />
        )}
      </div>
    </main>
  );
}
