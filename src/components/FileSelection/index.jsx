import React from "react";
import "./fileSelection.css";

export default function FileSelection() {
  const [pendingFile, setPendingFile] = useState(null);

  function handleUpload(event) {
    const selectedFile = event.target.files[0];

    if (selectedFile) {
      setPendingFile(selectedFile);
    }
  }

  return (
    <div>
      <h1>Upload new document</h1>
      <input
        ref={fileInputRef}
        type="file"
        accept=".pdf,.doc,.docx,.txt"
        onChange={handleUpload}
      />
    </div>
  );
}
