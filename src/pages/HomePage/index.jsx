import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { FaPencilAlt, FaTrash } from "react-icons/fa";

import "./homepage.css";
import SearchFiles from "../../components/SearchFiles";
import FileSelection from "../../components/FileSelection";
import FileColourSelector from "../../components/FileColourSelector";
import { getFileColour } from "../../components/FileColourSelector/colours";

const API_URL = "http://localhost:3000";

async function updateFileColour(fileId, userId, colour) {
  const response = await fetch(`${API_URL}/files/${encodeURIComponent(fileId)}/color`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ user_id: userId, color: colour }),
  })

  const data = await response.json().catch(() => ({}))

  if (!response.ok) {
    throw new Error(data.error || "Could not save the document colour. Please try again.")
  }

  return data
}

async function uploadFile(file, userId) {
  const formData = new FormData();
  formData.append("file", file);
  formData.append("user_id", userId);

  console.log(typeof formData.get("user_id"));

  const response = await fetch(`${API_URL}/files`, {
    method: "POST",
    body: formData,
  });

  const data = await response.json().catch(() => ({}));

  console.log("Backend response:", data);
  console.log("Response status:", response.status);

  if (!response.ok) {
    throw new Error(data.error || "Upload failed. Please try again");
  }

  return data;
}

async function fetchFiles(userId) {
  const response = await fetch(
    `${API_URL}/files?user_id=${encodeURIComponent(userId)}`,
  );

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.error || "Could not load your documents.");
  }

  return data;
}

export default function HomePage() {
  const [files, setFiles] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [submittedSearch, setSubmittedSearch] = useState("");
  const [previewUrls, setPreviewUrls] = useState([]);
  const [uploading, setUploading] = useState(false)
  const [uploadError, setUploadError] = useState("")
  const [loadError, setLoadError] = useState("")
  const [colourError, setColourError] = useState("")
  const [colourChanges, setColourChanges] = useState({})
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState("");
  const [loadError, setLoadError] = useState("");

  const navigate = useNavigate();

  async function handleAdd(file) {
    // Saved by the login page after a successful login
    const userId = localStorage.getItem("user_id");

    if (!userId) {
      setUploadError("Please log in to upload documents.");
      return null;
    }

          const newFile = {
              id: data.file_id,
              file: file,
              name: data.title ?? file.name,
              colour: data.color ?? null,
              article: data
          }
    try {
      setUploading(true);
      setUploadError("");

      const data = await uploadFile(file, userId);

      const newFile = {
        id: data.file_id,
        file: file,
        name: data.title ?? file.name,
        article: data,
        pdfUrl: data.pdf_url,
      };

      setFiles((previousFiles) => [...previousFiles, newFile]);

      return newFile;
    } catch (err) {
      console.log("Upload error:", err.message);
      setUploadError(err.message);

      return null;
    } finally {
      setUploading(false);
    }
  }

  async function handleAddAndOpen(file) {
    const newFile = await handleAdd(file);

    if (!newFile) {
      return;
    }

    navigate(`/editing-window/${newFile.id}`, {
      state: {
        file: newFile.file,
        article: newFile.article,
        pdfUrl: newFile.pdfUrl,
      },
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

  function getItemColour(item) {
    return item.id in colourChanges ? colourChanges[item.id] : item.colour
  }

  async function handleColourChange(item, colour) {
    const userId = localStorage.getItem("user_id")
    const id = item.id
    const previousColour = getItemColour(item)

    function setColour(newColour) {
      setColourChanges((previous) => ({...previous, [id]: newColour}))
    }

    setColour(colour)
    setColourError("")

    try {
      await updateFileColour(id, userId, colour)
    } catch(err) {
      setColour(previousColour)
      setColourError(err.message)
    }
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

  // Load the logged-in user's saved documents when the page opens
  useEffect(() => {
    const userId = localStorage.getItem("user_id");

    if (!userId) {
      return;
    }

    let cancelled = false;

    async function loadFiles() {
      try {
        const records = await fetchFiles(userId);

        if (cancelled) {
          return;
        }

        const savedFiles = records.map((record) => ({
          id: record.file_id,
          file: null,
          name: record.title,
          colour: record.color ?? null,
          article: record,
          pdfUrl: record.pdf_url,
        }));

        // Keep anything uploaded while the list was still loading
        setFiles((previousFiles) => [
          ...savedFiles,
          ...previousFiles.filter(
            (item) => !savedFiles.some((saved) => saved.id === item.id),
          ),
        ]);
      } catch (err) {
        if (!cancelled) {
          setLoadError(err.message);
        }
      }
    }

    loadFiles();

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    const urls = files.map((item) =>
      item.file ? URL.createObjectURL(item.file) : null,
    );

    setPreviewUrls(urls);

    return () => {
      urls.forEach((url) => url && URL.revokeObjectURL(url));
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

      {uploading && <p className="upload-status">Uploading…</p>}
      {uploadError && <p className="upload-error" role="alert">{uploadError}</p>}
      {loadError && <p className="load-error" role="alert">{loadError}</p>}
      {colourError && <p className="colour-error" role="alert">{colourError}</p>}
      {uploadError && (
        <p className="upload-error" role="alert">
          {uploadError}
        </p>
      )}
      {loadError && (
        <p className="load-error" role="alert">
          {loadError}
        </p>
      )}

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

            const itemColour = getItemColour(item)
            const colour = getFileColour(itemColour)
            const pdfPreview = previewUrls[fileIndex] || item.pdfUrl;

            return (
              <div 
                className={`document-card${colour ? " tinted" : ""}`} 
                key={item.id}
                style={
                  colour 
                    ? 
                    { "--file-tint": colour.light, "--file-tint-dark": colour.dark }
                  : undefined
                }
              >

                <div className="document-preview">
                  {pdfPreview ? (
                    <iframe src={pdfPreview} title={item.name} />
                  ) : (
                    <div className="file-placeholder">PDF</div>
                  )}
                </div>

                <p className="document-name">{item.name}</p>

                {item.file && (
                  <span className="document-size">
                    {(item.file.size / 1024).toFixed(1)} KB
                  </span>
                )}

                <FileColourSelector 
                  value={itemColour}
                  fileName={item.name}
                  onChange={(newColour) => handleColourChange(item, newColour)}
                  />

                <button
                  className="open-document-button"
                  onClick={() =>
                    navigate(`/editing-window/${item.id}`, {
                      state: {
                        file: item.file,
                        article: item.article,
                        pdfUrl: pdfPreview,
                      },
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
