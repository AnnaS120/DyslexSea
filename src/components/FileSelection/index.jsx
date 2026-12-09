import React, { useState, useRef } from "react";
import { FaUpload, FaFilePdf, FaTimes } from "react-icons/fa";
import "./fileSelection.css";

export default function FileSelection({ onAdd, onAddAndOpen }) {
  const [pendingFile, setPendingFile] = useState(null);
  const fileInputRef = useRef(null);

  function handleUpload(event) {
    const selectedFile = event.target.files[0];

    if (selectedFile) {
      setPendingFile(selectedFile);
    }
  }

  function resetSelection() {
    setPendingFile(null);
    fileInputRef.current.value = "";
  }

  function handleAdd() {
    if (!pendingFile) return;

    onAdd(pendingFile);
    resetSelection();
  }

  function handleAddAndOpen() {
    if (!pendingFile) return;

    onAddAndOpen(pendingFile);
    resetSelection();
  }

  return (
    <div className="uploadNew">
      <h1>Upload new document</h1>
      <p>Add a PDF file and read it in Unfold.</p>

      <label htmlFor="file-upload" className="upload-button">
        <FaUpload />
        Choose file
      </label>

      <input
        ref={fileInputRef}
        id="file-upload"
        type="file"
        accept=".pdf,.doc,.docx,.txt"
        onChange={handleUpload}
        hidden
      />

      {pendingFile && (
        <div className="modal-overlay" onClick={resetSelection}>
          <div
            className="upload-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="modal-title"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              className="modal-close"
              onClick={resetSelection}
              aria-label="Close"
            >
              <FaTimes />
            </button>

            <div className="file-icon">
              <FaFilePdf />
            </div>

            <h2 id="modal-title">{pendingFile.name}</h2>

            <p className="modal-file-size">
              {(pendingFile.size / 1024).toFixed(1)} KB
            </p>

            <div className="upload-actions">
              <button className="add-open-button" onClick={handleAddAndOpen}>
                Add & Open
              </button>

              <button className="add-button" onClick={handleAdd}>
                Add
              </button>

              <button className="cancel-button" onClick={resetSelection}>
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
