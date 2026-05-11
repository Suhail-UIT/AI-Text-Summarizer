import { useState } from "react";
import axios from "axios";
import { Moon, Sun, FileText, PlaySquare, Type } from "lucide-react";

function App() {
  const [text, setText] = useState("");
  const [summary, setSummary] = useState("");
  const [file, setFile] = useState(null);
  const [youtubeURL, setyoutubeURL] = useState("");
  const [mode, setMode] = useState("text");
  const [loading, setLoading] = useState(false);
  const [darkMode, setDarkMode] = useState(false);

  const API = "http://localhost:5001";

  const handleSummarize = async () => {
    setLoading(true);
    setSummary("");

    try {
      let res;

      if (mode === "text") {
        if (!text.trim()) {
          alert("Please Enter Some Text");
          setLoading(false);
          return;
        }

        res = await axios.post(`${API}/summarize/text`, {
          text,
        });
      } else if (mode === "pdf") {
        if (!file) {
          alert("Please Upload PDF");
          setLoading(false);
          return;
        }

        const formData = new FormData();
        formData.append("file", file);

        res = await axios.post(`${API}/summarize/pdf`, formData);
      } else if (mode === "youtube") {
        if (!youtubeURL.trim()) {
          alert("Please Enter YouTube URL");
          setLoading(false);
          return;
        }

        res = await axios.post(`${API}/summarize/youtube`, {
          url: youtubeURL,
        });
      }

      setSummary(res?.data?.summary || "No Summary Found");
    } catch (err) {
      console.error(err);

      const errorMsg = err.response?.data?.error || "Something went wrong";

      alert(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className={`min-h-screen transition-all duration-500 ${
        darkMode
          ? "bg-gray-950 text-white"
          : "bg-gradient-to-br from-blue-100 to-purple-100 text-black"
      }`}
    >
      {/* Navbar */}
      <div className="flex items-center justify-between px-6 py-5 border-b border-gray-300 backdrop-blur-md">
        <h1 className="text-2xl md:text-3xl font-bold flex items-center gap-2">
          🧠 AI Summarizer
        </h1>

        <button
          onClick={() => setDarkMode(!darkMode)}
          className="p-3 rounded-full bg-white/20 backdrop-blur-lg border border-gray-400 hover:scale-105 transition"
        >
          {darkMode ? <Sun size={22} /> : <Moon size={22} />}
        </button>
      </div>

      {/* Main */}
      <div className="flex items-center justify-center px-4 py-10">
        <div
          className={`w-full max-w-4xl rounded-3xl p-6 md:p-10 shadow-2xl backdrop-blur-xl ${
            darkMode
              ? "bg-white/10 border border-white/20"
              : "bg-white/60 border border-gray-200"
          }`}
        >
          <h2 className="text-center text-3xl font-bold mb-8">
            Summarize Anything
          </h2>

          {/* Tabs */}
          <div className="flex justify-center gap-4 mb-8">
            {[
              { id: "text", icon: Type, label: "Text" },
              { id: "pdf", icon: FileText, label: "PDF" },
              { id: "youtube", icon: PlaySquare, label: "YouTube" },
            ].map((item) => (
              <button
                key={item.id}
                onClick={() => {
                  setMode(item.id);
                  setSummary("");
                }}
                className={`flex items-center gap-2 px-6 py-3 rounded-full font-semibold transition-all ${
                  mode === item.id
                    ? "bg-blue-600 text-white shadow-lg scale-105"
                    : "bg-gray-200 text-black hover:bg-gray-300"
                }`}
              >
                <item.icon size={18} />
                <span className="hidden sm:inline">{item.label}</span>
              </button>
            ))}
          </div>

          {/* Inputs */}
          <div className="space-y-6">
            {mode === "text" && (
              <textarea
                placeholder="Paste your text here..."
                rows="10"
                value={text}
                onChange={(e) => setText(e.target.value)}
                className="w-full p-4 rounded-2xl border outline-none resize-none text-black bg-white/80"
              />
            )}

            {mode === "pdf" && (
              <div className="flex flex-col items-center p-8 border-2 border-dashed border-gray-400 rounded-2xl bg-white/30">
                <input
                  type="file"
                  accept="application/pdf"
                  onChange={(e) => setFile(e.target.files[0])}
                  className="w-full max-w-xs text-black"
                />

                {file && (
                  <p className="mt-2 text-sm font-medium">
                    Selected: {file.name}
                  </p>
                )}
              </div>
            )}

            {mode === "youtube" && (
              <input
                type="text"
                placeholder="Paste YouTube Video URL..."
                value={youtubeURL}
                onChange={(e) => setyoutubeURL(e.target.value)}
                className="w-full p-4 rounded-2xl border outline-none text-black bg-white/80"
              />
            )}
          </div>

          {/* Button */}
          <div className="flex justify-center mt-10">
            <button
              onClick={handleSummarize}
              disabled={loading}
              className="px-10 py-4 rounded-full bg-gradient-to-r from-blue-600 to-purple-600 text-white font-bold text-xl shadow-lg hover:scale-105 transition-all duration-300 disabled:opacity-50"
            >
              {loading ? "Summarizing..." : `Summarize ${mode.toUpperCase()}`}
            </button>
          </div>

          {/* Summary */}
          {summary && (
            <div
              className={`mt-10 p-6 rounded-2xl ${
                darkMode
                  ? "bg-white/10 border border-white/20"
                  : "bg-gray-100/80 border border-gray-300"
              }`}
            >
              <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
                📝 Summary
              </h2>

              <p className="leading-8 whitespace-pre-line">{summary}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default App;
