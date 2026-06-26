import { useState } from "react"

const TABS = [
  { id: "meme",     label: "😂 Meme",      placeholder: "e.g. When the professor says the exam is easy but you've never attended a single lecture..." },
  { id: "linkedin", label: "💼 LinkedIn",   placeholder: "e.g. Just cracked my first coding interview after 3 months of prep..." },
  { id: "reel",     label: "🎬 Reel",       placeholder: "e.g. A day in the life of a CS student during placement season..." },
  { id: "hashtag",  label: "🏷️ Hashtags",  placeholder: "e.g. placement prep, DSA, student developer..." },
]

const API_ENDPOINTS = {
  meme:     { url: "https://memecut-ai-production.up.railway.app/api/generate",          bodyKey: "joke" },
  linkedin: { url: "https://memecut-ai-production.up.railway.app/api/generate/linkedin", bodyKey: "idea" },
  reel:     { url: "https://memecut-ai-production.up.railway.app/api/generate/reel",     bodyKey: "idea" },
  hashtag:  { url: "https://memecut-ai-production.up.railway.app/api/generate/hashtags", bodyKey: "idea" },
}

function Home({ user, onLogout }) {
  const [activeTab, setActiveTab] = useState("meme")
  const [input, setInput] = useState("")
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const [copied, setCopied] = useState("")
  const [history, setHistory] = useState([])
  const [showHistory, setShowHistory] = useState(false)

  function switchTab(tab) {
    setActiveTab(tab)
    setResult(null)
    setInput("")
    setError("")
  }

  async function handleGenerate() {
    if (!input.trim()) {
      setError("Please enter something first!")
      return
    }

    setError("")
    setLoading(true)
    setResult(null)

    try {
      const { url, bodyKey } = API_ENDPOINTS[activeTab]
      const response = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ [bodyKey]: input })
      })

      const data = await response.json()
      if (!response.ok) throw new Error(data.error || "Generation failed")
      setResult(data)

    } catch (err) {
      setError(err.message || "Could not connect to server. Is it running?")
    }

    setLoading(false)
  }

  async function handleHistory() {
    try {
      const response = await fetch(`https://memecut-ai-production.up.railway.app/api/history?type=${activeTab}`)
      const data = await response.json()
      setHistory(data)
      setShowHistory(true)
    } catch (err) {
      setError("Could not fetch history!")
    }
  }

  function handleCopy(text, label) {
    navigator.clipboard.writeText(text)
    setCopied(label)
    setTimeout(() => setCopied(""), 2000)
  }

  function handleDownload(imageUrl, template) {
    const link = document.createElement("a")
    link.href = imageUrl
    link.download = `${template}.jpg`
    link.target = "_blank"
    link.click()
  }

  function handleCopyAll() {
    let text = ""
    if (activeTab === "meme")     text = `Caption: ${result.caption}\n\nHashtags: ${result.hashtags}`
    if (activeTab === "linkedin") text = `${result.post}\n\n${result.hashtags}`
    if (activeTab === "reel")     text = `${result.caption}\n\n${result.hashtags}`
    if (activeTab === "hashtag")  text = result.recommended
    navigator.clipboard.writeText(text)
    setCopied("all")
    setTimeout(() => setCopied(""), 2000)
  }

  const currentTab = TABS.find(t => t.id === activeTab)

  const generateLabel = {
    meme:     "Generate Meme ✨",
    linkedin: "Write LinkedIn Post ✨",
    reel:     "Write Reel Caption ✨",
    hashtag:  "Generate Hashtags ✨",
  }

  const resultTitle = {
    meme:     "🎯 Your Meme is Ready!",
    linkedin: "💼 Your LinkedIn Post is Ready!",
    reel:     "🎬 Your Reel Caption is Ready!",
    hashtag:  "🏷️ Your Hashtag Pack is Ready!",
  }

  return (
    <div className="min-h-screen bg-gray-950 text-white flex flex-col items-center px-4 py-12">

      {/* Header */}
      <div className="text-center mb-8">
        <h1 className="text-6xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-400 mb-3">
          🎭 MemeCut.ai
        </h1>
        <p className="text-gray-400 text-lg">
          Turn your ideas into viral content in 60 seconds
        </p>

        {/* User info and logout */}
        <div className="flex items-center justify-center gap-4 mt-4">
          <span className="text-gray-400 text-sm">
            👋 Hey, <span className="text-purple-400 font-semibold">{user}</span>!
          </span>
          <button
            onClick={onLogout}
            className="text-xs text-gray-500 hover:text-red-400 border border-gray-700 hover:border-red-500 px-3 py-1 rounded-lg transition"
          >
            Logout
          </button>
        </div>

        <button
          onClick={handleHistory}
          className="mt-4 text-sm text-purple-400 hover:text-purple-300 border border-purple-800 hover:border-purple-500 px-4 py-2 rounded-lg transition"
        >
          📜 View History
        </button>
      </div>

      {/* Tabs */}
      <div className="w-full max-w-lg flex gap-2 mb-4 bg-gray-900 p-1 rounded-xl border border-gray-800">
        {TABS.map(tab => (
          <button
            key={tab.id}
            onClick={() => switchTab(tab.id)}
            className={`flex-1 text-sm font-medium py-2 rounded-lg transition ${
              activeTab === tab.id
                ? "bg-gradient-to-r from-purple-600 to-pink-600 text-white"
                : "text-gray-400 hover:text-white"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* History Section */}
      {showHistory && (
        <div className="w-full max-w-lg bg-gray-900 rounded-2xl p-6 border border-gray-800 mb-6">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-lg font-bold text-purple-400">📜 Recent — {currentTab.label}</h2>
            <button onClick={() => setShowHistory(false)} className="text-gray-500 hover:text-white text-sm">
              ✕ Close
            </button>
          </div>

          {history.length === 0 ? (
            <p className="text-gray-500 text-sm">Nothing generated yet for this tool!</p>
          ) : (
            <div className="flex flex-col gap-3">
              {history.map((item) => (
                <div
                  key={item._id}
                  className="bg-gray-800 rounded-xl p-3 cursor-pointer hover:border hover:border-purple-500 border border-transparent transition"
                  onClick={() => {
                    setInput(item.joke)
                    setResult(
                      activeTab === "linkedin"
                        ? { post: item.caption, hashtags: item.hashtags }
                        : activeTab === "hashtag"
                        ? { recommended: item.hashtags }
                        : item
                    )
                    setShowHistory(false)
                  }}
                >
                  <p className="text-white text-sm font-medium truncate">{item.joke}</p>
                  {item.template && <p className="text-purple-400 text-xs mt-1">{item.template}</p>}
                  {item.caption && !item.template && (
                    <p className="text-gray-400 text-xs mt-1 truncate">{item.caption}</p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Input Card */}
      <div className="w-full max-w-lg bg-gray-900 rounded-2xl p-6 border border-gray-800 shadow-xl">

        <label className="text-gray-400 text-sm font-medium mb-2 block">
          💡 {activeTab === "meme" ? "Your joke or funny idea" :
              activeTab === "linkedin" ? "What do you want to post about?" :
              activeTab === "reel" ? "What's your reel about?" :
              "What's your content about?"}
        </label>

        <textarea
          className="w-full bg-gray-800 text-white rounded-xl p-4 text-base resize-none outline-none border border-gray-700 focus:border-purple-500 transition"
          rows={4}
          placeholder={currentTab.placeholder}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          maxLength={300}
        />

        <p className="text-gray-600 text-xs mt-1 text-right">
          {input.length} / 300 characters
        </p>

        {error && (
          <p className="text-red-400 text-sm mt-2 bg-red-900/20 px-3 py-2 rounded-lg">
            ⚠️ {error}
          </p>
        )}

        <button
          onClick={handleGenerate}
          disabled={loading}
          className="mt-4 w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 disabled:opacity-50 text-white font-bold py-3 px-8 rounded-xl transition transform hover:scale-105 active:scale-95"
        >
          {loading ? (
            <span className="flex items-center justify-center gap-2">
              <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24" fill="none">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"/>
              </svg>
              Generating...
            </span>
          ) : generateLabel[activeTab]}
        </button>

      </div>

      {/* Result Section */}
      {result && (
        <div className="w-full max-w-lg mt-8 flex flex-col gap-4">

          <h2 className="text-2xl font-bold text-center text-purple-400">
            {resultTitle[activeTab]}
          </h2>

          {/* MEME result */}
          {activeTab === "meme" && (
            <>
              {result.imageUrl && (
                <div className="bg-gray-900 rounded-2xl p-4 border border-purple-800 shadow-lg">
                  <p className="text-purple-400 text-xs font-semibold uppercase tracking-widest mb-3">
                    🖼️ {result.template}
                  </p>
                  <img src={result.imageUrl} alt={result.template} className="w-full rounded-xl" />
                  <button
                    onClick={() => handleDownload(result.imageUrl, result.template)}
                    className="mt-3 w-full bg-gray-800 hover:bg-gray-700 text-white text-sm font-medium py-2 rounded-xl transition"
                  >
                    ⬇️ Download Template
                  </button>
                </div>
              )}
              <div className="bg-gray-900 rounded-2xl p-5 border border-pink-800 shadow-lg">
                <div className="flex justify-between items-start">
                  <div className="flex-1 mr-4">
                    <p className="text-pink-400 text-xs font-semibold uppercase tracking-widest mb-1">💬 Caption</p>
                    <p className="text-white text-lg font-bold">{result.caption}</p>
                  </div>
                  <button onClick={() => handleCopy(result.caption, "caption")} className="text-xs bg-gray-800 hover:bg-gray-700 px-3 py-1 rounded-lg transition shrink-0">
                    {copied === "caption" ? "✅ Copied!" : "📋 Copy"}
                  </button>
                </div>
              </div>
              <div className="bg-gray-900 rounded-2xl p-5 border border-blue-800 shadow-lg">
                <div className="flex justify-between items-start">
                  <div className="flex-1 mr-4">
                    <p className="text-blue-400 text-xs font-semibold uppercase tracking-widest mb-1">#️⃣ Hashtags</p>
                    <p className="text-blue-300 font-semibold">{result.hashtags}</p>
                  </div>
                  <button onClick={() => handleCopy(result.hashtags, "hashtags")} className="text-xs bg-gray-800 hover:bg-gray-700 px-3 py-1 rounded-lg transition shrink-0">
                    {copied === "hashtags" ? "✅ Copied!" : "📋 Copy"}
                  </button>
                </div>
              </div>
            </>
          )}

          {/* LINKEDIN result */}
          {activeTab === "linkedin" && (
            <>
              <div className="bg-gray-900 rounded-2xl p-5 border border-blue-800 shadow-lg">
                <div className="flex justify-between items-start mb-3">
                  <p className="text-blue-400 text-xs font-semibold uppercase tracking-widest">💼 LinkedIn Post</p>
                  <button onClick={() => handleCopy(result.post, "post")} className="text-xs bg-gray-800 hover:bg-gray-700 px-3 py-1 rounded-lg transition shrink-0">
                    {copied === "post" ? "✅ Copied!" : "📋 Copy"}
                  </button>
                </div>
                <p className="text-white text-base leading-relaxed whitespace-pre-line">{result.post}</p>
              </div>
              <div className="bg-gray-900 rounded-2xl p-5 border border-purple-800 shadow-lg">
                <div className="flex justify-between items-start">
                  <div className="flex-1 mr-4">
                    <p className="text-purple-400 text-xs font-semibold uppercase tracking-widest mb-1">#️⃣ Hashtags</p>
                    <p className="text-purple-300 font-semibold">{result.hashtags}</p>
                  </div>
                  <button onClick={() => handleCopy(result.hashtags, "hashtags")} className="text-xs bg-gray-800 hover:bg-gray-700 px-3 py-1 rounded-lg transition shrink-0">
                    {copied === "hashtags" ? "✅ Copied!" : "📋 Copy"}
                  </button>
                </div>
              </div>
            </>
          )}

          {/* REEL result */}
          {activeTab === "reel" && (
            <>
              <div className="bg-gray-900 rounded-2xl p-5 border border-pink-800 shadow-lg">
                <div className="flex justify-between items-start mb-3">
                  <p className="text-pink-400 text-xs font-semibold uppercase tracking-widest">🎬 Reel Caption</p>
                  <button onClick={() => handleCopy(result.caption, "caption")} className="text-xs bg-gray-800 hover:bg-gray-700 px-3 py-1 rounded-lg transition shrink-0">
                    {copied === "caption" ? "✅ Copied!" : "📋 Copy"}
                  </button>
                </div>
                <p className="text-white text-base leading-relaxed whitespace-pre-line">{result.caption}</p>
              </div>
              <div className="bg-gray-900 rounded-2xl p-5 border border-blue-800 shadow-lg">
                <div className="flex justify-between items-start">
                  <div className="flex-1 mr-4">
                    <p className="text-blue-400 text-xs font-semibold uppercase tracking-widest mb-1">#️⃣ Hashtags</p>
                    <p className="text-blue-300 font-semibold">{result.hashtags}</p>
                  </div>
                  <button onClick={() => handleCopy(result.hashtags, "hashtags")} className="text-xs bg-gray-800 hover:bg-gray-700 px-3 py-1 rounded-lg transition shrink-0">
                    {copied === "hashtags" ? "✅ Copied!" : "📋 Copy"}
                  </button>
                </div>
              </div>
            </>
          )}

          {/* HASHTAG result */}
          {activeTab === "hashtag" && (
            <>
              {[
                { key: "niche", label: "🎯 Niche", color: "text-green-400", border: "border-green-800", tagColor: "bg-green-900/40 text-green-300" },
                { key: "mid",   label: "📈 Mid-tier", color: "text-yellow-400", border: "border-yellow-800", tagColor: "bg-yellow-900/40 text-yellow-300" },
                { key: "broad", label: "🚀 Broad", color: "text-pink-400", border: "border-pink-800", tagColor: "bg-pink-900/40 text-pink-300" },
              ].map(({ key, label, color, border, tagColor }) => (
                <div key={key} className={`bg-gray-900 rounded-2xl p-5 border ${border} shadow-lg`}>
                  <p className={`${color} text-xs font-semibold uppercase tracking-widest mb-3`}>{label}</p>
                  <div className="flex flex-wrap gap-2">
                    {(result[key] || []).map((tag, i) => (
                      <span
                        key={i}
                        onClick={() => handleCopy(tag, `tag-${i}`)}
                        className={`${tagColor} text-sm px-3 py-1 rounded-full cursor-pointer hover:opacity-80 transition`}
                        title="Click to copy"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
              <div className="bg-gray-900 rounded-2xl p-5 border border-purple-800 shadow-lg">
                <div className="flex justify-between items-start">
                  <div className="flex-1 mr-4">
                    <p className="text-purple-400 text-xs font-semibold uppercase tracking-widest mb-1">⚡ Recommended Mix</p>
                    <p className="text-purple-300 font-semibold text-sm">{result.recommended}</p>
                  </div>
                  <button onClick={() => handleCopy(result.recommended, "hashtags")} className="text-xs bg-gray-800 hover:bg-gray-700 px-3 py-1 rounded-lg transition shrink-0">
                    {copied === "hashtags" ? "✅ Copied!" : "📋 Copy"}
                  </button>
                </div>
              </div>
            </>
          )}

          {/* Action Buttons */}
          <div className="flex gap-3">
            <button
              onClick={handleCopyAll}
              className="flex-1 bg-purple-700 hover:bg-purple-600 text-white font-medium py-3 rounded-xl transition"
            >
              {copied === "all" ? "✅ Copied!" : "📋 Copy All"}
            </button>
            <button
              onClick={handleGenerate}
              className="flex-1 border border-gray-700 hover:border-purple-500 text-gray-400 hover:text-white font-medium py-3 rounded-xl transition"
            >
              🔄 Regenerate
            </button>
          </div>

          <button
            onClick={() => { setResult(null); setInput("") }}
            className="w-full border border-gray-700 hover:border-pink-500 text-gray-400 hover:text-white font-medium py-3 rounded-xl transition"
          >
            ✨ Try Another Idea
          </button>

        </div>
      )}

    </div>
  )
}

export default Home