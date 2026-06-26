const mongoose = require("mongoose")

const MemeSchema = new mongoose.Schema({
  joke: {
    type: String,
    required: true,
  },
  type: {
    type: String,
    enum: ["meme", "linkedin", "reel", "hashtag"],
    default: "meme",
  },
  template: {
    type: String, // only used for memes
  },
  caption: {
    type: String,
  },
  hashtags: {
    type: String,
  },
  imageUrl: {
    type: String, // only used for memes
  },
}, {
  timestamps: true,
})

module.exports = mongoose.model("Meme", MemeSchema)