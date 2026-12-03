import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { FaPencilAlt, FaTrash } from "react-icons/fa";

import "./homepage.css";
import SearchFiles from "../../components/SearchFiles";
import FileSelection from "../../components/FileSelection";

export default function HomePage() {
  const [files, setFiles] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [submittedSearch, setSubmittedSearch] = useState("");
  const [previewUrls, setPreviewUrls] = useState([]);

  const navigate = useNavigate();

  function handleAdd(file) {
    const newFile = {
      id: crypto.randomUUID(),
      file: file,
      name: file.name,
    };

    setFiles((previousFiles) => [...previousFiles, newFile]);
  }

  function handleAddAndOpen(file) {
    const newFile = {
      id: crypto.randomUUID(),
      file: file,
      name: file.name,
    };

    setFiles((previousFiles) => [...previousFiles, newFile]);

    navigate(`/editing-window/${newFile.id}`, {
      state: { file: file },
    });
  }

  // Rename a doc
  function handleRename(id) {
    const newName = window.prompt("Enter a new document name:");

    if (!newName || newName.trim() === "") {
      return;
    }

    setFiles((previousFiles) =>
      previousFiles.map((item) => {
        if (item.id === id) {
          return {
            ...item,
            name: newName.trim(),
          };
        }

        return item;
      }),
    );
  }

  // Delete a doc
  function handleDelete(id) {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this document?",
    );

    if (!confirmDelete) {
      return;
    }

    setFiles((previousFiles) => previousFiles.filter((item) => item.id !== id));
  }

  useEffect(() => {
    const urls = files.map((item) => URL.createObjectURL(item.file));

    setPreviewUrls(urls);

    return () => {
      urls.forEach((url) => URL.revokeObjectURL(url));
    };
  }, [files]);

  function handleSearch(term) {
    setSubmittedSearch(term);
  }

  const filteredFiles = files.filter((item) =>
    item.name.toLowerCase().includes(submittedSearch.toLowerCase()),
  );

  return (
    <div className="main">
      <FileSelection onAdd={handleAdd} onAddAndOpen={handleAddAndOpen} />

      <div className="existingDocs">
        <h1>Existing Documents</h1>

        <SearchFiles
          searchTerm={searchTerm}
          setSearchTerm={setSearchTerm}
          onSearch={handleSearch}
        />

        <div className="document-list">
          {filteredFiles.map((item) => {
            const fileIndex = files.findIndex(
              (savedFile) => savedFile.id === item.id,
            );

            return (
              <div className="document-card" key={item.id}>
                {/* Document preview */}
                <div className="document-preview">
                  {item.file.type === "application/pdf" ? (
                    <iframe src={previewUrls[fileIndex]} title={item.name} />
                  ) : (
                    <div className="file-placeholder">
                      {item.name.split(".").pop().toUpperCase()}
                    </div>
                  )}
                </div>

                <p className="document-name">{item.name}</p>

                <span className="document-size">
                  {(item.file.size / 1024).toFixed(1)} KB
                </span>

                <button
                  className="open-document-button"
                  onClick={() =>
                    navigate(`/editing-window/${item.id}`, {
                      state: { file: item.file },
                    })
                  }
                >
                  Open Document
                </button>

                {/* Rename and Delete buttons */}
                <div className="document-actions">
                  <button
                    className="rename-button"
                    onClick={() => handleRename(item.id)}
                  >
                    <FaPencilAlt />
                    Rename
                  </button>

                  <button
                    className="delete-button"
                    onClick={() => handleDelete(item.id)}
                  >
                    <FaTrash />
                    Delete
                  </button>
                </div>
              </div>
            );
          })}

          {filteredFiles.length === 0 && (
            <p className="no-documents">
              {files.length === 0
                ? "No documents uploaded yet."
                : "No documents found."}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
