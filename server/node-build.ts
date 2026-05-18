import path from "path";
import { createServer } from "./index";
import express from "express";

const app = createServer();

const __dirname = import.meta.dirname;
const distPath = path.join(__dirname, "../spa");

app.use(express.static(distPath));

app.get("*", (req, res) => {
  if (req.path.startsWith("/api/") || req.path.startsWith("/health")) {
    return res.status(404).json({ error: "API not found" });
  }

  res.sendFile(path.join(distPath, "index.html"));
});

// ✅ ONLY run locally
if (process.env.NODE_ENV !== "production") {
  const port = process.env.PORT || 3000;
  app.listen(port, () => {
    console.log(`Local server running on ${port}`);
  });
}

export default app;