// import React, { useState, useEffect, useContext, useRef } from "react";
// import { useLocation, useNavigate } from "react-router-dom";
// import BackLink from "../../components/Backlink";
// import WordPopup from "../../components/Dictionary/WordPopup";
// import PDFReader from "../../components/PDFReader";
// import {
//   FaAngleDoubleUp,
//   FaAngleDoubleDown,
//   FaAngleDoubleLeft,
//   FaAngleDoubleRight,
// } from "react-icons/fa";

// import "./editingWindow.css";
// import { ThemeContext } from "../../context/ThemeContext";
// import { DictionaryContext } from "../../context/DictionaryContext";

// import FontSelector from "../../components/FontSelector";
// import FontSizeSelector from "../../components/FontSizeSelector";
// import TextColourSelector from "../../components/TextColourSelector";
// import BackgroundColourSelector from "../../components/BackgroundColourSelector";
// import TextWidthSelector from "../../components/TextWidthSelector";
// import LineSpacingSelector from "../../components/LineSpacingSelector";
// import ViewToggle, {
//   VIEW_ORIGINAL,
//   VIEW_TEXT,
// } from "../../components/ViewToggle";
// import SavePreferencesButton from "../../components/SavePreferencesButton";
// import AISummaryPanel, {
//   AISummaryToggle,
// } from "../../components/AISummaryPanel";
// import ReadingRuler, {
//   ReadingRulerToggle,
//   ReadingRulerLineButtons,
// } from "../../components/ReadingRuler";
// import { normalisePreferences, savePreferences } from "./preferences";

// const API_URL = import.meta.env.PROD
//     ? "/api"
//     : "http://localhost:3000";

// async function fetchFullText(title) {
//   const response = await fetch(`${API_URL}/files/${encodeURIComponent(title)}`);
//   const data = await response.json().catch(() => ({}));

//   if (!response.ok) {
//     throw new Error(data.error || "Could not load the document text.");
//   }

//   return data.full_text ?? "";
// }

// async function fetchSummary(title) {
//   const response = await fetch(`${API_URL}/files/${encodeURIComponent(title)}`);
//   const data = await response.json().catch(() => ({}));

//   if (!response.ok) {
//     throw new Error(data.error || "Could not load the AI summary.");
//   }

//   return data.summary ?? "";
// }

// export default function EditingWindow() {
//   const location = useLocation();
//   const navigate = useNavigate();

//   const file = location.state?.file;
//   const article = location.state?.article;
//   const darkMode = useContext(ThemeContext)?.darkMode ?? false;

//   const [initialPreferences] = useState(() =>
//     normalisePreferences(article?.preferences),
//   );
//   const [font, setFont] = useState(initialPreferences.font);
//   const [fontSize, setFontSize] = useState(initialPreferences.fontSize);
//   const [textColour, setTextColour] = useState(initialPreferences.textColour);
//   const [backgroundColour, setBackgroundColour] = useState(
//     initialPreferences.backgroundColour,
//   );
//   const [textWidth, setTextWidth] = useState(initialPreferences.textWidth);
//   const [lineSpacing, setLineSpacing] = useState(
//     initialPreferences.lineSpacing,
//   );
//   const [saveStatus, setSaveStatus] = useState("idle");
//   const [saveError, setSaveError] = useState("");
//   const [content, setContent] = useState("");
//   const [fullText, setFullText] = useState(article?.full_text ?? null);
//   const [textError, setTextError] = useState("");
//   const [viewMode, setViewMode] = useState(VIEW_TEXT);
//   const [readingRulerOn, setReadingRulerOn] = useState(false);
//   const [snapToLine, setSnapToLine] = useState(false);
//   const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
//   const [rulerToolbarOpen, setRulerToolbarOpen] = useState(true);
//   const [showSummary, setShowSummary] = useState(false);
//   const [summary, setSummary] = useState(article?.summary ?? null);
//   const [summaryError, setSummaryError] = useState("");

//   const readingRulerRef = useRef(null);

//   const isTextFile = file?.name?.toLowerCase().endsWith(".txt");
//   const title = file?.name ?? article?.title;
//   const localPdf = file && !isTextFile ? file : null;

//   const pdfUrl = location.state?.pdfUrl ?? article?.pdf_url;

//   const originalPdf = localPdf || pdfUrl;

//   const [selectedWord, setSelectedWord] = useState("");
//   const [popupPosition, setPopupPosition] = useState(null);

//   const { addWord } = useContext(DictionaryContext);

