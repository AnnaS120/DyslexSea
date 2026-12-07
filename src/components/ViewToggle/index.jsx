import { FaFilePdf, FaFont } from "react-icons/fa";
import "./viewToggle.css";

export const VIEW_ORIGINAL = "original";
export const VIEW_TEXT = "text";

const OPTIONS = [
    { value: VIEW_ORIGINAL, label: "Original file", Icon: FaFilePdf },
    { value: VIEW_TEXT, label: "Text editor", Icon: FaFont },
];

export default function ViewToggle({ value = VIEW_TEXT, onChange }) {
    return (
        <div className="view-toggle" role="group" aria-label="Document view">
            {OPTIONS.map(({ value: optionValue, label, Icon }) => {
                const selected = value === optionValue;

                return (
                    <button
                        key={optionValue}
                        type="button"
                        className={`view-toggle-option${selected ? " selected" : ""}`}
                        aria-pressed={selected}
                        onClick={() => {
                            if (!selected && typeof onChange === "function") {
                                onChange(optionValue);
                            }
                        }}
                    >
                        <Icon aria-hidden="true" />
                        {label}
                    </button>
                );
            })}
        </div>
    );
}
