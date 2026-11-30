import { useState } from "react"
import { useNavigate } from "react-router-dom"
import { AuthPanel } from "../../components"

import "./Login.css"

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
            // Placeholder: replace this with a real API call later
            await new Promise((resolve) => setTimeout(resolve, 800))

            if (password.length < 6) {
                throw new Error("Incorrect email or password.")
            }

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