//   useEffect(() => {
//     if (isTextFile || fullText !== null || !article?.title) return;

//     let cancelled = false;

//     fetchFullText(article.title)
//       .then((text) => {
//         if (!cancelled) setFullText(text);
//       })
//       .catch((err) => {
//         if (!cancelled) setTextError(err.message);
//       });

//     return () => {
//       cancelled = true;
//     };
//   }, [article, isTextFile, fullText]);

//   const canFetchSummary = !isTextFile && Boolean(article?.title);

//   useEffect(() => {
//     if (!showSummary || !canFetchSummary || summary !== null || summaryError)
//       return;

//     let cancelled = false;

//     fetchSummary(article.title)
//       .then((text) => {
//         if (!cancelled) setSummary(text);
//       })
//       .catch((err) => {
//         if (!cancelled) setSummaryError(err.message);
//       });

//     return () => {
//       cancelled = true;
//     };
//   }, [showSummary, canFetchSummary, summary, summaryError, article]);

//   useEffect(() => {
//     if (saveStatus !== "saved") return;

//     const timer = setTimeout(() => setSaveStatus("idle"), 3000);

//     return () => clearTimeout(timer);
//   }, [saveStatus]);

//   async function handleSavePreferences() {
//     const userId = localStorage.getItem("user_id");
//     const fileId = article?.file_id;

//     setSaveStatus("saving");
//     setSaveError("");

//     try {
//       const saved = await savePreferences(fileId, userId, {
//         font,
//         fontSize,
//         textColour,
//         backgroundColour,
//         textWidth,
//         lineSpacing,
//       });

//       navigate(location.pathname, {
//         replace: true,
//         state: {
//           ...location.state,
//           article: { ...article, preferences: saved },
//         },
//       });

//       setSaveStatus("saved");
//     } catch (err) {
//       setSaveError(err.message);
//       setSaveStatus("error");
//     }
//   }

//   useEffect(() => {
//     if (!isTextFile || typeof file.text !== "function") return;

//     let cancelled = false;

//     file.text().then((text) => {
//       if (!cancelled) setContent(text);
//     });

//     return () => {
//       cancelled = true;
//     };
//   }, [file, isTextFile]);

//   if (!file && !article) {
//     return (
//       <div className="editing-window">
//         <BackLink />
//         <h2>No document selected</h2>
//       </div>
//     );
//   }

//   let summaryStatus = "ready";

//   if (summaryError) {
//     summaryStatus = "error";
//   } else if (summary === null && canFetchSummary) {
//     summaryStatus = "loading";
//   }

//   let displayText;

//   if (isTextFile) {
//     displayText = content;
//   } else if (textError) {
//     displayText = textError;
//   } else if (fullText === null) {
//     displayText = "Loading text…";
//   } else {
//     displayText = fullText || "No text could be extracted from this document.";
//   }

//   const originalView = originalPdf ? (
//       <main className="document-area">
//           <PDFReader file={originalPdf} />
//       </main>
//   ) : (
//       <p className="original-file-message">
//           Original file isn't available for this document yet.
//       </p>
//   );

//   //Dictionary feature

//   function handleTextSelection() {
//     const selection = window.getSelection();
//     const selectedText = selection?.toString().trim();

//     if (!selectedText || !/^[a-zA-Z'-]+$/.test(selectedText)) {
//       setSelectedWord("");
//       setPopupPosition(null);
//       return;
//     }

//     const range = selection.getRangeAt(0);
//     const rect = range.getBoundingClientRect();

//     const popupWidth = 350;
//     const popupHeight = 250;

//     const left = Math.max(
//       15,
//       Math.min(rect.left, window.innerWidth - popupWidth - 15),
//     );

//     let top = rect.bottom + 10;

//     if (top + popupHeight > window.innerHeight) {
//       top = rect.top - popupHeight - 10;
//     }

//     top = Math.max(10, top);

//     setSelectedWord(selectedText);
//     setPopupPosition({ left, top });
//   }

//   function handleSaveWord(word, definition) {
//     addWord(word, definition);
//     setSelectedWord("");
//     setPopupPosition(null);
//   }

//   return (
//     <main>
//       <BackLink />

//       <div className="editing-window">
//         <ViewToggle value={viewMode} onChange={setViewMode} />

//         <h1>{title}</h1>

