import { FaArrowUp, FaArrowDown } from "react-icons/fa";
import "./readingRuler.css";


export default function LineButtons({ onPrevious, onNext, disabled = false }) {
  return (
    <div className="reading-ruler-line-buttons">
      <button
        type="button"
        className="reading-ruler-line-button"
        onClick={() => {
          if (typeof onPrevious === "function") onPrevious();
        }}
        disabled={disabled}
      >
        <FaArrowUp aria-hidden="true" />
        Previous line
      </button>
      <button
        type="button"
        className="reading-ruler-line-button"
        onClick={() => {
          if (typeof onNext === "function") onNext();
        }}
        disabled={disabled}
      >
        <FaArrowDown aria-hidden="true" />
        Next line
      </button>
    </div>
  );
}
