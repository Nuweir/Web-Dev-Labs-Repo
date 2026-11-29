const express = require("express");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;

const posts = [
  { id: 1, name: "Hello", content: "I am making a rest api" },
  { id: 2, name: "Hi", content: "I am creating a web application" },
];

const commentsByPostId = {
  1: [
    { id: 1, postId: 1, comment: "This is a great start!" },
    { id: 2, postId: 1, comment: "Keep up the good work!" },
  ],
  2: [],
};

let nextPostId = 3;
let nextCommentId = 3;

app.use((req, res, next) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  if (req.method === "OPTIONS") {
    return res.sendStatus(204);
  }
  next();
});

app.use(express.json());

app.use((req, res, next) => {
  const start = Date.now();
  res.on("finish", () => {
    const duration = Date.now() - start;
    console.log(`[${new Date().toISOString()}] ${req.method} ${req.originalUrl} -> ${res.statusCode} (${duration}ms)`);
  });
  next();
});

app.use((err, req, res, next) => {
  if (err instanceof SyntaxError && err.status === 400 && "body" in err) {
    return res.status(400).json({ error: "Invalid JSON payload" });
  }
  next(err);
});

function parseId(rawId) {
  if (!/^\d+$/.test(rawId)) return null;
  const id = Number(rawId);
  return Number.isSafeInteger(id) && id > 0 ? id : null;
}

function findPost(id) {
  return posts.find((post) => post.id === id) || null;
}

function readNonEmptyString(value) {
  return typeof value === "string" && value.trim().length > 0 ? value.trim() : null;
}

app.get("/", (req, res) => {
  res.json({
    name: "Mini-Twitter REST API",
    version: "1.0.0",
    openapi: "/openapi.json",
    health: "/health",
    endpoints: [
      "GET /posts",
      "GET /posts/:id",
      "POST /posts",
      "PUT /posts/:id",
      "DELETE /posts/:id",
      "GET /posts/:id/comments",
      "POST /posts/:id/comments",
    ],
  });
});

app.get("/health", (req, res) => {
  const totalComments = Object.values(commentsByPostId).reduce((sum, list) => sum + list.length, 0);
  res.json({
    status: "ok",
    postsCount: posts.length,
    commentsCount: totalComments,
    uptimeSeconds: Math.round(process.uptime()),
  });
});

app.get("/openapi.json", (req, res) => {
  res.sendFile(path.join(__dirname, "openapi.json"));
});

app.get("/posts", (req, res) => {
  let result = [...posts];
  const { search, sortBy, order } = req.query;

  if (typeof search === "string" && search.trim()) {
    const q = search.trim().toLowerCase();
    result = result.filter(
      (p) => p.name.toLowerCase().includes(q) || p.content.toLowerCase().includes(q)
    );
  }

  if (sortBy === "id" || sortBy === "name") {
    const dir = order === "desc" ? -1 : 1;
    result.sort((a, b) => {
      if (sortBy === "id") return (a.id - b.id) * dir;
      return a.name.localeCompare(b.name) * dir;
    });
  }

  res.json(result);
});

app.get("/posts/:id", (req, res) => {
  const id = parseId(req.params.id);
  if (id === null) {
    return res.status(400).json({ error: "Invalid post ID. Must be a positive integer." });
  }

  const post = findPost(id);
  if (!post) {
    return res.status(404).json({ error: `Post with ID ${id} not found.` });
  }

  res.json(post);
});

app.post("/posts", (req, res) => {
  const body = req.body || {};
  const name = readNonEmptyString(body.name ?? body.title);
  const content = readNonEmptyString(body.content);

  if (!name || !content) {
    return res.status(400).json({
      error: "Both 'name' (or 'title') and 'content' are required non-empty strings.",
    });
  }

  const newPost = {
    id: nextPostId++,
    name,
    content,
  };

  posts.push(newPost);
  commentsByPostId[newPost.id] = [];

  res.status(201).json(newPost);
});

app.put("/posts/:id", (req, res) => {
  const id = parseId(req.params.id);
  if (id === null) {
    return res.status(400).json({ error: "Invalid post ID. Must be a positive integer." });
  }

  const post = findPost(id);
  if (!post) {
    return res.status(404).json({ error: `Post with ID ${id} not found.` });
  }

  const body = req.body || {};
  const rawName = body.name ?? body.title;
  const hasName = rawName !== undefined;
  const hasContent = body.content !== undefined;

  if (!hasName && !hasContent) {
    return res.status(400).json({
      error: "Provide at least one field to update: 'name' (or 'title') or 'content'.",
    });
  }

  if (hasName) {
    const validName = readNonEmptyString(rawName);
    if (!validName) {
      return res.status(400).json({ error: "'name' must be a non-empty string." });
    }
    post.name = validName;
  }

  if (hasContent) {
    const validContent = readNonEmptyString(body.content);
    if (!validContent) {
      return res.status(400).json({ error: "'content' must be a non-empty string." });
    }
    post.content = validContent;
  }

  res.json(post);
});

app.delete("/posts/:id", (req, res) => {
  const id = parseId(req.params.id);
  if (id === null) {
    return res.status(400).json({ error: "Invalid post ID. Must be a positive integer." });
  }

  const index = posts.findIndex((post) => post.id === id);
  if (index === -1) {
    return res.status(404).json({ error: `Post with ID ${id} not found.` });
  }

  const [deleted] = posts.splice(index, 1);
  delete commentsByPostId[id];

  res.json({ message: "Post deleted successfully.", deleted });
});

app.get("/posts/:id/comments", (req, res) => {
  const id = parseId(req.params.id);
  if (id === null) {
    return res.status(400).json({ error: "Invalid post ID. Must be a positive integer." });
  }

  if (!findPost(id)) {
    return res.status(404).json({ error: `Post with ID ${id} not found.` });
  }

  res.json(commentsByPostId[id] || []);
});

app.post("/posts/:id/comments", (req, res) => {
  const id = parseId(req.params.id);
  if (id === null) {
    return res.status(400).json({ error: "Invalid post ID. Must be a positive integer." });
  }

  if (!findPost(id)) {
    return res.status(404).json({ error: `Post with ID ${id} not found.` });
  }

  const body = req.body || {};
  const commentText = readNonEmptyString(body.comment ?? body.content ?? body.text);
  if (!commentText) {
    return res.status(400).json({ error: "'comment' is required and must be a non-empty string." });
  }

  const newComment = {
    id: nextCommentId++,
    postId: id,
    comment: commentText,
  };

  if (!commentsByPostId[id]) {
    commentsByPostId[id] = [];
  }
  commentsByPostId[id].push(newComment);

  res.status(201).json(newComment);
});

app.use((req, res) => {
  res.status(404).json({ error: `Route ${req.method} ${req.originalUrl} not found.` });
});

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`Mini-Twitter REST API running on http://localhost:${PORT}`);
    console.log(`OpenAPI specification available at http://localhost:${PORT}/openapi.json`);
  });
}

module.exports = { app, posts, commentsByPostId };
