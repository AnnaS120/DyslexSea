import React from "react";
import "./header.css";
import { useContext } from "react";
import { ThemeContext } from "../../context/ThemeContext";
import ToggleTheme from "../ToggleTheme";

import { NavLink, Outlet } from "react-router-dom";
import { FaBookOpen, FaCircleQuestion } from "react-icons/fa6";
import { FiLogOut } from "react-icons/fi";
import { IoDocuments } from "react-icons/io5";

export default function Header() {
  const { darkMode, toggleTheme } = useContext(ThemeContext);

  function handleLogout() {
    localStorage.removeItem("user_id");
  }
  return (
    <>
      <header className="header">
        <NavLink to="/">
          <img src="/unfold.png" alt="Unfold" className="header-logo" />
        </NavLink>

        <nav className="nav-links">
          {/* "end" so it's only highlighted on the home page, not on every page under "/" */}
          <NavLink to="/" end className="nav-item">
            <IoDocuments className="nav-icon" />
            <span>Documents Library</span>
          </NavLink>

          <NavLink to="/dictionary" className="nav-item">
            <FaBookOpen className="nav-icon" />
            <span>Dictionary</span>
          </NavLink>

          <NavLink to="/support" className="nav-item">
            <FaCircleQuestion className="nav-icon" />
            <span>Support</span>
          </NavLink>

          <NavLink
            to="/login"
            replace
            className="nav-item"
            onClick={handleLogout}
          >
            <FiLogOut className="nav-icon" />
            <span>Logout</span>
          </NavLink>
        </nav>
      </header>
      <div className="toggle-theme">
        <ToggleTheme darkMode={darkMode} onToggle={toggleTheme} />
      </div>
      <Outlet />
    </>
  );
}
