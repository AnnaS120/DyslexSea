import "./fontSelector.css";
import { FONT_OPTIONS, DEFAULT_FONT } from "./fonts";

export default function FontSelector({ value = DEFAULT_FONT, onChange }) {
    function handleChange(e) {
        if (typeof onChange === "function") {
            onChange(e.target.value);
        }
    }

    return (
        <div className="font-selector">
            <label htmlFor="font-selector-input" className="font-selector-label">
                Font
            </label>
            <select
                id="font-selector-input"
                className="font-selector-input"
                value={value}
                onChange={handleChange}
                style={{ fontFamily: value }}
            >
                {FONT_OPTIONS.map((font) => (
                    <option
                        key={font.label}
                        value={font.value}
                        style={{ fontFamily: font.value }}
                    >
                        {font.label}
                    </option>
                ))}
            </select>
        </div>
    );
}
