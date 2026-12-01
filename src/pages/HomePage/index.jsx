import React, { useState, useEffect } from "react";
import "./homepage.css";
import SearchFiles from "../../components/SearchFiles";

export default function HomePage() {
  const [files, setFiles] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [submittedSearch, setSubmittedSearch] = useState("");
  const [previewUrls, setPreviewUrls] = useState([]);

  function handleUpload(event) {
    const selectedFile = event.target.files[0];

    if (selectedFile) {
      setFiles((previousFiles) => [...previousFiles, selectedFile]);
    }

    // the same file can be selected again
    event.target.value = "";
  }

  // doc preview
  useEffect(() => {
    const urls = files.map((file) => URL.createObjectURL(file));

    setPreviewUrls(urls);

    return () => {
      urls.forEach((url) => URL.revokeObjectURL(url));
    };
  }, [files]);

  function handleSearch(term) {
    setSubmittedSearch(term);
  }

  // Filter documents by filename
  const filteredFiles = files.filter((file) =>
    file.name.toLowerCase().includes(submittedSearch.toLowerCase()),
  );

  return (
    <div className="main">
      <div className="uploadNew">
        <h1>Upload new document</h1>

        <input
          type="file"
          accept=".pdf,.doc,.docx,.txt"
          onChange={handleUpload}
        />
      </div>

      <div className="existingDocs">
        <h1>Existing Documents</h1>

        <SearchFiles
          searchTerm={searchTerm}
          setSearchTerm={setSearchTerm}
          onSearch={handleSearch}
        />

        <div className="document-list">
          {filteredFiles.map((file, index) => (
            <div
              className="document-card"
              key={`${file.name}-${file.lastModified}-${index}`}
            >
              <div className="document-preview">
                {file.type === "application/pdf" ? (
                  <iframe src={previewUrls[index]} title={file.name} />
                ) : (
                  <div className="file-placeholder">
                    {file.name.split(".").pop().toUpperCase()}
                  </div>
                )}
              </div>

              <p>{file.name}</p>

              <span className="document-size">
                {(file.size / 1024).toFixed(1)} KB
              </span>
            </div>
          ))}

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
