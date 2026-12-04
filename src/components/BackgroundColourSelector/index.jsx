import "./backgroundColourSelector.css";
import { BACKGROUND_OPTIONS, DEFAULT_BACKGROUND } from "./colours";

export default function BackgroundColourSelector({ value = DEFAULT_BACKGROUND, onChange, disabled = false }) {
    function handleSelect(colour) {
        if (!disabled && typeof onChange === "function") {
            onChange(colour);
        }
    }

    return (
        <div className="background-colour-selector">
            <span id="background-colour-selector-label" className="background-colour-selector-label">
                Background colour
            </span>
            <div
                role="radiogroup"
                aria-labelledby="background-colour-selector-label"
                aria-disabled={disabled}
                className="background-colour-selector-options"
            >
                {BACKGROUND_OPTIONS.map((colour) => {
                    const selected = colour.value === value;
                    return (
                        <button
                            key={colour.value}
                            type="button"
                            role="radio"
                            aria-checked={selected}
                            disabled={disabled}
                            aria-label={colour.label}
                            title={colour.label}
                            className={`background-colour-swatch${selected ? " selected" : ""}`}
                            style={{ backgroundColor: colour.value }}
                            onClick={() => handleSelect(colour.value)}
                        />
                    );
                })}
            </div>
            {disabled && (
                <span className="background-colour-selector-hint">
                    Background colour follows dark mode
                </span>
            )}
        </div>
    );
}
