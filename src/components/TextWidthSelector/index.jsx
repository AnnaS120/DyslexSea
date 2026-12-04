import "./textWidthSelector.css";
import { MIN_WIDTH, MAX_WIDTH, WIDTH_STEP, DEFAULT_WIDTH } from "./widths";

export default function TextWidthSelector({ value = DEFAULT_WIDTH, onChange }) {
    function handleChange(e) {
        if (typeof onChange === "function") {
            onChange(Number(e.target.value));
        }
    }

    return (
        <div className="text-width-selector">
            <label htmlFor="text-width-selector-input" className="text-width-selector-label">
                Text width
            </label>
            <div className="text-width-selector-control">
                <input
                    id="text-width-selector-input"
                    className="text-width-selector-input"
                    type="range"
                    min={MIN_WIDTH}
                    max={MAX_WIDTH}
                    step={WIDTH_STEP}
                    value={value}
                    onChange={handleChange}
                    aria-valuetext={`${value} characters per line`}
                />
                <output htmlFor="text-width-selector-input" className="text-width-selector-value">
                    {value} characters
                </output>
            </div>
        </div>
    );
}
