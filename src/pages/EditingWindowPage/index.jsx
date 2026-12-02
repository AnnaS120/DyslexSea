import React from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useState, useEffect, useContext } from "react";

import "./editingWindow.css";
import PDFReader from "../../components/PDFReader";
import Header from "../../components/Header";

import "./editingWindow.css";
import { ThemeContext } from "../../context/ThemeContext";

import FontSelector from "../../components/FontSelector";
import { DEFAULT_FONT } from "../../components/FontSelector/fonts";
import TextColourSelector from "../../components/TextColourSelector";
import { DEFAULT_COLOUR } from "../../components/TextColourSelector/colours";

export default function EditingWindow() {
  const location = useLocation();
  const navigate = useNavigate();

  const file = location.state?.file;
  const darkMode = useContext(ThemeContext)?.darkMode ?? false;

  const [font, setFont] = useState(DEFAULT_FONT);
  const [textColour, setTextColour] = useState(DEFAULT_COLOUR);
  const [content, setContent] = useState("");

  const isTextFile = file?.name?.toLowerCase().endsWith(".txt");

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

  if (!file) {
    return (
      <div>
        <h2>No document selected</h2>
      </div>
    );
  }

  return (
    <div className="editing-window">
      <main className="document-area">
        <PDFReader file={file} />
      </main>
      <h1>Editing: {file.name}</h1>

      <div className="editing-toolbar">
        <FontSelector value={font} onChange={setFont} />
        <TextColourSelector
          value={textColour}
          onChange={setTextColour}
          disabled={darkMode}
        />
      </div>

      <div
        className="editing-content"
        data-testid="editing-content"
        // In dark mode the theme's text colour overrides the chosen colour
        style={{ fontFamily: font, color: darkMode ? undefined : textColour }}
      >
        {isTextFile
          ? content
          : "Preview of this file type is not available yet. Your font and colour choices will apply here."}
      </div>
    </div>
  );
}
