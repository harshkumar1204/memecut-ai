// User.js — Defines the shape of a user in our database

const mongoose = require("mongoose")

const userSchema = new mongoose.Schema({

  // User's name
  name: {
    type: String,
    required: true
  },

  // User's email — must be unique
  email: {
    type: String,
    required: true,
    unique: true
  },

  // Hashed password — never plain text!
  password: {
    type: String,
    required: true
  },

  // When the account was created
  createdAt: {
    type: Date,
    default: Date.now
  }

})

module.exports = mongoose.model("User", userSchema)