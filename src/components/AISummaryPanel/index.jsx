import { FaRobot } from "react-icons/fa";
import "./aiSummaryPanel.css";

// Button that opens/closes the AI summary window
export function AISummaryToggle({ open = false, onToggle }) {
  return (
    <button
      type="button"
      className="ai-summary-toggle"
      onClick={() => {
        if (typeof onToggle === "function") onToggle();
      }}
      aria-expanded={open}
      aria-controls="ai-summary-panel"
    >
      <FaRobot aria-hidden="true" />
      {open ? "Hide AI summary" : "Show AI summary"}
    </button>
  );
}

// status: "loading" | "ready" | "error"
export default function AISummaryPanel({ summary, status = "ready", error = "", style }) {
  let body;

  if (status === "loading") {
    body = <p className="ai-summary-message">Loading summary…</p>;
  } else if (status === "error") {
    body = (
      <p className="ai-summary-error" role="alert">
        {error || "Could not load the AI summary."}
      </p>
    );
  } else if (summary && summary.trim()) {
    body = <p className="ai-summary-text">{summary}</p>;
  } else {
    body = (
      <p className="ai-summary-message">
        No AI summary is available for this document.
      </p>
    );
  }

  return (
    <aside
      id="ai-summary-panel"
      className="ai-summary-panel"
      aria-labelledby="ai-summary-heading"
      style={style}
    >
      <div className="ai-summary-heading">
        <h2 id="ai-summary-heading">AI Summary</h2>
      </div>

      <div className="ai-summary-body" aria-live="polite">
        {body}
      </div>
    </aside>
  );
}
