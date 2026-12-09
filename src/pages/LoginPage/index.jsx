import { useState } from "react"
import { useNavigate } from "react-router-dom"
import AuthPanel from "../../components/AuthPanel"


const API_URL = import.meta.env.PROD
    ? "/api"
    : "http://localhost:3000";

export default function Login() {
    const [email, setEmail] = useState("")
    const [password, setPassword] = useState("")
    const [error, setError] = useState("")
    const navigate = useNavigate()

    async function handleSubmit(e) {
        e.preventDefault()
        setError("")

        if (!email.trim() || !password) {
            setError("Please enter your email and password.")
            return
        }

        try {
            const response = await fetch(`${API_URL}/users/login`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email: email.trim(), password }),
            })

            const data = await response.json().catch(() => ({}))

            if (!response.ok) {
                throw new Error(data.error || "Login failed. Please try again.")
            }

            const userResponse = await fetch(`${API_URL}/users/${encodeURIComponent(email.trim())}`)
            const userData = await userResponse.json().catch(() => ({}))

            if (!userResponse.ok || !userData.user_id) {
                throw new Error("Could not load your account. Please try again.")
            }

            localStorage.setItem("user_id", userData.user_id)


            navigate("/")
        } catch (err) {
            setError(err.message)
        }
    }

    return (
        <AuthPanel>
            <form className="auth-form" onSubmit={handleSubmit}>
                <label htmlFor="email">E-mail:</label>
                <input
                    id="email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    autoComplete="email"
                />

                <label htmlFor="password">Password:</label>
                <input
                    id="password"
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    autoComplete="current-password"
                />

                {error && <p className="auth-error" role="alert">{error}</p>}

                <button type="submit">Login</button>
            </form>
        </AuthPanel>
    )
}
