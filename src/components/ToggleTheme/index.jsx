import React from "react";
import { FaSun, FaMoon } from "react-icons/fa";
import "./toggleTheme.css";

export default function ToggleTheme({ darkMode, onToggle }) {
  return (
    <button
      className="theme-toggle"
      onClick={onToggle}
      aria-label={darkMode ? "Switch to light mode" : "Switch to dark mode"}
      title={darkMode ? "Light mode" : "Dark mode"}
    >
      {darkMode ? <FaSun /> : <FaMoon />}
    </button>
  );
}
