import { useState, useRef, useEffect } from "react";

const API = "http://localhost:8000";

const SUGGESTED_QUESTIONS = [
  "What is my current balance?",
  "What are my recent transactions?",
  "How much did I spend last month?",
  "What is my total income?",
  "Show my largest expenses",
  "What are my recurring payments?",
];

function DocumentQA() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const chatEndRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  const sendQuestion = async (question) => {
    const q = (question || input).trim();
    if (!q || loading) return;

    setInput("");
    setMessages((prev) => [...prev, { role: "user", content: q }]);
    setLoading(true);

    try {
      const response = await fetch(`${API}/ask-pdf`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: q }),
      });

      if (!response.ok) {
        throw new Error(`Request failed with status ${response.status}`);
      }

      const data = await response.json();
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: data.answer,
          mode: data.mode,
          hasData: data.has_data,
        },
      ]);
    } catch (error) {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content:
            "Unable to reach the backend. Please make sure the server is running.",
          mode: "error",
        },
      ]);
    } finally {
      setLoading(false);
      inputRef.current?.focus();
    }
  };

  return (
    <div
      style={{
        borderRadius: "24px",
        border: "1px solid rgba(148,163,184,0.12)",
        background:
          "linear-gradient(180deg, rgba(15,23,42,0.95), rgba(5,10,21,0.98))",
        boxShadow: "0 24px 60px rgba(2,6,23,0.42)",
        display: "flex",
        flexDirection: "column",
        height: "520px",
        overflow: "hidden",
      }}
    >
      {/* Header */}
      <div
        style={{
          padding: "20px 24px 16px",
          borderBottom: "1px solid rgba(148,163,184,0.08)",
          background: "rgba(13,17,23,0.6)",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "10px",
            marginBottom: "6px",
          }}
        >
          <div
            style={{
              width: "32px",
              height: "32px",
              borderRadius: "10px",
              background: "linear-gradient(135deg, #10b981, #0ea5e9)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: "14px",
            }}
          >
            💬
          </div>
          <div>
            <div
              style={{
                fontSize: "14px",
                fontWeight: "700",
                color: "#f1f5f9",
                letterSpacing: "0.04em",
              }}
            >
              Ask About Your Statement
            </div>
            <div
              style={{
                fontSize: "10px",
                color: "#64748b",
                letterSpacing: "0.06em",
              }}
            >
              AI-powered bank statement analysis
            </div>
          </div>
        </div>
      </div>

      {/* Chat Area */}
      <div
        style={{
          flex: 1,
          overflowY: "auto",
          padding: "16px 20px",
          display: "flex",
          flexDirection: "column",
          gap: "12px",
        }}
      >
        {messages.length === 0 && (
          <div
            style={{
              textAlign: "center",
              padding: "30px 20px",
              color: "#64748b",
            }}
          >
            <div
              style={{
                fontSize: "36px",
                marginBottom: "14px",
                filter: "grayscale(0.3)",
              }}
            >
              🏦
            </div>
            <div
              style={{
                fontSize: "13px",
                color: "#94a3b8",
                marginBottom: "6px",
                fontWeight: "600",
              }}
            >
              Your statement is ready for Q&A
            </div>
            <div style={{ fontSize: "11px", lineHeight: "1.6" }}>
              Ask anything — balance, transactions, spending patterns, income
              details, and more.
            </div>

            {/* Suggested Questions */}
            <div
              style={{
                marginTop: "20px",
                display: "flex",
                flexWrap: "wrap",
                gap: "8px",
                justifyContent: "center",
              }}
            >
              {SUGGESTED_QUESTIONS.map((q, i) => (
                <button
                  key={i}
                  onClick={() => sendQuestion(q)}
                  style={{
                    background: "rgba(16,185,129,0.08)",
                    border: "1px solid rgba(16,185,129,0.2)",
                    borderRadius: "20px",
                    color: "#6ee7b7",
                    padding: "7px 14px",
                    fontSize: "10px",
                    fontFamily: "'IBM Plex Mono', monospace",
                    cursor: "pointer",
                    transition: "all 0.2s",
                    letterSpacing: "0.02em",
                  }}
                  onMouseOver={(e) => {
                    e.currentTarget.style.background =
                      "rgba(16,185,129,0.18)";
                    e.currentTarget.style.borderColor =
                      "rgba(16,185,129,0.45)";
                    e.currentTarget.style.transform = "translateY(-1px)";
                  }}
                  onMouseOut={(e) => {
                    e.currentTarget.style.background =
                      "rgba(16,185,129,0.08)";
                    e.currentTarget.style.borderColor =
                      "rgba(16,185,129,0.2)";
                    e.currentTarget.style.transform = "translateY(0)";
                  }}
                >
                  {q}
                </button>
              ))}
            </div>
          </div>
        )}

        {messages.map((msg, index) => {
          const isUser = msg.role === "user";
          return (
            <div
              key={index}
              style={{
                display: "flex",
                justifyContent: isUser ? "flex-end" : "flex-start",
                gap: "8px",
                animation: "fadeSlideIn 0.3s ease-out",
              }}
            >
              {!isUser && (
                <div
                  style={{
                    width: "28px",
                    height: "28px",
                    borderRadius: "8px",
                    background: "linear-gradient(135deg, #10b981, #0ea5e9)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: "12px",
                    flexShrink: 0,
                    marginTop: "2px",
                  }}
                >
                  🤖
                </div>
              )}
              <div
                style={{
                  maxWidth: "80%",
                  background: isUser
                    ? "linear-gradient(135deg, #0f766e, #1d4ed8)"
                    : "rgba(30,41,59,0.9)",
                  border: isUser
                    ? "none"
                    : "1px solid rgba(148,163,184,0.08)",
                  color: "#e2e8f0",
                  padding: "10px 14px",
                  borderRadius: isUser
                    ? "14px 14px 4px 14px"
                    : "14px 14px 14px 4px",
                  fontSize: "12px",
                  lineHeight: "1.65",
                  whiteSpace: "pre-wrap",
                  wordBreak: "break-word",
                }}
              >
                {msg.content}
                {msg.mode === "demo" && (
                  <div
                    style={{
                      marginTop: "8px",
                      paddingTop: "6px",
                      borderTop: "1px solid rgba(148,163,184,0.1)",
                      fontSize: "9px",
                      color: "#f59e0b",
                      display: "flex",
                      alignItems: "center",
                      gap: "4px",
                    }}
                  >
                    <span>⚡</span> Demo Mode
                  </div>
                )}
              </div>
              {isUser && (
                <div
                  style={{
                    width: "28px",
                    height: "28px",
                    borderRadius: "8px",
                    background:
                      "linear-gradient(135deg, #6366f1, #8b5cf6)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: "11px",
                    color: "#fff",
                    fontWeight: "700",
                    flexShrink: 0,
                    marginTop: "2px",
                  }}
                >
                  U
                </div>
              )}
            </div>
          );
        })}

        {loading && (
          <div
            style={{
              display: "flex",
              gap: "8px",
              alignItems: "flex-start",
            }}
          >
            <div
              style={{
                width: "28px",
                height: "28px",
                borderRadius: "8px",
                background: "linear-gradient(135deg, #10b981, #0ea5e9)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: "12px",
                flexShrink: 0,
              }}
            >
              🤖
            </div>
            <div
              style={{
                background: "rgba(30,41,59,0.9)",
                border: "1px solid rgba(148,163,184,0.08)",
                borderRadius: "14px 14px 14px 4px",
                padding: "12px 16px",
                display: "flex",
                gap: "5px",
                alignItems: "center",
              }}
            >
              {[0, 1, 2].map((i) => (
                <div
                  key={i}
                  style={{
                    width: "5px",
                    height: "5px",
                    borderRadius: "50%",
                    background: "#10b981",
                    animation: `docQaBounce 1.2s ease-in-out ${i * 0.2}s infinite`,
                  }}
                />
              ))}
              <span
                style={{
                  fontSize: "10px",
                  color: "#64748b",
                  marginLeft: "6px",
                }}
              >
                Analyzing statement...
              </span>
            </div>
          </div>
        )}

        <div ref={chatEndRef} />
      </div>

      {/* Input Area */}
      <div
        style={{
          padding: "14px 20px",
          borderTop: "1px solid rgba(148,163,184,0.08)",
          background: "rgba(13,17,23,0.6)",
        }}
      >
        <div style={{ display: "flex", gap: "10px" }}>
          <input
            ref={inputRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && sendQuestion()}
            placeholder="Ask about your bank statement..."
            style={{
              flex: 1,
              background: "rgba(30,41,59,0.8)",
              border: "1px solid rgba(148,163,184,0.12)",
              borderRadius: "12px",
              color: "#e2e8f0",
              padding: "11px 16px",
              fontSize: "12px",
              fontFamily: "'IBM Plex Mono', monospace",
              outline: "none",
              transition: "border-color 0.2s",
            }}
            onFocus={(e) => {
              e.currentTarget.style.borderColor = "rgba(16,185,129,0.4)";
            }}
            onBlur={(e) => {
              e.currentTarget.style.borderColor = "rgba(148,163,184,0.12)";
            }}
          />
          <button
            onClick={() => sendQuestion()}
            disabled={loading || !input.trim()}
            style={{
              background:
                loading || !input.trim()
                  ? "rgba(15,23,42,0.72)"
                  : "linear-gradient(135deg, #10b981, #0ea5e9)",
              border: "1px solid rgba(148,163,184,0.12)",
              color: loading || !input.trim() ? "#475569" : "#fff",
              borderRadius: "12px",
              padding: "11px 20px",
              cursor: loading || !input.trim() ? "not-allowed" : "pointer",
              fontSize: "11px",
              fontWeight: "700",
              fontFamily: "'IBM Plex Mono', monospace",
              letterSpacing: "0.08em",
              transition: "all 0.2s",
              textTransform: "uppercase",
            }}
          >
            {loading ? "..." : "Ask"}
          </button>
        </div>
      </div>

      <style>{`
        @keyframes docQaBounce {
          0%, 80%, 100% { transform: scale(0.7); opacity: 0.4 }
          40% { transform: scale(1); opacity: 1 }
        }
        @keyframes fadeSlideIn {
          from { opacity: 0; transform: translateY(8px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </div>
  );
}

export default DocumentQA;
