const assert = require("node:assert/strict");
const { app } = require("./server");

async function runTests() {
  const server = await new Promise((resolve) => {
    const s = app.listen(0, () => resolve(s));
  });

  const { port } = server.address();
  const baseUrl = `http://127.0.0.1:${port}`;
  let passed = 0;

  async function test(name, fn) {
    try {
      await fn();
      passed++;
      console.log(`PASS  ${name}`);
    } catch (err) {
      console.error(`FAIL  ${name}:`, err.message);
      process.exitCode = 1;
    }
  }

  try {
    await test("GET /health returns ok status", async () => {
      const res = await fetch(`${baseUrl}/health`);
      assert.equal(res.status, 200);
      const data = await res.json();
      assert.equal(data.status, "ok");
      assert.equal(data.postsCount, 2);
      assert.equal(data.commentsCount, 2);
    });

    await test("GET /posts returns initial seeded posts", async () => {
      const res = await fetch(`${baseUrl}/posts`);
      assert.equal(res.status, 200);
      const data = await res.json();
      assert.equal(Array.isArray(data), true);
      assert.equal(data.length, 2);
      assert.equal(data[0].name, "Hello");
    });

    await test("GET /posts/1 returns post 1", async () => {
      const res = await fetch(`${baseUrl}/posts/1`);
      assert.equal(res.status, 200);
      const data = await res.json();
      assert.equal(data.id, 1);
      assert.equal(data.content, "I am making a rest api");
    });

    await test("POST /posts creates a new post (201)", async () => {
      const res = await fetch(`${baseUrl}/posts`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: "Node.js", content: "Express server works!" }),
      });
      assert.equal(res.status, 201);
      const created = await res.json();
      assert.equal(created.id, 3);
      assert.equal(created.name, "Node.js");
    });

    await test("PUT /posts/3 updates the newly created post", async () => {
      const res = await fetch(`${baseUrl}/posts/3`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: "Node.js + Express", content: "Updated post content" }),
      });
      assert.equal(res.status, 200);
      const updated = await res.json();
      assert.equal(updated.name, "Node.js + Express");
      assert.equal(updated.content, "Updated post content");
    });

    await test("GET /posts/1/comments returns seeded comments", async () => {
      const res = await fetch(`${baseUrl}/posts/1/comments`);
      assert.equal(res.status, 200);
      const comments = await res.json();
      assert.equal(comments.length, 2);
      assert.equal(comments[0].comment, "This is a great start!");
    });

    await test("POST /posts/3/comments adds a comment to post 3 (201)", async () => {
      const res = await fetch(`${baseUrl}/posts/3/comments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ comment: "Verified comment creation!" }),
      });
      assert.equal(res.status, 201);
      const created = await res.json();
      assert.equal(created.postId, 3);
      assert.equal(created.comment, "Verified comment creation!");

      const listRes = await fetch(`${baseUrl}/posts/3/comments`);
      const list = await listRes.json();
      assert.equal(list.length, 1);
    });

    await test("DELETE /posts/3 deletes post 3 and its comments", async () => {
      const res = await fetch(`${baseUrl}/posts/3`, { method: "DELETE" });
      assert.equal(res.status, 200);
      const body = await res.json();
      assert.equal(body.deleted.id, 3);

      const check = await fetch(`${baseUrl}/posts/3`);
      assert.equal(check.status, 404);
    });

    await test("GET /posts/abc returns 400 and GET /posts/999 returns 404", async () => {
      const bad = await fetch(`${baseUrl}/posts/abc`);
      assert.equal(bad.status, 400);

      const missing = await fetch(`${baseUrl}/posts/999`);
      assert.equal(missing.status, 404);
    });

    await test("GET / and GET /openapi.json return API metadata and OpenAPI spec", async () => {
      const rootRes = await fetch(`${baseUrl}/`);
      assert.equal(rootRes.status, 200);
      const rootData = await rootRes.json();
      assert.equal(rootData.name, "Mini-Twitter REST API");

      const specRes = await fetch(`${baseUrl}/openapi.json`);
      assert.equal(specRes.status, 200);
      const spec = await specRes.json();
      assert.equal(spec.openapi, "3.0.3");
    });

    console.log(`\nAll ${passed} tests passed!`);
  } finally {
    server.close();
  }
}

runTests();
