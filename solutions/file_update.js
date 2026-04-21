const http = require("http");
const fs = require("fs");
const path = require("path");

const DATA_FILE = path.join(__dirname, "data.json");

const server = http.createServer((req, res) => {
  const match = req.method === "PUT" && req.url.match(/^\/data\/(\d+)$/);
  if (match) {
    const id = parseInt(match[1]);
    let body = "";
    req.on("data", (chunk) => { body += chunk.toString(); });
    req.on("end", () => {
      let updates;
      try {
        updates = JSON.parse(body);
      } catch (e) {
        res.writeHead(400, { "Content-Type": "application/json" });
        return res.end(JSON.stringify({ error: "Invalid JSON" }));
      }

      let content;
      try {
        content = fs.readFileSync(DATA_FILE, "utf8");
      } catch (e) {
        res.writeHead(500, { "Content-Type": "application/json" });
        return res.end(JSON.stringify({ error: "Cannot read file" }));
      }

      let data;
      try {
        data = JSON.parse(content);
      } catch (e) {
        res.writeHead(500, { "Content-Type": "application/json" });
        return res.end(JSON.stringify({ error: "Invalid JSON in file" }));
      }

      const index = data.findIndex((item) => item.id === id);
      if (index === -1) {
        res.writeHead(404, { "Content-Type": "application/json" });
        return res.end(JSON.stringify({ error: "Not found" }));
      }

      data[index] = { ...data[index], ...updates };

      try {
        fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
      } catch (e) {
        res.writeHead(500, { "Content-Type": "application/json" });
        return res.end(JSON.stringify({ error: "Cannot write file" }));
      }

      res.writeHead(200, { "Content-Type": "application/json" });
      res.end(JSON.stringify(data[index]));
    });
  } else {
    res.writeHead(404);
    res.end();
  }
});

const PORT = process.argv[2] || process.env.PORT || 3000;
server.listen(PORT, () => console.log(`Server running on port ${PORT}`));
