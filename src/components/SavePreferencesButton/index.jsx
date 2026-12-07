import { FaSave } from "react-icons/fa";
import "./savePreferencesButton.css";

// status: "idle" | "saving" | "saved" | "error"
export default function SavePreferencesButton({ onSave, status = "idle", error = "" }) {
  const saving = status === "saving";

  return (
    <div className="save-preferences">
      {/* Messages sit above the button, where the other toolbar controls have their labels.
          The message line is always rendered so screen readers announce changes. */}
      {status === "error" ? (
        <p className="save-preferences-error" role="alert">
          {error || "Could not save your preferences."}
        </p>
      ) : (
        <p className="save-preferences-message" aria-live="polite">
          {status === "saved" && "Preferences saved"}
        </p>
      )}

      <button
        type="button"
        className="save-preferences-button"
        onClick={() => {
          if (typeof onSave === "function") onSave();
        }}
        disabled={saving}
      >
        <FaSave aria-hidden="true" />
        {saving ? "Saving…" : "Save preferences"}
      </button>
    </div>
  );
}
