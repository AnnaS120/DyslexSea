import React from "react";
import "./editingWindow.css";

import { useLocation, useParams } from "react-router-dom";

export default function EditingWindow() {
  const { id } = useParams();
  const location = useLocation();

  const file = location.state?.file;

  if (!file) {
    return <p>Document not found.</p>;
  }

  return (
    <div>
      <h1>Editing: {file.name}</h1>
    </div>
  );
}
