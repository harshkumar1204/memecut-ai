const express = require("express")
const cors = require("cors")
const dotenv = require("dotenv")
const mongoose = require("mongoose")
const Groq = require("groq-sdk")
const Meme = require("./models/Meme")

dotenv.config()

const app = express()
const PORT = 3000

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY })

app.use(cors())
app.use(express.json())

mongoose.connect(process.env.MONGODB_URI)
  .then(() => console.log("✅ Connected to MongoDB!"))
  .catch((err) => console.error("❌ MongoDB error:", err.message))

  // Auth routes
const authRoutes = require("./routes/auth")
app.use("/api/auth", authRoutes)

app.get("/", (req, res) => {
  res.json({ message: "CreatorForge.ai server is running! 🎭" })
})

// Get history — supports filtering by type
app.get("/api/history", async (req, res) => {
  try {
    const { type } = req.query // e.g. /api/history?type=linkedin
    const filter = type ? { type } : {}
    const memes = await Meme.find(filter).sort({ createdAt: -1 }).limit(10)
    res.json(memes)
  } catch (err) {
    res.status(500).json({ error: "Could not fetch history" })
  }
})

// ── Meme generator (your original, untouched) ──────────────────────────────
app.post("/api/generate", async (req, res) => {
  const { joke } = req.body

  if (!joke) {
    return res.status(400).json({ error: "Please provide a joke!" })
  }

  try {
    const templatesRes = await fetch("https://api.imgflip.com/get_memes")
    const templatesData = await templatesRes.json()
    const memes = templatesData.data.memes.slice(0, 50)
    const templateNames = memes.map(m => m.name).join(", ")

    const completion = await groq.chat.completions.create({
      model: "llama-3.3-70b-versatile",
      messages: [
        {
          role: "system",
          content: "You are a meme expert who helps student content creators. Always reply in valid JSON only, no extra text, no markdown."
        },
        {
          role: "user",
          content: `
            Given this joke or funny idea: "${joke}"
            
            Choose the BEST meme template from this list: ${templateNames}
            
            Reply ONLY in this exact JSON format:
            {
              "template": "exact template name from the list above",
              "caption": "funny caption for the meme",
              "hashtags": "#tag1 #tag2 #tag3 #tag4 #tag5"
            }
          `
        }
      ],
      temperature: 0.8,
    })

    const text = completion.choices[0].message.content
    const cleaned = text.replace(/```json|```/g, "").trim()
    const memeData = JSON.parse(cleaned)

    const matchedTemplate = memes.find(
      m => m.name.toLowerCase() === memeData.template.toLowerCase()
    )
    const imageUrl = matchedTemplate ? matchedTemplate.url : null

    const savedMeme = await Meme.create({
      joke,
      type: "meme",
      template: memeData.template,
      caption: memeData.caption,
      hashtags: memeData.hashtags,
      imageUrl
    })

    console.log("💾 Meme saved:", savedMeme._id)

    res.json({ ...memeData, imageUrl, id: savedMeme._id })

  } catch (err) {
    console.error("Error:", err.message)
    res.status(500).json({ error: "AI generation failed. Please try again." })
  }
})

// ── LinkedIn post generator ────────────────────────────────────────────────
app.post("/api/generate/linkedin", async (req, res) => {
  const { idea } = req.body

  if (!idea) {
    return res.status(400).json({ error: "Please provide an idea!" })
  }

  try {
    const completion = await groq.chat.completions.create({
      model: "llama-3.3-70b-versatile",
      messages: [
        {
          role: "system",
          content: "You are a LinkedIn content expert for student creators and developers. Always reply in valid JSON only, no extra text, no markdown."
        },
        {
          role: "user",
          content: `
            Write a LinkedIn post for this idea: "${idea}"

            Rules:
            - Hook in the first line (makes people stop scrolling)
            - Conversational but professional tone
            - 100-150 words max
            - End with a question to drive comments
            - 3-5 relevant hashtags

            Reply ONLY in this exact JSON format:
            {
              "post": "full LinkedIn post text here",
              "hashtags": "#tag1 #tag2 #tag3"
            }
          `
        }
      ],
      temperature: 0.8,
    })

    const text = completion.choices[0].message.content
    const cleaned = text.replace(/```json|```/g, "").trim()
    const data = JSON.parse(cleaned)

    const saved = await Meme.create({
      joke: idea,
      type: "linkedin",
      caption: data.post,
      hashtags: data.hashtags,
    })

    console.log("💾 LinkedIn post saved:", saved._id)

    res.json({ ...data, id: saved._id })

  } catch (err) {
    console.error("Error:", err.message)
    res.status(500).json({ error: "AI generation failed. Please try again." })
  }
})

