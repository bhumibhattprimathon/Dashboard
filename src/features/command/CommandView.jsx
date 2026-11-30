import React, { useState, useCallback, useRef, useEffect } from "react";
import { Send, Loader, Bot, Trash2, Copy, CheckCircle2 } from "lucide-react";
import { isTerminal, isBlocked } from "../../constants/statusColors";

// ── Markdown renderer ─────────────────────────────────────────────────
function MarkdownText({ text }) {
  if (!text) return null;
  const html = text
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
    .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
    .replace(/(?<!\*)\*(?!\*)(.+?)(?<!\*)\*(?!\*)/g, "<em>$1</em>")
    .replace(/^[\*\-]\s+(.*)$/gm, '<li>$1</li>')
    .replace(/^\d+\.\s+(.*)$/gm, '<li>$1</li>')
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/\n/g, "<br/>");
  return <div className="ai-md" dangerouslySetInnerHTML={{ __html: html }} />;
}

// ── Suggestion chips ──────────────────────────────────────────────────
const SUGGESTIONS = [
  "What tasks are blocked and why?",
  "Give me today's standup report",
  "Summarize MOB category status",
  "Who has the most active tasks?",
  "What's the QA update on Adil Qadri?",
  "List all tasks not received in QA",
];

// ═══════════════════════════════════════════════════════════════════════
export default function CommandView({ tasks = [], users = [], settings = {}, currentUser = {}, geminiKey }) {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [copiedId, setCopiedId] = useState(null);
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const buildPrompt = useCallback((userMessage) => {
    const q = userMessage.toLowerCase();
    const statusCounts = {};
    tasks.forEach((t) => { statusCounts[t.Status] = (statusCounts[t.Status] || 0) + 1; });
    const summary = `${tasks.length} tasks: ${Object.entries(statusCounts).map(([s, c]) => `${c} ${s}`).join(", ")}`;

    const relevant = tasks.filter((t) => {
      const hay = [t.Task, t.Category, t["QA Assignee"], t.Status, t.Jira, t.Notes, t.Week].join(" ").toLowerCase();
      return q.split(/\s+/).some((word) => word.length > 2 && hay.includes(word));
    }).slice(0, 25);

    const relevantData = relevant.map((t) =>
      `- ${t.Task} | ${t.Category} | ${t.Status} | QA: ${t["QA Assignee"] || "—"} | Jira: ${t.Jira || "—"}${t.Notes ? " | Notes: " + t.Notes.slice(0, 150) : ""}`
    ).join("\n");

    return `You are "QA Copilot", an AI assistant for a QA dashboard. Be helpful, concise, use markdown formatting (bold, bullets, numbered lists). Structure your responses clearly with headers and sections.

Team overview: ${summary}

Relevant tasks:\n${relevantData || "(No specific match — use the summary to answer)"}\n\nUser: ${userMessage}`;
  }, [tasks]);

  const sendMessage = useCallback(async (text) => {
    const userMessage = (text || input).trim();
    if (!userMessage || loading) return;

    setInput("");
    setMessages((prev) => [...prev, { id: Date.now(), role: "user", text: userMessage }]);
    setLoading(true);

    try {
      const prompt = buildPrompt(userMessage);
      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=${geminiKey}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] }),
        },
      );
      const data = await response.json();
      const reply = data.candidates?.[0]?.content?.parts?.[0]?.text || "Sorry, I couldn't generate a response. Try rephrasing your question.";
      setMessages((prev) => [...prev, { id: Date.now(), role: "ai", text: reply }]);
    } catch (err) {
      setMessages((prev) => [...prev, { id: Date.now(), role: "ai", text: `Something went wrong: ${err.message}` }]);
    } finally {
      setLoading(false);
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [input, loading, geminiKey, buildPrompt]);

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); sendMessage(); }
  };

  const copyMessage = async (id, text) => {
    await navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const clearChat = () => { setMessages([]); };

  // ── No API key state ────────────────────────────────────────────────
  if (!geminiKey) {
    return (
      <div className="flex items-center justify-center" style={{ minHeight: "60vh" }}>
        <div className="text-center" style={{ maxWidth: 400 }}>
          <div className="mx-auto mb-4 w-16 h-16 rounded-2xl flex items-center justify-center" style={{ background: "linear-gradient(135deg, #6366F1, #8B5CF6)" }}>
            <Bot size={28} color="white" />
          </div>
          <h2 className="text-lg font-semibold mb-2" style={{ color: "var(--ink)" }}>QA Copilot needs setup</h2>
          <p className="text-sm mb-4" style={{ color: "var(--muted)" }}>
            Add your Gemini API key in <strong>Settings → Integrations</strong> to enable the AI assistant.
          </p>
          <a href="https://aistudio.google.com" target="_blank" rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-sm font-medium hover:underline" style={{ color: "var(--accent)" }}>
            Get a free key at aistudio.google.com →
          </a>
        </div>
      </div>
    );
  }

  // ── Chat UI ─────────────────────────────────────────────────────────
  return (
    <div className="flex flex-col" style={{ height: "calc(100vh - 130px)", maxWidth: 820, margin: "0 auto" }}>

      {/* Chat header */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: "linear-gradient(135deg, #6366F1, #8B5CF6)" }}>
            <Bot size={16} color="white" />
          </div>
          <div>
            <div className="text-sm font-semibold" style={{ color: "var(--ink)" }}>QA Copilot</div>
            <div className="text-[10px]" style={{ color: "var(--muted)" }}>Powered by Gemini · {tasks.length} tasks loaded</div>
          </div>
        </div>
        {messages.length > 0 && (
          <button onClick={clearChat} className="flex items-center gap-1.5 text-xs font-medium px-2.5 py-1.5 rounded-lg hover:bg-gray-100 transition" style={{ color: "var(--muted)" }}>
            <Trash2 size={12} /> Clear
          </button>
        )}
      </div>

      {/* Messages area */}
      <div className="flex-1 overflow-y-auto rounded-xl" style={{ background: "var(--surface)", border: "1px solid var(--line)" }}>
        <div className="p-4 space-y-4" style={{ minHeight: "100%" }}>

          {/* Empty state with suggestions */}
          {messages.length === 0 && !loading && (
            <div className="flex flex-col items-center justify-center py-12">
              <div className="w-14 h-14 rounded-2xl flex items-center justify-center mb-4" style={{ background: "linear-gradient(135deg, #6366F120, #8B5CF620)" }}>
                <Bot size={24} style={{ color: "#7C3AED" }} />
              </div>
              <p className="text-sm font-medium mb-1" style={{ color: "var(--ink)" }}>How can I help you today?</p>
              <p className="text-xs mb-5" style={{ color: "var(--muted)" }}>Ask about tasks, blockers, standup reports, or team workload</p>
              <div className="flex flex-wrap justify-center gap-2" style={{ maxWidth: 500 }}>
                {SUGGESTIONS.map((s) => (
                  <button key={s} onClick={() => sendMessage(s)}
                    className="px-3 py-1.5 rounded-full text-xs font-medium transition-all hover:shadow-sm"
                    style={{ background: "var(--surface-2)", color: "var(--ink-2)", border: "1px solid var(--line)" }}>
                    {s}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Messages */}
          {messages.map((msg) => {
            const isUser = msg.role === "user";
            return (
              <div key={msg.id} className={`flex ${isUser ? "justify-end" : "justify-start"}`}>
                <div className={`relative group ${isUser ? "" : "max-w-full"}`} style={{ maxWidth: isUser ? "70%" : "85%" }}>
                  {/* Avatar + bubble */}
                  <div className={`flex items-start gap-2.5 ${isUser ? "flex-row-reverse" : ""}`}>
                    {!isUser && (
                      <div className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0 mt-0.5" style={{ background: "linear-gradient(135deg, #6366F1, #8B5CF6)" }}>
                        <Bot size={13} color="white" />
                      </div>
                    )}
                    <div
                      className="rounded-2xl px-4 py-2.5"
                      style={{
                        background: isUser ? "#2563EB" : "white",
                        color: isUser ? "white" : "var(--ink)",
                        border: isUser ? "none" : "1px solid var(--line)",
                        borderTopRightRadius: isUser ? 4 : 16,
                        borderTopLeftRadius: isUser ? 16 : 4,
                        fontSize: "0.8125rem",
                        lineHeight: 1.6,
                        wordBreak: "break-word",
                      }}
                    >
                      {isUser ? (
                        <span style={{ whiteSpace: "pre-wrap" }}>{msg.text}</span>
                      ) : (
                        <MarkdownText text={msg.text} />
                      )}
                    </div>
                  </div>
                  {/* Copy button on AI messages */}
                  {!isUser && (
                    <button
                      onClick={() => copyMessage(msg.id, msg.text)}
                      className="absolute -bottom-5 left-10 opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-1 text-[10px] font-medium px-1.5 py-0.5 rounded"
                      style={{ color: copiedId === msg.id ? "#10B981" : "var(--muted)", background: "var(--surface-2)" }}
                    >
                      {copiedId === msg.id ? <><CheckCircle2 size={10} /> Copied</> : <><Copy size={10} /> Copy</>}
                    </button>
                  )}
                </div>
              </div>
            );
          })}

          {/* Loading indicator */}
          {loading && (
            <div className="flex justify-start">
              <div className="flex items-start gap-2.5">
                <div className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0" style={{ background: "linear-gradient(135deg, #6366F1, #8B5CF6)" }}>
                  <Bot size={13} color="white" />
                </div>
                <div className="rounded-2xl px-4 py-3" style={{ background: "white", border: "1px solid var(--line)", borderTopLeftRadius: 4 }}>
                  <div className="flex items-center gap-2">
                    <div className="flex gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-gray-400 animate-bounce" style={{ animationDelay: "0ms" }} />
                      <span className="w-1.5 h-1.5 rounded-full bg-gray-400 animate-bounce" style={{ animationDelay: "150ms" }} />
                      <span className="w-1.5 h-1.5 rounded-full bg-gray-400 animate-bounce" style={{ animationDelay: "300ms" }} />
                    </div>
                    <span className="text-xs" style={{ color: "var(--muted)" }}>Thinking...</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>
      </div>

      {/* Input area */}
      <div className="flex items-end gap-2 mt-3">
        <div className="flex-1 relative">
          <textarea
            ref={inputRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ask about tasks, blockers, standup reports..."
            rows={1}
            className="w-full rounded-xl text-sm outline-none resize-none"
            style={{
              padding: "12px 16px",
              border: "1px solid var(--line)",
              background: "var(--surface)",
              color: "var(--ink)",
              minHeight: 44,
              maxHeight: 120,
              fontFamily: "inherit",
              transition: "border-color 0.15s",
            }}
            onFocus={(e) => { e.target.style.borderColor = "var(--accent)"; }}
            onBlur={(e) => { e.target.style.borderColor = "var(--line)"; }}
          />
        </div>
        <button
          onClick={() => sendMessage()}
          disabled={!input.trim() || loading}
          className="shrink-0 flex items-center justify-center rounded-xl transition-all"
          style={{
            width: 44, height: 44,
            background: !input.trim() || loading ? "var(--line)" : "linear-gradient(135deg, #6366F1, #8B5CF6)",
            color: !input.trim() || loading ? "var(--muted)" : "white",
            border: "none",
            cursor: !input.trim() || loading ? "not-allowed" : "pointer",
          }}
        >
          <Send size={18} />
        </button>
      </div>

      {/* Markdown styles */}
      <style>{`
        .ai-md { font-size: 0.8125rem; line-height: 1.65; color: var(--ink); }
        .ai-md strong { font-weight: 700; }
        .ai-md em { font-style: italic; }
        .ai-md li { margin-left: 16px; list-style: disc; margin-bottom: 3px; }
        .ai-md code { background: #F3F4F6; padding: 1px 5px; border-radius: 4px; font-size: 0.78em; font-family: 'SF Mono', monospace; }
        @keyframes bounce { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-4px); } }
        .animate-bounce { animation: bounce 0.6s ease-in-out infinite; }
      `}</style>
    </div>
  );
}
