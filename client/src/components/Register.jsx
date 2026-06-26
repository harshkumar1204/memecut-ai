// Register.jsx — Register form component

import { useState } from "react"

function Register({ onLogin, onSwitch }) {
  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)

  async function handleRegister() {
    if (!name || !email || !password) {
      setError("All fields are required!")
      return
    }

    if (password.length < 6) {
      setError("Password must be at least 6 characters!")
      return
    }

    setError("")
    setLoading(true)

    try {
      const response = await fetch("https://memecut-ai-production.up.railway.app/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password })
      })

      const data = await response.json()

      if (data.error) {
        setError(data.error)
      } else {
        // Save token to localStorage
        localStorage.setItem("token", data.token)
        localStorage.setItem("name", data.name)
        onLogin(data.name)
      }

    } catch (err) {
      setError("Could not connect to server!")
    }

    setLoading(false)
  }

  return (
    <div className="min-h-screen bg-gray-950 text-white flex flex-col items-center justify-center px-4">

      <h1 className="text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-400 mb-2">
        🎭 MemeCut.ai
      </h1>
      <p className="text-gray-400 mb-8">Create your account!</p>

      <div className="w-full max-w-md bg-gray-900 rounded-2xl p-8 border border-gray-800">

        <h2 className="text-2xl font-bold text-white mb-6">Register</h2>

        {error && (
          <p className="text-red-400 text-sm mb-4 bg-red-900/20 px-3 py-2 rounded-lg">
            ⚠️ {error}
          </p>
        )}

        <div className="flex flex-col gap-4">

          <div>
            <label className="text-gray-400 text-sm mb-1 block">Name</label>
            <input
              type="text"
              className="w-full bg-gray-800 text-white rounded-xl p-3 outline-none border border-gray-700 focus:border-purple-500 transition"
              placeholder="Your name"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>

          <div>
            <label className="text-gray-400 text-sm mb-1 block">Email</label>
            <input
              type="email"
              className="w-full bg-gray-800 text-white rounded-xl p-3 outline-none border border-gray-700 focus:border-purple-500 transition"
              placeholder="your@email.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <div>
            <label className="text-gray-400 text-sm mb-1 block">Password</label>
            <input
              type="password"
              className="w-full bg-gray-800 text-white rounded-xl p-3 outline-none border border-gray-700 focus:border-purple-500 transition"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          <button
            onClick={handleRegister}
            disabled={loading}
            className="w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 disabled:opacity-50 text-white font-bold py-3 rounded-xl transition mt-2"
          >
            {loading ? "Creating account..." : "Create Account"}
          </button>

        </div>

        <p className="text-gray-500 text-sm text-center mt-6">
          Already have an account?{" "}
          <button
            onClick={onSwitch}
            className="text-purple-400 hover:text-purple-300"
          >
            Login here
          </button>
        </p>

      </div>

    </div>
  )
}

export default Register