// ── Reel caption generator ─────────────────────────────────────────────────
app.post("/api/generate/reel", async (req, res) => {
  const { idea } = req.body

  if (!idea) {
    return res.status(400).json({ error: "Please provide an idea!" })
  }

  try {
    const completion = await groq.chat.completions.create({
      model: "llama-3.3-70b-versatile",
      messages: [
        {
          role: "system",
          content: "You are an Instagram Reels expert for Gen Z student creators. Always reply in valid JSON only, no extra text, no markdown."
        },
        {
          role: "user",
          content: `
            Write an Instagram Reel caption for: "${idea}"

            Rules:
            - First line must be a scroll-stopping hook (curiosity or relatable pain)
            - Short sentences, punchy energy
            - Add 1-2 relevant emojis naturally (not spammy)
            - Call to action at the end (save, share, comment)
            - 5-8 hashtags mixing niche + broad

            Reply ONLY in this exact JSON format:
            {
              "caption": "full reel caption here",
              "hashtags": "#tag1 #tag2 #tag3 #tag4 #tag5"
            }
          `
        }
      ],
      temperature: 0.9,
    })

    const text = completion.choices[0].message.content
    const cleaned = text.replace(/```json|```/g, "").trim()
    const data = JSON.parse(cleaned)

    const saved = await Meme.create({
      joke: idea,
      type: "reel",
      caption: data.caption,
      hashtags: data.hashtags,
    })

    console.log("💾 Reel caption saved:", saved._id)

    res.json({ ...data, id: saved._id })

  } catch (err) {
    console.error("Error:", err.message)
    res.status(500).json({ error: "AI generation failed. Please try again." })
  }
})

// ── Hashtag pack generator ─────────────────────────────────────────────────
app.post("/api/generate/hashtags", async (req, res) => {
  const { idea, platform } = req.body // platform: 'instagram' | 'linkedin' | 'twitter'

  if (!idea) {
    return res.status(400).json({ error: "Please provide an idea!" })
  }

  try {
    const completion = await groq.chat.completions.create({
      model: "llama-3.3-70b-versatile",
      messages: [
        {
          role: "system",
          content: "You are a social media hashtag strategist. Always reply in valid JSON only, no extra text, no markdown."
        },
        {
          role: "user",
          content: `
            Generate a hashtag pack for: "${idea}"
            Platform: ${platform || "instagram"}

            Create 3 tiers:
            - Niche (small, targeted, 10k-100k posts): 5 hashtags
            - Mid (100k-1M posts): 5 hashtags  
            - Broad (1M+ posts): 5 hashtags

            Reply ONLY in this exact JSON format:
            {
              "niche": ["#tag1", "#tag2", "#tag3", "#tag4", "#tag5"],
              "mid": ["#tag1", "#tag2", "#tag3", "#tag4", "#tag5"],
              "broad": ["#tag1", "#tag2", "#tag3", "#tag4", "#tag5"],
              "recommended": "#tag1 #tag2 #tag3 #tag4 #tag5 #tag6 #tag7 #tag8 #tag9 #tag10"
            }
          `
        }
      ],
      temperature: 0.7,
    })

    const text = completion.choices[0].message.content
    const cleaned = text.replace(/```json|```/g, "").trim()
    const data = JSON.parse(cleaned)

    const saved = await Meme.create({
      joke: idea,
      type: "hashtag",
      hashtags: data.recommended,
    })

    console.log("💾 Hashtag pack saved:", saved._id)

    res.json({ ...data, id: saved._id })

  } catch (err) {
    console.error("Error:", err.message)
    res.status(500).json({ error: "AI generation failed. Please try again." })
  }
})

app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`)
})