//         {viewMode === VIEW_ORIGINAL ? (
//           originalView
//         ) : (
//           <>
//             <div
//               className={`editing-workspace ${
//                 sidebarCollapsed ? "sidebar-is-collapsed" : ""
//               }`}
//             >
//               <aside
//                 className={`editing-sidebar ${
//                   sidebarCollapsed ? "collapsed" : ""
//                 }`}
//               >
//                 <div className="sidebar-heading">
//                   {!sidebarCollapsed && <h2>Settings</h2>}

//                   <button
//                     className="sidebar-toggle"
//                     onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
//                     aria-label={
//                       sidebarCollapsed ? "Expand settings" : "Collapse settings"
//                     }
//                     title={
//                       sidebarCollapsed ? "Expand settings" : "Collapse settings"
//                     }
//                   >
//                     {sidebarCollapsed ? (
//                       <FaAngleDoubleRight />
//                     ) : (
//                       <FaAngleDoubleLeft />
//                     )}
//                   </button>
//                 </div>

//                 {!sidebarCollapsed && (
//                   <div className="sidebar-settings">
//                     <div className="editing-toolbar">
//                       <FontSelector value={font} onChange={setFont} />
//                       <FontSizeSelector
//                         value={fontSize}
//                         onChange={setFontSize}
//                       />
//                       <TextColourSelector
//                         value={textColour}
//                         onChange={setTextColour}
//                         disabled={darkMode}
//                       />
//                       <BackgroundColourSelector
//                         value={backgroundColour}
//                         onChange={setBackgroundColour}
//                         disabled={darkMode}
//                       />
//                       <TextWidthSelector
//                         value={textWidth}
//                         onChange={setTextWidth}
//                       />
//                       <LineSpacingSelector
//                         value={lineSpacing}
//                         onChange={setLineSpacing}
//                       />
//                     </div>

//                     <div className="sidebar-save">
//                       <SavePreferencesButton
//                         onSave={handleSavePreferences}
//                         status={saveStatus}
//                         error={saveError}
//                       />

//                       <AISummaryToggle
//                         open={showSummary}
//                         onToggle={() => setShowSummary(!showSummary)}
//                       />
//                     </div>
//                   </div>
//                 )}
//               </aside>

//               <div className="document-content">
//                 {showSummary && (
//                   <AISummaryPanel
//                     summary={summary}
//                     status={summaryStatus}
//                     error={summaryError}
//                     style={{ maxWidth: `${textWidth}ch`}}
//                   />
//                 )}

//                 <div
//                   className="editing-content"
//                   data-testid="editing-content"
//                   onMouseUp={handleTextSelection}
//                   onKeyUp={handleTextSelection}
//                   style={{
//                     fontFamily: font,
//                     fontSize: `${fontSize}px`,
//                     color: darkMode ? undefined : textColour,
//                     backgroundColor: darkMode ? undefined : backgroundColour,
//                     maxWidth: `${textWidth}ch`,
//                     lineHeight: lineSpacing,
//                   }}
//                 >
//                   {displayText}

//                   {readingRulerOn && (
//                     <ReadingRuler
//                       ref={readingRulerRef}
//                       snapToLine={snapToLine}
//                       lineHeight={fontSize * lineSpacing}
//                       baseColour={darkMode ? undefined : backgroundColour}
//                     />
//                   )}
//                 </div>
//               </div>
//             </div>

//             <div
//               className={`reading-ruler-toolbar ${
//                 sidebarCollapsed ? "sidebar-collapsed" : ""
//               } ${rulerToolbarOpen ? "open" : "collapsed"}`}
//             >
//               <div className="ruler-toolbar-content">
//                 <div className="ruler-control">
//                   <ReadingRulerToggle
//                     checked={readingRulerOn}
//                     onChange={setReadingRulerOn}
//                   />
//                 </div>

//                 <div className="ruler-control">
//                   <ReadingRulerToggle
//                     label="Snap to line"
//                     checked={snapToLine}
//                     onChange={setSnapToLine}
//                     disabled={!readingRulerOn}
//                   />
//                 </div>

//                 <div className="ruler-navigation">
//                   <ReadingRulerLineButtons
//                     onPrevious={() => readingRulerRef.current?.previousLine()}
//                     onNext={() => readingRulerRef.current?.nextLine()}
//                     disabled={!readingRulerOn || !snapToLine}
//                   />
//                 </div>
//               </div>

//               <button
//                 className="ruler-toolbar-toggle"
//                 onClick={() => setRulerToolbarOpen(!rulerToolbarOpen)}
//                 aria-label={
//                   rulerToolbarOpen
//                     ? "Collapse reading tools"
//                     : "Expand reading tools"
//                 }
//                 aria-expanded={rulerToolbarOpen}
//               >
//                 {rulerToolbarOpen ? <FaAngleDoubleDown /> : <FaAngleDoubleUp />}
//               </button>
//             </div>
//           </>
//         )}

