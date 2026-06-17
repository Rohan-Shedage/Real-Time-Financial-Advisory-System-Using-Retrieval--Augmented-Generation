import { useState, useEffect } from "react";
import DocumentQA from "./DocumentQA";

const API = "http://localhost:8000";

const shellStyles = {
  minHeight: "100vh",
  background:
    "radial-gradient(circle at top left, rgba(16,185,129,0.12), transparent 28%), radial-gradient(circle at top right, rgba(59,130,246,0.12), transparent 24%), #020817",
  color: "#e2e8f0",
  fontFamily: "'IBM Plex Mono','Courier New',monospace",
  padding: "28px",
};

function BankStatementUpload() {
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [hasDocuments, setHasDocuments] = useState(false);
  const [activeTab, setActiveTab] = useState("upload"); // "upload" | "qa"

  // Check if bank statements have been uploaded
  useEffect(() => {
    const checkDocuments = async () => {
      try {
        const response = await fetch(`${API}/has-uploaded-documents`);
        const data = await response.json();
        if (data.has_uploaded) {
          setHasDocuments(true);
        }
      } catch {
        // Backend might be offline
      }
    };
    checkDocuments();
  }, []);

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile && selectedFile.type === "application/pdf") {
      setFile(selectedFile);
      setError("");
      setSuccess("");
    } else {
      setError("Please select a valid PDF file.");
      setFile(null);
    }
  };

  const handleUpload = async () => {
    if (!file) {
      setError("Please select a file to upload.");
      return;
    }

    setUploading(true);
    setError("");
    setSuccess("");

    try {
      const formData = new FormData();
      formData.append("file", file);

      const response = await fetch(`${API}/upload-pdf`, {
        method: "POST",
        body: formData,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Upload failed");
      }

      setSuccess(
        `Bank statement uploaded successfully! Added ${data.chunks_added} chunks to the knowledge base.`
      );
      setFile(null);
      setHasDocuments(true);
      // Auto-switch to Q&A tab after upload
      setTimeout(() => setActiveTab("qa"), 1200);
    } catch (err) {
      setError(err.message || "Failed to upload bank statement. Please try again.");
    } finally {
      setUploading(false);
    }
  };

  return (
    <div style={shellStyles}>
      <div
        style={{
          maxWidth: "900px",
          margin: "0 auto",
        }}
      >
        {/* Page Header */}
        <div style={{ marginBottom: "24px" }}>
          <div
            style={{
              color: "#10b981",
              fontSize: "11px",
              letterSpacing: "0.16em",
              textTransform: "uppercase",
              marginBottom: "10px",
            }}
          >
            Bank Statement Analysis
          </div>
          <h1
            style={{
              margin: "0 0 8px",
              fontSize: "clamp(26px, 3.5vw, 36px)",
              lineHeight: 1.1,
              color: "#f1f5f9",
            }}
          >
            Upload & Analyze
          </h1>
          <p
            style={{
              margin: 0,
              color: "#94a3b8",
              fontSize: "13px",
              lineHeight: 1.6,
            }}
          >
            Upload your PDF bank statement, then ask AI-powered questions about
            your finances.
          </p>
        </div>

        {/* Tab Switcher */}
        <div
          style={{
            display: "flex",
            gap: "4px",
            marginBottom: "20px",
            background: "rgba(15,23,42,0.72)",
            borderRadius: "16px",
            padding: "4px",
            border: "1px solid rgba(148,163,184,0.08)",
          }}
        >
          <button
            onClick={() => setActiveTab("upload")}
            style={{
              flex: 1,
              padding: "12px 16px",
              borderRadius: "12px",
              border: "none",
              background:
                activeTab === "upload"
                  ? "linear-gradient(135deg, rgba(16,185,129,0.2), rgba(14,165,233,0.15))"
                  : "transparent",
              color: activeTab === "upload" ? "#d1fae5" : "#64748b",
              fontFamily: "'IBM Plex Mono', monospace",
              fontSize: "11px",
              fontWeight: "700",
              letterSpacing: "0.1em",
              textTransform: "uppercase",
              cursor: "pointer",
              transition: "all 0.2s",
              boxShadow:
                activeTab === "upload"
                  ? "0 0 20px rgba(16,185,129,0.1)"
                  : "none",
            }}
          >
            📄 Upload PDF
          </button>
          <button
            onClick={() => setActiveTab("qa")}
            style={{
              flex: 1,
              padding: "12px 16px",
              borderRadius: "12px",
              border: "none",
              background:
                activeTab === "qa"
                  ? "linear-gradient(135deg, rgba(16,185,129,0.2), rgba(14,165,233,0.15))"
                  : "transparent",
              color: activeTab === "qa" ? "#d1fae5" : "#64748b",
              fontFamily: "'IBM Plex Mono', monospace",
              fontSize: "11px",
              fontWeight: "700",
              letterSpacing: "0.1em",
              textTransform: "uppercase",
              cursor: "pointer",
              transition: "all 0.2s",
              position: "relative",
              boxShadow:
                activeTab === "qa"
                  ? "0 0 20px rgba(16,185,129,0.1)"
                  : "none",
            }}
          >
            💬 Ask Questions
            {hasDocuments && activeTab !== "qa" && (
              <span
                style={{
                  position: "absolute",
                  top: "8px",
                  right: "12px",
                  width: "6px",
                  height: "6px",
                  borderRadius: "50%",
                  background: "#10b981",
                  boxShadow: "0 0 8px rgba(16,185,129,0.6)",
                  animation: "pulse 2s ease-in-out infinite",
                }}
              />
            )}
          </button>
        </div>

        {/* Tab Content */}
        {activeTab === "upload" ? (
          <div
            style={{
              borderRadius: "24px",
              border: "1px solid rgba(148,163,184,0.12)",
              background:
                "linear-gradient(180deg, rgba(15,23,42,0.9), rgba(5,10,21,0.95))",
              boxShadow: "0 24px 60px rgba(2,6,23,0.42)",
              padding: "36px",
            }}
          >
            {/* Upload Zone */}
            <div
              style={{
                padding: "32px",
                borderRadius: "20px",
                border: file
                  ? "2px solid rgba(16,185,129,0.4)"
                  : "2px dashed rgba(148,163,184,0.24)",
                background: file
                  ? "rgba(16,185,129,0.06)"
                  : "rgba(2,6,23,0.42)",
                textAlign: "center",
                marginBottom: "24px",
                transition: "all 0.3s",
              }}
            >
              <input
                type="file"
                accept=".pdf"
                onChange={handleFileChange}
                disabled={uploading}
                style={{ display: "none" }}
                id="pdf-upload"
              />
              <label
                htmlFor="pdf-upload"
                style={{
                  display: "block",
                  padding: "24px",
                  cursor: uploading ? "not-allowed" : "pointer",
                  transition: "all 0.2s",
                }}
              >
                <div
                  style={{
                    fontSize: "48px",
                    marginBottom: "16px",
                    filter: file ? "none" : "grayscale(0.5)",
                    transition: "all 0.3s",
                  }}
                >
                  {file ? "✅" : "📄"}
                </div>
                <div
                  style={{
                    fontSize: "14px",
                    color: file ? "#6ee7b7" : "#cbd5e1",
                    marginBottom: "8px",
                    fontWeight: file ? "600" : "400",
                  }}
                >
                  {file ? file.name : "Click to select PDF file"}
                </div>
                <div style={{ fontSize: "12px", color: "#64748b" }}>
                  {file
                    ? `${(file.size / 1024).toFixed(1)} KB · Ready to upload`
                    : "Only PDF files are supported"}
                </div>
              </label>
            </div>

            {/* Error Message */}
            {error && (
              <div
                style={{
                  padding: "16px 20px",
                  borderRadius: "14px",
                  border: "1px solid rgba(248,113,113,0.24)",
                  background: "rgba(127,29,29,0.18)",
                  color: "#fca5a5",
                  fontSize: "13px",
                  lineHeight: 1.6,
                  marginBottom: "20px",
                  display: "flex",
                  alignItems: "center",
                  gap: "10px",
                }}
              >
                <span style={{ fontSize: "16px" }}>⚠️</span>
                {error}
              </div>
            )}

            {/* Success Message */}
            {success && (
              <div
                style={{
                  padding: "16px 20px",
                  borderRadius: "14px",
                  border: "1px solid rgba(16,185,129,0.24)",
                  background: "rgba(6,78,59,0.18)",
                  color: "#6ee7b7",
                  fontSize: "13px",
                  lineHeight: 1.6,
                  marginBottom: "20px",
                  display: "flex",
                  alignItems: "center",
                  gap: "10px",
                }}
              >
                <span style={{ fontSize: "16px" }}>✅</span>
                <div>
                  <div>{success}</div>
                  <div
                    style={{
                      marginTop: "8px",
                      fontSize: "11px",
                      color: "#34d399",
                    }}
                  >
                    Switching to Q&A tab — you can now ask questions about your
                    statement!
                  </div>
                </div>
              </div>
            )}

            {/* Upload Button */}
            <button
              onClick={handleUpload}
              disabled={!file || uploading}
              style={{
                width: "100%",
                padding: "16px 20px",
                borderRadius: "14px",
                border: "1px solid rgba(16,185,129,0.35)",
                background:
                  !file || uploading
                    ? "rgba(15,23,42,0.72)"
                    : "linear-gradient(135deg, #10b981, #1d4ed8)",
                color: !file || uploading ? "#475569" : "#fff",
                fontFamily: "inherit",
                fontSize: "13px",
                letterSpacing: "0.12em",
                textTransform: "uppercase",
                fontWeight: 700,
                cursor: !file || uploading ? "not-allowed" : "pointer",
                transition: "all 0.25s",
                boxShadow:
                  file && !uploading
                    ? "0 8px 32px rgba(16,185,129,0.2)"
                    : "none",
              }}
            >
              {uploading ? (
                <span style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "8px" }}>
                  <span
                    style={{
                      display: "inline-block",
                      width: "14px",
                      height: "14px",
                      border: "2px solid rgba(255,255,255,0.3)",
                      borderTopColor: "#fff",
                      borderRadius: "50%",
                      animation: "spin 0.8s linear infinite",
                    }}
                  />
                  Processing...
                </span>
              ) : (
                "Upload & Analyze"
              )}
            </button>

            {/* How it works */}
            <div
              style={{
                marginTop: "24px",
                padding: "20px",
                borderRadius: "14px",
                background: "rgba(2,6,23,0.42)",
                border: "1px solid rgba(148,163,184,0.08)",
              }}
            >
              <div
                style={{
                  fontSize: "12px",
                  color: "#94a3b8",
                  marginBottom: "12px",
                  textTransform: "uppercase",
                  letterSpacing: "0.08em",
                }}
              >
                How it works
              </div>
              <ul
                style={{
                  margin: 0,
                  paddingLeft: "20px",
                  color: "#cbd5e1",
                  fontSize: "13px",
                  lineHeight: 1.8,
                }}
              >
                <li>Upload your PDF bank statement</li>
                <li>AI extracts and analyzes your financial data</li>
                <li>Information is added to the knowledge base</li>
                <li>
                  Switch to the{" "}
                  <span
                    style={{ color: "#10b981", cursor: "pointer" }}
                    onClick={() => hasDocuments && setActiveTab("qa")}
                  >
                    Ask Questions
                  </span>{" "}
                  tab to chat
                </li>
                <li>Get instant answers about your finances</li>
              </ul>
            </div>
          </div>
        ) : (
          /* Q&A Tab */
          <div>
            {hasDocuments ? (
              <DocumentQA />
            ) : (
              <div
                style={{
                  borderRadius: "24px",
                  border: "1px solid rgba(148,163,184,0.12)",
                  background:
                    "linear-gradient(180deg, rgba(15,23,42,0.9), rgba(5,10,21,0.95))",
                  boxShadow: "0 24px 60px rgba(2,6,23,0.42)",
                  padding: "60px 40px",
                  textAlign: "center",
                }}
              >
                <div
                  style={{
                    fontSize: "48px",
                    marginBottom: "20px",
                    filter: "grayscale(0.4)",
                  }}
                >
                  📋
                </div>
                <h2
                  style={{
                    fontSize: "18px",
                    color: "#f1f5f9",
                    margin: "0 0 12px",
                    fontWeight: "700",
                  }}
                >
                  No Statement Uploaded Yet
                </h2>
                <p
                  style={{
                    color: "#64748b",
                    fontSize: "13px",
                    lineHeight: 1.7,
                    marginBottom: "24px",
                    maxWidth: "400px",
                    margin: "0 auto 24px",
                  }}
                >
                  Upload a PDF bank statement first, then come back here to ask
                  questions like "What is my current balance?" or "Show my
                  largest expenses."
                </p>
                <button
                  onClick={() => setActiveTab("upload")}
                  style={{
                    background: "linear-gradient(135deg, #10b981, #0ea5e9)",
                    border: "none",
                    color: "#fff",
                    borderRadius: "12px",
                    padding: "12px 28px",
                    fontSize: "12px",
                    fontWeight: "700",
                    fontFamily: "'IBM Plex Mono', monospace",
                    letterSpacing: "0.08em",
                    textTransform: "uppercase",
                    cursor: "pointer",
                    transition: "all 0.2s",
                  }}
                >
                  ← Go to Upload
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      <style>{`
        @keyframes pulse {
          0%, 100% { opacity: 1; transform: scale(1); }
          50% { opacity: 0.5; transform: scale(1.3); }
        }
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}

export default BankStatementUpload;
