import { useState } from "react"
import { useNavigate } from "react-router-dom"
import AuthPanel from "../../components/AuthPanel"

const API_URL = import.meta.env.PROD
    ? "/api"
    : "http://localhost:3000";

function Registration() {
    const [name, setName] = useState("")
    const [email, setEmail] = useState("")
    const [password, setPassword] = useState("")
    const [confirmPassword, setConfirmPassword] = useState("")
    const [error, setError] = useState("")
    const navigate = useNavigate()

    async function handleSubmit(e) {
        e.preventDefault()
        setError("")

        if (!name.trim() || !email.trim() || !password || !confirmPassword) {
            setError("Please fill in all fields.")
            return
        }

        if (password.length < 6) {
            setError("Password must be at least 6 characters.")
            return
        }

        if (password !== confirmPassword) {
            setError("Passwords do not match.")
            return
        }

        try {
            const response = await fetch(`${API_URL}/users/register`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ name: name.trim(), email: email.trim(), password }),
            })

            const data = await response.json().catch(() => ({}))

            if (!response.ok) {
                throw new Error(data.error || "Signup failed. Please try again.")
            }

            navigate("/register/success")
        } catch (err) {
            setError(err.message)
        }
    }

    return (
        <AuthPanel>
            <form className="auth-form" onSubmit={handleSubmit}>
                <label htmlFor="name">Name:</label>
                <input
                    id="name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    autoComplete="name"
                />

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
                    autoComplete="new-password"
                />

                <label htmlFor="confirmPassword">Re-enter password:</label>
                <input
                    id="confirmPassword"
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    autoComplete="new-password"
                />

                {error && <p className="auth-error" role="alert">{error}</p>}

                <button type="submit">Signup</button>
            </form>
        </AuthPanel>
    )
}

export default Registration