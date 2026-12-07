import React from "react";
import { FaChevronRight } from "react-icons/fa";
import "./wordCard.css";

export default function WordCard({ word, onClick }) {
  return (
    <button className="dictionary-word-card" onClick={onClick} type="button">
      <span>{word.word}</span>
      <FaChevronRight />
    </button>
  );
}
