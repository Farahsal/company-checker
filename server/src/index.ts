import express from "express";
import cors from "cors";

const app = express();

app.use(cors());          // allow the React app to call this server
app.use(express.json());  // understand JSON sent to the server

// Test route: visit /api/health to check the server is alive
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", message: "Checker server is running" });
});

const PORT = 3001;
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});