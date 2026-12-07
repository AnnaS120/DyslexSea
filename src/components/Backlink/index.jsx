import React from "react";
import { Link } from "react-router-dom";
import { FaArrowLeft } from "react-icons/fa";
import "./backlink.css";

export default function BackLink({ to = "/", children = "Back to documents" }) {
  return (
    <Link to={to} className="back-link">
      <FaArrowLeft aria-hidden="true" />
      {children}
    </Link>
  );
}