//         {selectedWord && popupPosition && viewMode === VIEW_TEXT && (
//           <WordPopup
//             word={selectedWord}
//             position={popupPosition}
//             onClose={() => {
//               setSelectedWord("");
//               setPopupPosition(null);
//             }}
//             onSave={handleSaveWord}
//           />
//         )}
//       </div>
//     </main>
//   );
// }

import React, { useState, useEffect, useContext, useRef, useMemo } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import BackLink from "../../components/Backlink";
import WordPopup from "../../components/Dictionary/WordPopup";
import PDFReader from "../../components/PDFReader";
import {
  FaAngleDoubleUp,
  FaAngleDoubleDown,
  FaAngleDoubleLeft,
  FaAngleDoubleRight,
} from "react-icons/fa";

import "./editingWindow.css";
import { ThemeContext } from "../../context/ThemeContext";
import { DictionaryContext } from "../../context/DictionaryContext";

import FontSelector from "../../components/FontSelector";
import FontSizeSelector from "../../components/FontSizeSelector";
import TextColourSelector from "../../components/TextColourSelector";
import BackgroundColourSelector from "../../components/BackgroundColourSelector";
import TextWidthSelector from "../../components/TextWidthSelector";
import LineSpacingSelector from "../../components/LineSpacingSelector";
import ViewToggle, {
  VIEW_ORIGINAL,
  VIEW_TEXT,
} from "../../components/ViewToggle";
import SavePreferencesButton from "../../components/SavePreferencesButton";
import AISummaryPanel, {
  AISummaryToggle,
} from "../../components/AISummaryPanel";
import ReadingRuler, {
  ReadingRulerToggle,
  ReadingRulerLineButtons,
} from "../../components/ReadingRuler";
import { normalisePreferences, savePreferences } from "./preferences";
import { buildReadingPages, buildReadingBlocks } from "./sections";
import "./readingSections.css";

const API_URL = import.meta.env.PROD ? "/api" : "http://localhost:3000";

async function fetchDocument(title) {
  const response = await fetch(`${API_URL}/files/${encodeURIComponent(title)}`);

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.error || "Could not load the document.");
  }

  return data;
}

async function fetchSummary(title) {
  const data = await fetchDocument(title);
  return data.summary ?? "";
}

