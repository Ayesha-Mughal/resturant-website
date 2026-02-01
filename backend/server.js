require("dotenv").config({ override: true });

const express = require("express");
const cors = require("cors");
const morgan = require("morgan");
const cookieParser = require("cookie-parser");

const connectDB = require("./src/config/db");

const app = express();
app.use(morgan("dev"));
app.use(express.json());
app.use(cookieParser());

// For local dev (React runs on 5173 usually)
app.use(cors({
  origin: [
    "http://localhost:5173",
    "http://localhost:3000",
    "http://localhost:8080",
    "http://127.0.0.1:8080",
    "http://[::1]:8080",
  ],
  credentials: true,
}));

app.get("/api/health", (req, res) => res.json({ ok: true }));

// routes (we will add next)
app.use("/api/public", require("./src/routes/public.routes"));
app.use("/api/admin", require("./src/routes/admin.routes"));

const PORT = process.env.PORT || 5000;

connectDB().then(() => {
  app.listen(PORT, () => console.log("Backend running on", PORT));
});
