import { NavLink } from "react-router-dom";
import { FaPalette, FaMicrophone, FaBookOpen } from "react-icons/fa";
import "./AuthPanel.css";

function AuthPanel({ children }) {
  return (
    <div className="auth-page">
      <section className="auth-welcome">
        <div className="auth-welcome-content">
          <img src="/unfold.png" alt="Unfold" className="auth-logo" />
          <p className="auth-tagline">
            A personalised, reading-friendly platform designed with dyslexia in
            mind.
          </p>

          <div className="auth-features">
            <div className="auth-feature">
              <span>
                <FaPalette />
              </span>
              <p>Choose colours and fonts that suit you</p>
            </div>

            <div className="auth-feature">
              <span>
                <FaMicrophone />
              </span>
              <p>Search your files with your voice</p>
            </div>

            <div className="auth-feature">
              <span>
                <FaBookOpen />
              </span>
              <p>Look up words as you read</p>
            </div>
          </div>
        </div>
      </section>

      <section className="auth-right">
        <div className="auth-card">
          <div className="auth-tabs">
            <NavLink to="/login" className="auth-tab">
              Login
            </NavLink>

            <NavLink to="/register" className="auth-tab">
              Sign up
            </NavLink>
          </div>

          {children}
        </div>
      </section>
    </div>
  );
}

export default AuthPanel;