export default function EditingWindow() {
  const location = useLocation();
  const navigate = useNavigate();

  const file = location.state?.file;
  const article = location.state?.article;
  const darkMode = useContext(ThemeContext)?.darkMode ?? false;

  const [initialPreferences] = useState(() =>
    normalisePreferences(article?.preferences),
  );

  const [font, setFont] = useState(initialPreferences.font);
  const [fontSize, setFontSize] = useState(initialPreferences.fontSize);
  const [textColour, setTextColour] = useState(initialPreferences.textColour);
  const [backgroundColour, setBackgroundColour] = useState(
    initialPreferences.backgroundColour,
  );
  const [textWidth, setTextWidth] = useState(initialPreferences.textWidth);
  const [lineSpacing, setLineSpacing] = useState(
    initialPreferences.lineSpacing,
  );

  const [saveStatus, setSaveStatus] = useState("idle");
  const [saveError, setSaveError] = useState("");
  const [content, setContent] = useState("");
  const [fullText, setFullText] = useState(article?.full_text ?? null);
  const [pages, setPages] = useState(article?.pages ?? null);
  const [textError, setTextError] = useState("");
  const [viewMode, setViewMode] = useState(VIEW_TEXT);
  const [readingRulerOn, setReadingRulerOn] = useState(false);
  const [snapToLine, setSnapToLine] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [rulerToolbarOpen, setRulerToolbarOpen] = useState(true);
  const [showSummary, setShowSummary] = useState(false);
  const [summary, setSummary] = useState(article?.summary ?? null);
  const [summaryError, setSummaryError] = useState("");

  const readingRulerRef = useRef(null);

  const isTextFile = file?.name?.toLowerCase().endsWith(".txt");
  const title = file?.name ?? article?.title;
  const localPdf = file && !isTextFile ? file : null;

  const pdfUrl = location.state?.pdfUrl ?? article?.pdf_url;
  const originalPdf = localPdf || pdfUrl;

  const [selectedWord, setSelectedWord] = useState("");
  const [popupPosition, setPopupPosition] = useState(null);

  const { addWord } = useContext(DictionaryContext);

  useEffect(() => {
    if (isTextFile || fullText !== null || !article?.title) return;

    let cancelled = false;

    fetchDocument(article.title)
      .then((data) => {
        if (!cancelled) {
          setFullText(data.full_text ?? "");
          setPages(data.pages ?? []);
        }
      })
      .catch((err) => {
        if (!cancelled) setTextError(err.message);
      });

    return () => {
      cancelled = true;
    };
  }, [article, isTextFile, fullText]);

  useEffect(() => {
    if (isTextFile || !article?.title || (pages !== null && pages.length > 0)) {
      return;
    }

    let cancelled = false;

    fetchDocument(article.title)
      .then((data) => {
        if (!cancelled) {
          setPages(data.pages ?? []);
        }
      })
      .catch((err) => {
        if (!cancelled) setTextError(err.message);
      });

    return () => {
      cancelled = true;
    };
  }, [article, isTextFile, pages]);

  const canFetchSummary = !isTextFile && Boolean(article?.title);

  useEffect(() => {
    if (!showSummary || !canFetchSummary || summary !== null || summaryError)
      return;

    let cancelled = false;

    fetchSummary(article.title)
      .then((text) => {
        if (!cancelled) setSummary(text);
      })
      .catch((err) => {
        if (!cancelled) setSummaryError(err.message);
      });

    return () => {
      cancelled = true;
    };
  }, [showSummary, canFetchSummary, summary, summaryError, article]);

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

      navigate(location.pathname, {
        replace: true,
        state: {
          ...location.state,
          article: { ...article, preferences: saved },
        },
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

  const readingPages = useMemo(
    () => (Array.isArray(pages) ? buildReadingPages(pages) : pages),
    [pages],
  );

  const fullTextBlocks = useMemo(
    () => (fullText ? buildReadingBlocks(fullText) : null),
    [fullText],
  );

  if (!file && !article) {
    return (
      <div className="editing-window">
        <BackLink />
        <h2>No document selected</h2>
      </div>
    );
  }

  let summaryStatus = "ready";

  if (summaryError) {
    summaryStatus = "error";
  } else if (summary === null && canFetchSummary) {
    summaryStatus = "loading";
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

  const originalView = originalPdf ? (
    <main className="document-area">
      <PDFReader file={originalPdf} />
    </main>
  ) : (
    <p className="original-file-message">
      Original file isn't available for this document yet.
    </p>
  );

  const hasPages =
    !isTextFile && Array.isArray(readingPages) && readingPages.length > 0;

  const showTextBlocks =
    !hasPages && !isTextFile && !textError && Boolean(fullTextBlocks);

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
    addWord(word, definition);
    setSelectedWord("");
    setPopupPosition(null);
  }

  function renderBlocks(blocks) {
    return blocks.map((block, index) =>
      block.type === "heading" ? (
        <h2
          key={block.id}
          id={block.id}
          className="reading-section-heading"
          tabIndex={-1}
        >
          {block.label}
        </h2>
      ) : (
        <div key={`text-${index}`} className="reading-section-text">
          {block.text}
        </div>
      ),
    );
  }

  return (
    <main>
      <BackLink />

      <div className="editing-window">
        <ViewToggle value={viewMode} onChange={setViewMode} />

        <h1>{title}</h1>

        {viewMode === VIEW_ORIGINAL ? (
          originalView
        ) : (
          <>
            <div
              className={`editing-workspace ${
                sidebarCollapsed ? "sidebar-is-collapsed" : ""
              }`}
            >
              <aside
                className={`editing-sidebar ${
                  sidebarCollapsed ? "collapsed" : ""
                }`}
              >
                <div className="sidebar-heading">
                  {!sidebarCollapsed && <h2>Settings</h2>}

                  <button
                    className="sidebar-toggle"
                    onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
                    aria-label={
                      sidebarCollapsed ? "Expand settings" : "Collapse settings"
                    }
                    title={
                      sidebarCollapsed ? "Expand settings" : "Collapse settings"
                    }
                  >
                    {sidebarCollapsed ? (
                      <FaAngleDoubleRight />
                    ) : (
                      <FaAngleDoubleLeft />
                    )}
                  </button>
                </div>

                {!sidebarCollapsed && (
                  <div className="sidebar-settings">
                    <div className="editing-toolbar">
                      <FontSelector value={font} onChange={setFont} />

                      <FontSizeSelector
                        value={fontSize}
                        onChange={setFontSize}
                      />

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

                      <TextWidthSelector
                        value={textWidth}
                        onChange={setTextWidth}
                      />

                      <LineSpacingSelector
                        value={lineSpacing}
                        onChange={setLineSpacing}
                      />
                    </div>

                    <div className="sidebar-save">
                      <SavePreferencesButton
                        onSave={handleSavePreferences}
                        status={saveStatus}
                        error={saveError}
                      />

                      <AISummaryToggle
                        open={showSummary}
                        onToggle={() => setShowSummary(!showSummary)}
                      />
                    </div>
                  </div>
                )}
              </aside>

              <div className="document-content">
                {showSummary && (
                  <AISummaryPanel
                    summary={summary}
                    status={summaryStatus}
                    error={summaryError}
                    style={{ maxWidth: `${textWidth}ch` }}
                  />
                )}

                <div
                  className="editing-content"
                  data-testid="editing-content"
                  onMouseUp={handleTextSelection}
                  onKeyUp={handleTextSelection}
                  style={{
                    fontFamily: font,
                    fontSize: `${fontSize}px`,
                    color: darkMode ? undefined : textColour,
                    backgroundColor: darkMode ? undefined : "transparent",
                    maxWidth: `${textWidth}ch`,
                    lineHeight: lineSpacing,
                  }}
                >
                  {hasPages ? (
                    readingPages.map((page, index) => (
                      <section
                        key={page.page_number ?? index}
                        className="reading-page"
                        aria-label={`Page ${page.page_number ?? index + 1}`}
                        style={{
                          backgroundColor: darkMode
                            ? undefined
                            : backgroundColour,
                          color: darkMode ? undefined : textColour,
                          fontFamily: font,
                          fontSize: `${fontSize}px`,
                          lineHeight: lineSpacing,
                          maxWidth: `${textWidth}ch`,
                          padding: "40px",
                          margin: "0 auto 35px",
                          borderRadius: "4px",
                          boxShadow: darkMode
                            ? "0 2px 10px rgba(0, 0, 0, 0.25)"
                            : "0 2px 10px rgba(0, 0, 0, 0.10)",
                          whiteSpace: "pre-wrap",
                          overflowWrap: "break-word",
                        }}
                      >
                        <div
                          className="reading-page-number"
                          style={{
                            textAlign: "right",
                            fontSize: "0.75em",
                            opacity: 0.65,
                            marginBottom: "25px",
                          }}
                        >
                          Page {page.page_number ?? index + 1}
                        </div>

                        {renderBlocks(page.blocks)}
                      </section>
                    ))
                  ) : showTextBlocks ? (
                    renderBlocks(fullTextBlocks)
                  ) : (
                    <div style={{ whiteSpace: "pre-wrap" }}>{displayText}</div>
                  )}

                  {readingRulerOn && (
                    <ReadingRuler
                      ref={readingRulerRef}
                      snapToLine={snapToLine}
                      lineHeight={fontSize * lineSpacing}
                      baseColour={darkMode ? undefined : backgroundColour}
                    />
                  )}
                </div>
              </div>
            </div>

            <div
              className={`reading-ruler-toolbar ${
                sidebarCollapsed ? "sidebar-collapsed" : ""
              } ${rulerToolbarOpen ? "open" : "collapsed"}`}
            >
              <div className="ruler-toolbar-content">
                <div className="ruler-control">
                  <ReadingRulerToggle
                    checked={readingRulerOn}
                    onChange={setReadingRulerOn}
                  />
                </div>

                <div className="ruler-control">
                  <ReadingRulerToggle
                    label="Snap to line"
                    checked={snapToLine}
                    onChange={setSnapToLine}
                    disabled={!readingRulerOn}
                  />
                </div>

                <div className="ruler-navigation">
                  <ReadingRulerLineButtons
                    onPrevious={() => readingRulerRef.current?.previousLine()}
                    onNext={() => readingRulerRef.current?.nextLine()}
                    disabled={!readingRulerOn || !snapToLine}
                  />
                </div>
              </div>

              <button
                className="ruler-toolbar-toggle"
                onClick={() => setRulerToolbarOpen(!rulerToolbarOpen)}
                aria-label={
                  rulerToolbarOpen
                    ? "Collapse reading tools"
                    : "Expand reading tools"
                }
                aria-expanded={rulerToolbarOpen}
              >
                {rulerToolbarOpen ? <FaAngleDoubleDown /> : <FaAngleDoubleUp />}
              </button>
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
