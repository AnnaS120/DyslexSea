import React from "react";
import "./header.css";

import { NavLink, Outlet } from "react-router-dom";

export default function Header() {
  return (
    <>
      <header className="header">
        <NavLink to="/" className="logo">
          DyslexSea
        </NavLink>

        <nav className="nav-links">
          <NavLink to="/">Home</NavLink>
          <NavLink to="/dictionary">Dictionary</NavLink>
          <NavLink to="/support">Support</NavLink>
        </nav>
      </header>

      <Outlet />
    </>
  );
}
