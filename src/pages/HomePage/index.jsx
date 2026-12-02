import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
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
    };

    setFiles((previousFiles) => [...previousFiles, newFile]);
  }

  function handleAddAndOpen(file) {
    const newFile = {
      id: crypto.randomUUID(),
      file: file,
    };

    setFiles((previousFiles) => [...previousFiles, newFile]);

    navigate(`/editing-window/${newFile.id}`, {
      state: { file: file },
    });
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
    item.file.name.toLowerCase().includes(submittedSearch.toLowerCase()),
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
                <div className="document-preview">
                  {item.file.type === "application/pdf" ? (
                    <iframe
                      src={previewUrls[fileIndex]}
                      title={item.file.name}
                    />
                  ) : (
                    <div className="file-placeholder">
                      {item.file.name.split(".").pop().toUpperCase()}
                    </div>
                  )}
                </div>

                <p>{item.file.name}</p>

                <span className="document-size">
                  {(item.file.size / 1024).toFixed(1)} KB
                </span>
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
