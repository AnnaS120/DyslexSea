import "./fontSizeSelector.css";
import { MIN_SIZE, MAX_SIZE, SIZE_STEP, DEFAULT_SIZE } from "./sizes";

export default function FontSizeSelector({ value = DEFAULT_SIZE, onChange }) {
    function handleChange(e) {
        if (typeof onChange === "function") {
            onChange(Number(e.target.value));
        }
    }

    return (
        <div className="font-size-selector">
            <label htmlFor="font-size-selector-input" className="font-size-selector-label">
                Font size
            </label>
            <div className="font-size-selector-control">
                <input
                    id="font-size-selector-input"
                    className="font-size-selector-input"
                    type="range"
                    min={MIN_SIZE}
                    max={MAX_SIZE}
                    step={SIZE_STEP}
                    value={value}
                    onChange={handleChange}
                    aria-valuetext={`${value} pixels`}
                />
                <output htmlFor="font-size-selector-input" className="font-size-selector-value">
                    {value}px
                </output>
            </div>
        </div>
    );
}
