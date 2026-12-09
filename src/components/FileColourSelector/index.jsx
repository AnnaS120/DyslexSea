import { useContext } from "react";
import { FaBan } from "react-icons/fa";
import "./fileColourSelector.css";
import { FILE_COLOUR_OPTIONS, NO_FILE_COLOUR } from "./colours";
import { ThemeContext } from "../../context/ThemeContext";

export default function FileColourSelector({ value = NO_FILE_COLOUR, onChange, fileName = "document" }) {
    const darkMode = useContext(ThemeContext)?.darkMode ?? false;

    function handleSelect(colour) {
        if (colour !== value && typeof onChange === "function") {
            onChange(colour);
        }
    }

    const noColourSelected = value === NO_FILE_COLOUR;

    return (
        <div
            role="radiogroup"
            // One of these per card, so the name includes the file to tell them apart
            aria-label={`Colour for ${fileName}`}
            className="file-colour-selector"
        >
            {FILE_COLOUR_OPTIONS.map((colour) => {
                const selected = colour.value === value;
                return (
                    <button
                        key={colour.value}
                        type="button"
                        role="radio"
                        aria-checked={selected}
                        aria-label={colour.label}
                        title={colour.label}
                        className={`file-colour-swatch${selected ? " selected" : ""}`}
                        style={{ backgroundColor: darkMode ? colour.dark : colour.light }}
                        onClick={() => handleSelect(colour.value)}
                    />
                );
            })}

            <button
                type="button"
                role="radio"
                aria-checked={noColourSelected}
                aria-label="No colour"
                title="No colour"
                className={`file-colour-swatch file-colour-none${noColourSelected ? " selected" : ""}`}
                onClick={() => handleSelect(NO_FILE_COLOUR)}
            >
                <FaBan aria-hidden="true" />
            </button>
        </div>
    );
}
