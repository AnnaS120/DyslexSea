import React from "react";
import "./header.css";
import { useContext } from "react";
import { ThemeContext } from "../../context/ThemeContext";
import ToggleTheme from "../ToggleTheme";

import { NavLink, Outlet } from "react-router-dom";
import { FaBookOpen, FaCircleQuestion } from "react-icons/fa6";
import { FiLogOut } from "react-icons/fi";

export default function Header() {
  const { darkMode, toggleTheme } = useContext(ThemeContext);

  function handleLogout() {
    localStorage.removeItem("user_id");
  }
  return (
    <>
      <header className="header">
        <NavLink to="/" className="logo">
          DyslexSea
        </NavLink>

        <nav className="nav-links">
          <NavLink to="/dictionary" className="nav-item">
            <FaBookOpen className="nav-icon" />
            <span>Dictionary</span>
          </NavLink>

          <NavLink to="/support" className="nav-item">
            <FaCircleQuestion className="nav-icon" />
            <span>Support</span>
          </NavLink>

          <NavLink to="/login" replace className="nav-item" onClick={handleLogout}>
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
