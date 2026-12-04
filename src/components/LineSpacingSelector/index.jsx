import "./lineSpacingSelector.css";
import { MIN_SPACING, MAX_SPACING, SPACING_STEP, DEFAULT_SPACING } from "./spacing";

export default function LineSpacingSelector({ value = DEFAULT_SPACING, onChange }) {
    function handleChange(e) {
        if (typeof onChange === "function") {
            // Round to one decimal place to avoid values like 2.3000000000000003
            onChange(Math.round(Number(e.target.value) * 10) / 10);
        }
    }

    const displayValue = Number(value).toFixed(1);

    return (
        <div className="line-spacing-selector">
            <label htmlFor="line-spacing-selector-input" className="line-spacing-selector-label">
                Line spacing
            </label>
            <div className="line-spacing-selector-control">
                <input
                    id="line-spacing-selector-input"
                    className="line-spacing-selector-input"
                    type="range"
                    min={MIN_SPACING}
                    max={MAX_SPACING}
                    step={SPACING_STEP}
                    value={value}
                    onChange={handleChange}
                    aria-valuetext={`${displayValue} times font size`}
                />
                <output htmlFor="line-spacing-selector-input" className="line-spacing-selector-value">
                    {displayValue}×
                </output>
            </div>
        </div>
    );
}
