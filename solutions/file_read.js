const http = require("http");
const fs = require("fs");

const server = http.createServer((req, res) => {
  if (req.method === "GET" && req.url === "/data") {
    let content;
    try {
      content = fs.readFileSync("data.json", "utf8");
    } catch (e) {
      res.writeHead(500, { "Content-Type": "application/json" });
      return res.end(JSON.stringify({ error: "Cannot read file" }));
    }
    try {
      const parsed = JSON.parse(content);
      res.writeHead(200, { "Content-Type": "application/json" });
      res.end(JSON.stringify(parsed));
    } catch (e) {
      res.writeHead(400, { "Content-Type": "application/json" });
      res.end(JSON.stringify({ error: "Invalid JSON in file" }));
    }
  } else {
    res.writeHead(404);
    res.end();
  }
});

process.on("SIGTERM", () => { server.close(() => process.exit(0)); });
process.on("SIGINT", () => { server.close(() => process.exit(0)); });

const PORT = process.argv[2] || process.env.PORT || 3000;
server.listen(PORT, () => console.log(`Server running on port ${PORT}`));
