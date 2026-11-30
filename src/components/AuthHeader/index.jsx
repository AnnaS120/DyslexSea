import { Link, Outlet } from "react-router-dom"
import "./AuthHeader.css"

function AuthHeader() {
    return (
        <>
            <header className="header">
                <Link to="/" className="logo">DyslexSea</Link>
            </header>
            <Outlet />
        </>
    )
}

export default AuthHeader