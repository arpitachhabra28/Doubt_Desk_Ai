import { Routes, Route, Navigate, useNavigate, useLocation } from "react-router-dom";
import { useState, useEffect } from "react";
import "./App.css";
import ReactMarkdown from "react-markdown";

const API =
  import.meta.env.VITE_API_URL || "http://localhost:5000";

function App() {
  const navigate = useNavigate();
  const location = useLocation();

  const isLogin = location.pathname !== "/register";
 
  

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [token, setToken] = useState(localStorage.getItem("token") || "");

  const [subject, setSubject] = useState("Mathematics");
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const [doubtHistory, setDoubtHistory] = useState([]);
  const [historyLoading, setHistoryLoading] = useState(false);

  // LOGIN / REGISTER
  async function handleAuth(e) {
    e.preventDefault();
    setMessage("");

    try {
      const endpoint = isLogin
        ? "/api/auth/login"
        : "/api/auth/register";

      const res = await fetch(API + endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(
          isLogin
            ? { email, password }
            : { name, email, password }
        ),
      });

      const data = await res.json();

      if (!res.ok) {
        setMessage(data.message || data.error || "Authentication failed");
        return;
      }

      if (!isLogin) {
        setMessage("Registration successful! Please login.");
        navigate("/login");
        return;
      }

      const receivedToken = data.accessToken;

      if (receivedToken) {
        localStorage.setItem("token", receivedToken);
        setToken(receivedToken);
        setMessage("");
        navigate("/dashboard");
      } else {
        setMessage("Authentication response did not contain a token.");
      }
    } catch (error) {
      setMessage("Cannot connect to server.");
    }
  }

  // FETCH HISTORY
  async function fetchHistory() {
    if (!token) return;

    setHistoryLoading(true);

    try {
      const res = await fetch(`${API}/api/doubts/history`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await res.json();

      if (res.ok) {
        setDoubtHistory(Array.isArray(data) ? data : []);
      }
    } catch (error) {
      console.error("History fetch error:", error);
    } finally {
      setHistoryLoading(false);
    }
  }

  useEffect(() => {
    if (token) {
      fetchHistory();
    }
  }, [token]);

  // SUBMIT DOUBT
  async function submitDoubt(e) {
    e.preventDefault();

    if (!question.trim()) return;

    setLoading(true);
    setAnswer("");
    setMessage("");

    try {
      const res = await fetch(`${API}/api/doubts`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ subject, question }),
      });

      const data = await res.json();

      if (!res.ok) {
        if (res.status === 429) {
          setMessage("AI usage limit reached. Please try again later.");
        } else {
          setMessage(data.message || data.error || "Something went wrong.");
        }
        return;
      }

      setAnswer(data.aiAnswer || data.answer || "Answer received!");

      await fetchHistory();
      setQuestion("");
    } catch (error) {
      setAnswer("Error: " + error.message);
      console.error("Submit doubt error:", error);
    } finally {
      setLoading(false);
    }
  }

  // REOPEN OLD DOUBT
  function reopenDoubt(doubt) {
    setSubject(doubt.subject);
    setQuestion(doubt.question);
    setAnswer(doubt.answer);
    setMessage("");
    navigate("/dashboard");
  }

  // LOGOUT
  function logout() {
    localStorage.removeItem("token");
    setToken("");
    setAnswer("");
    setMessage("");
    navigate("/login");
  }

  // AUTH PAGE
  if (!token) {
    if (!token && location.pathname !== "/login" && location.pathname !== "/register") {
  return <Navigate to="/login" replace />;
}

if (token && (location.pathname === "/login" || location.pathname === "/register")) {
  return <Navigate to="/dashboard" replace />;
}
    return (
      <div className="auth-container">
        <section className="auth-card">
          <div className="auth-brand">
            <div className="auth-logo">✦</div>
            <h1>DoubtDesk AI</h1>
            <p>Your personal AI study assistant</p>
          </div>

          <h2>{isLogin ? "Welcome back!" : "Create your account"}</h2>

          <p className="auth-subtitle">
            {isLogin
              ? "Login to continue your learning journey."
              : "Create your account and start learning smarter."}
          </p>

          <form onSubmit={handleAuth}>
            {!isLogin && (
              <label>
                Full Name
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Enter your full name"
                  required
                />
              </label>
            )}

            <label>
              Email Address
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email"
                required
              />
            </label>

            <label>
              Password
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                required
              />
            </label>

            {message && <p className="message">{message}</p>}

            <button type="submit" className="auth-button">
              {isLogin ? "Login to your account →" : "Create Account →"}
            </button>
          </form>

          <div className="auth-switch">
            {isLogin
              ? "Don't have an account?"
              : "Already have an account?"}

            <button
              type="button"
              onClick={() => {
                setMessage("");
                navigate(isLogin ? "/register" : "/login");
              }}
            >
              {isLogin ? "Register" : "Login"}
            </button>
          </div>
        </section>
      </div>
    );
  }

  // LOGGED-IN APP
  return (
    <div className="app">
      <header className="navbar">
        <h1>🎓 DoubtDesk AI</h1>

        <div className="nav-links">
          <button onClick={() => navigate("/dashboard")}>
            Dashboard
          </button>

          <button onClick={() => navigate("/history")}>
            History
          </button>
        </div>

        <button onClick={logout}>Logout</button>
      </header>

      <main className="container">
        <Routes>
          <Route
            path="/dashboard"
            element={
              <>
                <section className="welcome">
                  <h2>Ask. Learn. Understand.</h2>
                  <p>Ask your doubts and get AI-powered explanations.</p>
                </section>

                <section className="card">
                  <h2>Ask Your Doubt</h2>

                  <form onSubmit={submitDoubt}>
                    <label>Subject</label>

                    <select
                      value={subject}
                      onChange={(e) => setSubject(e.target.value)}
                    >
                      <option>Mathematics</option>
                      <option>Science</option>
                      <option>Computer</option>
                      <option>English</option>
                      <option>Other</option>
                    </select>

                    <label>Your Question</label>

                    <textarea
                      value={question}
                      onChange={(e) => setQuestion(e.target.value)}
                      placeholder="Type your doubt here..."
                      rows={5}
                      required
                    />

                    <button type="submit" disabled={loading}>
                      {loading
                        ? "Getting Answer..."
                        : "✨ Solve My Doubt"}
                    </button>

                    {message && <p className="message">{message}</p>}
                  </form>
                </section>

                <section className="answer-card">
                  <h2>AI Answer</h2>
                  <div className="answer">
                    {answer ? (
                      <ReactMarkdown>{answer}</ReactMarkdown>
                    ) : (
                      "Your explanation will appear here."
                    )}
                  </div>
                </section>
              </>
            }
          />

          <Route
            path="/history"
            element={
              <section className="card history-card">
                <h2>📚 My Doubt History</h2>
                <p>Your previously solved questions</p>

                {historyLoading ? (
                  <p>Loading history...</p>
                ) : doubtHistory.length === 0 ? (
                  <p>No doubts saved yet. Ask your first question!</p>
                ) : (
                  <div className="history-list">
                    {doubtHistory.map((doubt) => (
                      <div className="history-item" key={doubt._id}>
                        <h3>{doubt.subject}</h3>

                        <p>
                          <strong>Question:</strong> {doubt.question}
                        </p>

                        <details>
                          <summary>View AI Answer</summary>
                          <div className="answer">
                            <ReactMarkdown>
                              {doubt.answer || ""}
                            </ReactMarkdown>
                          </div>
                        </details>

                        <small>
                          <button onClick={() => reopenDoubt(doubt)}>
                            Reopen Doubt
                          </button>

                          {new Date(doubt.createdAt).toLocaleString()}
                        </small>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            }
          />

          <Route path="*" element={<Navigate to="/dashboard" replace />} />
          
        </Routes>
      </main>
    </div>
  );
}

export default App;