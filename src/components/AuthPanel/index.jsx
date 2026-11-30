import { NavLink } from "react-router-dom"
import "./AuthPanel.css"

function AuthPanel({ children }) {
    return (
        <div className="auth-page">
            <div className="auth-welcome">
                <h1>Welcome</h1>
                <p>Sign up or login to try an easier reading experience</p>
            </div>

            <div className="auth-card">
                <div className="auth-tabs">
                    <NavLink to="/login" className="auth-tab">Login</NavLink>
                    <NavLink to="/register" className="auth-tab">Signup</NavLink>
                </div>
                {children}
            </div>
        </div>
    )
}

export default AuthPanel