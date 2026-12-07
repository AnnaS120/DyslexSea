import React from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { FaArrowLeft } from "react-icons/fa";
import { useState, useEffect, useContext, useRef } from "react";

import "./editingWindow.css";
import PDFReader from "../../components/PDFReader";
import Header from "../../components/Header";

import "./editingWindow.css";
import { ThemeContext } from "../../context/ThemeContext";

import FontSelector from "../../components/FontSelector";
import FontSizeSelector from "../../components/FontSizeSelector";
import TextColourSelector from "../../components/TextColourSelector";
import BackgroundColourSelector from "../../components/BackgroundColourSelector";
import TextWidthSelector from "../../components/TextWidthSelector";
import LineSpacingSelector from "../../components/LineSpacingSelector";
import ViewToggle, { VIEW_ORIGINAL, VIEW_TEXT } from "../../components/ViewToggle";
import SavePreferencesButton from "../../components/SavePreferencesButton";
import ReadingRuler, {
  ReadingRulerToggle,
  ReadingRulerLineButtons,
} from "../../components/ReadingRuler";
import { normalisePreferences, savePreferences } from "./preferences";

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
  const navigate = useNavigate();

  const file = location.state?.file;
  const article = location.state?.article;
  const darkMode = useContext(ThemeContext)?.darkMode ?? false;

  // Start from this document's saved preferences (or the defaults if none are saved)
  const [initialPreferences] = useState(() => normalisePreferences(article?.preferences));
  const [font, setFont] = useState(initialPreferences.font);
  const [fontSize, setFontSize] = useState(initialPreferences.fontSize);
  const [textColour, setTextColour] = useState(initialPreferences.textColour);
  const [backgroundColour, setBackgroundColour] = useState(initialPreferences.backgroundColour);
  const [textWidth, setTextWidth] = useState(initialPreferences.textWidth);
  const [lineSpacing, setLineSpacing] = useState(initialPreferences.lineSpacing);
  const [saveStatus, setSaveStatus] = useState("idle");
  const [saveError, setSaveError] = useState("");
  const [content, setContent] = useState("");
  const [fullText, setFullText] = useState(article?.full_text ?? null);
  const [textError, setTextError] = useState("");
  // Always open on the text editor, whether from "Open Document" or "Add & Open"
  const [viewMode, setViewMode] = useState(VIEW_TEXT);
  const [readingRulerOn, setReadingRulerOn] = useState(false);
  const [snapToLine, setSnapToLine] = useState(false);
  // Lets the Next/Previous line buttons move the reading ruler
  const readingRulerRef = useRef(null);

  const isTextFile = file?.name?.toLowerCase().endsWith(".txt");
  const title = file?.name ?? article?.title;
  // Only a freshly uploaded PDF is in memory; saved documents don't have the PDF on the frontend yet
  const localPdf = file && !isTextFile ? file : null;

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

  // Hide the "Preferences saved" confirmation after a few seconds
  useEffect(() => {
    if (saveStatus !== "saved") return;

    const timer = setTimeout(() => setSaveStatus("idle"), 3000);
    return () => clearTimeout(timer);
  }, [saveStatus]);

  async function handleSavePreferences() {
    const userId = localStorage.getItem("user_id");
    const fileId = article?.file_id;

    setSaveStatus("saving");
    setSaveError("");

    try {
      const saved = await savePreferences(fileId, userId, {
        font,
        fontSize,
        textColour,
        backgroundColour,
        textWidth,
        lineSpacing,
      });

      // Keep the page's history entry up to date, so a refresh or going
      // back/forward to this page shows the preferences that were just saved
      navigate(location.pathname, {
        replace: true,
        state: { ...location.state, article: { ...article, preferences: saved } },
      });

      setSaveStatus("saved");
    } catch (err) {
      setSaveError(err.message);
      setSaveStatus("error");
    }
  }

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

  const backLink = (
    <Link to="/" className="back-link">
      <FaArrowLeft aria-hidden="true" />
      Back to documents
    </Link>
  );

  if (!file && !article) {
    return (
      <div className="editing-window">
        {backLink}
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

  return (
    <div className="editing-window">
      {backLink}
      <ViewToggle value={viewMode} onChange={setViewMode} />

      <h1>Editing: {title}</h1>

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
            <LineSpacingSelector value={lineSpacing} onChange={setLineSpacing} />
            <SavePreferencesButton
              onSave={handleSavePreferences}
              status={saveStatus}
              error={saveError}
            />
          </div>


          <div className="reading-ruler-controls">
            <ReadingRulerToggle checked={readingRulerOn} onChange={setReadingRulerOn} />
            <ReadingRulerToggle
              label="Snap to line"
              checked={snapToLine}
              onChange={setSnapToLine}
              disabled={!readingRulerOn}
            />
            <ReadingRulerLineButtons
              onPrevious={() => readingRulerRef.current?.previousLine()}
              onNext={() => readingRulerRef.current?.nextLine()}
              disabled={!readingRulerOn || !snapToLine}
            />
          </div>

          <div
            className="editing-content"
            data-testid="editing-content"
            // In dark mode the theme's colours override the chosen colours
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


            {readingRulerOn && (
              <ReadingRuler
                ref={readingRulerRef}
                snapToLine={snapToLine}
                lineHeight={fontSize * lineSpacing}
                baseColour={darkMode ? undefined : backgroundColour}
              />
            )}
          </div>
        </>
      )}
    </div>
  );
}
