import express from "express";
import session from "express-session";
import fetch from "node-fetch";
import dotenv from "dotenv";

dotenv.config();

const app = express();
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Session setup
app.use(session({
  secret: "mysecretkey",
  resave: false,
  saveUninitialized: true,
  cookie: { secure: false } // change to true if using HTTPS
}));

// Fake credentials (for now, one user)
const USERNAME = "admin";
const PASSWORD = "1234";

// Login route
app.post("/login", (req, res) => {
  const { username, password } = req.body;
  if (username === USERNAME && password === PASSWORD) {
    req.session.authenticated = true;
    return res.json({ success: true });
  }
  res.status(401).json({ success: false, message: "Invalid credentials" });
});

// Middleware: protect routes
function requireAuth(req, res, next) {
  if (req.session.authenticated) return next();
  res.status(403).json({ error: "Not authenticated" });
}

// Chat route
app.post("/chat", requireAuth, async (req, res) => {
  const { message } = req.body;

  const response = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${process.env.OPENAI_API_KEY}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      model: "gpt-4o-mini",
      messages: [{ role: "user", content: message }]
    })
  });

  const data = await response.json();
  res.json(data);
});

// Serve frontend files
app.use(express.static("public"));

app.listen(3000, () => console.log("Server running on http://localhost:3000"));
