import React, { useState } from "react";
import "./homepage.css";
import SearchFiles from "../../components/SearchFiles";

export default function HomePage() {
  const [file, setFile] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");

  function handleUpload(event) {
    const selectedFile = event.target.files[0];

    if (selectedFile) {
      setFile(selectedFile);
    }
  }

  return (
    <div>
      <div className="uploadNew">
        <h1>Upload new document</h1>

        <input
          type="file"
          accept=".pdf,.doc,.docx,.txt"
          onChange={handleUpload}
        />

        {file && <p>Selected file: {file.name}</p>}
      </div>
      <div className="existingDocs">
        <h1>Existing Documents</h1>
      </div>
      <div>
        <SearchFiles searchTerm={searchTerm} setSearchTerm={setSearchTerm} />
      </div>
    </div>
  );
}
