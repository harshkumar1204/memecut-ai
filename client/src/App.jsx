// App.jsx — Now handles authentication state

import { useState } from "react"
import Home from "./components/Home"
import Login from "./components/Login"
import Register from "./components/Register"

function App() {

  // Check if user is already logged in
  const [user, setUser] = useState(localStorage.getItem("name"))
  const [showRegister, setShowRegister] = useState(false)

  function handleLogin(name) {
    setUser(name)
  }

  function handleLogout() {
    localStorage.removeItem("token")
    localStorage.removeItem("name")
    setUser(null)
  }

  // If not logged in, show Login or Register
  if (!user) {
    if (showRegister) {
      return (
        <Register
          onLogin={handleLogin}
          onSwitch={() => setShowRegister(false)}
        />
      )
    }
    return (
      <Login
        onLogin={handleLogin}
        onSwitch={() => setShowRegister(true)}
      />
    )
  }

  // If logged in, show Home
  return (
    <Home
      user={user}
      onLogout={handleLogout}
    />
  )
}

export default App