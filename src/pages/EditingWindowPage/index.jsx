import React from "react";
import { useLocation, useNavigate } from "react-router-dom";

import PDFReader from "../../components/PDFReader";
import Header from "../../components/Header";

import "./editingWindow.css";

export default function EditingWindow() {
  const location = useLocation();
  const navigate = useNavigate();

  const file = location.state?.file;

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
    </div>
  );
}
