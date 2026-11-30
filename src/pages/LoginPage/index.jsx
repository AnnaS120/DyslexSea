import React from 'react';
import { useState } from "react"
import { useNavigate, Link } from "react-router-dom"

import "./login.css"

export default function LoginPage() {
    const [email, setEmail] = useState("")
    const [password, setPassword] = useState("")
    const [error, setError] = useState("")
    const [loading, setLoading] = useState(false)
    const navigate = useNavigate()

    async function handleSubmit(e) {
        e.preventDefault()
        setError("")

        if (!email.trim() || !password) {
            setError("Please enter your email and password.")
            return
        }

        setLoading(true)

        try {
            // Placeholder: replace this with a real API call later
            await new Promise((resolve) => setTimeout(resolve, 800))

            if (password.length < 6) {
                throw new Error("Incorrect email or password.")
            }

            navigate("/")
        } catch (err) {
            setError(err.message)
        } finally {
            setLoading(false)
        }
    }

    return (
      <>
        <header className="header">
                <Link to="/" className="logo">Dyslexsea</Link>
        </header>
        
        <div className="login">
            <h1>Log in</h1>

            <form onSubmit={handleSubmit}>
                <label htmlFor="email">Email</label>
                <input
                    id="email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    autoComplete="email"
                />

                <label htmlFor="password">Password</label>
                <input
                    id="password"
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    autoComplete="current-password"
                />

                {error && <p className="login-error" role="alert">{error}</p>}

                <button type="submit" disabled={loading}>
                    {loading ? "Logging in..." : "Log in"}
                </button>
            </form>
        </div>
      </>
    )
}

