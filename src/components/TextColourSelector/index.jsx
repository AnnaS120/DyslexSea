import "./textColourSelector.css";
import { COLOUR_OPTIONS, DEFAULT_COLOUR } from "./colours";

export default function TextColourSelector({ value = DEFAULT_COLOUR, onChange, disabled = false }) {
    function handleSelect(colour) {
        if (!disabled && typeof onChange === "function") {
            onChange(colour);
        }
    }

    return (
        <div className="text-colour-selector">
            <span id="text-colour-selector-label" className="text-colour-selector-label">
                Text colour
            </span>
            <div
                role="radiogroup"
                aria-labelledby="text-colour-selector-label"
                aria-disabled={disabled}
                className="text-colour-selector-options"
            >
                {COLOUR_OPTIONS.map((colour) => {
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
                            className={`text-colour-swatch${selected ? " selected" : ""}`}
                            style={{ backgroundColor: colour.value }}
                            onClick={() => handleSelect(colour.value)}
                        />
                    );
                })}
            </div>
            {disabled && (
                <span className="text-colour-selector-hint">
                    Text colour follows dark mode
                </span>
            )}
        </div>
    );
}
