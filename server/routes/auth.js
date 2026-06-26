// auth.js — Handles register and login routes

const express = require("express")
const bcrypt = require("bcryptjs")
const jwt = require("jsonwebtoken")
const User = require("../models/User")

const router = express.Router()

// Register route — creates a new user
router.post("/register", async (req, res) => {

  const { name, email, password } = req.body

  // Check all fields are provided
  if (!name || !email || !password) {
    return res.status(400).json({ error: "All fields are required!" })
  }

  try {

    // Check if email already exists
    const existingUser = await User.findOne({ email })
    if (existingUser) {
      return res.status(400).json({ error: "Email already registered!" })
    }

    // Hash the password before saving
    const hashedPassword = await bcrypt.hash(password, 10)

    // Create the user
    const user = await User.create({
      name,
      email,
      password: hashedPassword
    })

    // Create JWT token
    const token = jwt.sign(
      { userId: user._id, name: user.name },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    )

    res.json({
      message: "Account created successfully!",
      token,
      name: user.name
    })

  } catch (err) {
    console.error("Register error:", err.message)
    res.status(500).json({ error: "Registration failed!" })
  }

})

// Login route — logs in an existing user
router.post("/login", async (req, res) => {

  const { email, password } = req.body

  if (!email || !password) {
    return res.status(400).json({ error: "All fields are required!" })
  }

  try {

    // Find user by email
    const user = await User.findOne({ email })
    if (!user) {
      return res.status(400).json({ error: "Invalid email or password!" })
    }

    // Compare password with hashed password
    const isMatch = await bcrypt.compare(password, user.password)
    if (!isMatch) {
      return res.status(400).json({ error: "Invalid email or password!" })
    }

    // Create JWT token
    const token = jwt.sign(
      { userId: user._id, name: user.name },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    )

    res.json({
      message: "Logged in successfully!",
      token,
      name: user.name
    })

  } catch (err) {
    console.error("Login error:", err.message)
    res.status(500).json({ error: "Login failed!" })
  }

})

module.exports = router