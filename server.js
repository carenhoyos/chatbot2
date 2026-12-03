import express from "express";
import path from "node:path";
import chatHandler from "./api/chat.js";

const app = express();
const PORT = 3000;
const HOST = "0.0.0.0";

app.use(express.json());

app.all("/api/chat", (req, res, next) => {
  Promise.resolve(chatHandler(req, res)).catch(next);
});

app.get(["/", "/index.html"], (_req, res) => {
  res.sendFile(path.join(process.cwd(), "index.html"));
});

app.listen(PORT, HOST, () => {
  console.log(`Server listening on http://${HOST}:${PORT}`);
});
