import { Link } from "react-router-dom"

import "./SuccessfulRegistration.css"

export default function SuccessfulRegistration() {
    return (
        <div className="auth-success">
            <p>Sign up successful.</p>
            <Link to="/login">Go to login page</Link>
        </div>
    )
}

