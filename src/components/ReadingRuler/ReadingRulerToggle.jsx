import { useId } from "react";
import "./readingRuler.css";


export default function ReadingRulerToggle({
  label = "Reading ruler",
  checked = false,
  onChange,
  disabled = false,
}) {

  const labelId = useId();

  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-labelledby={labelId}
      className={`reading-ruler-toggle${checked ? " on" : ""}`}
      disabled={disabled}
      onClick={() => {
        if (typeof onChange === "function") onChange(!checked);
      }}
    >
      <span id={labelId} className="reading-ruler-toggle-label">
        {label}
      </span>
      <span className="reading-ruler-toggle-track" aria-hidden="true" />
      <span className="reading-ruler-toggle-state" aria-hidden="true">
        {checked ? "On" : "Off"}
      </span>
    </button>
  );
}
