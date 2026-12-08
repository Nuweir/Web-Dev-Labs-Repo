const assert = require("assert");
const mongoose = require("mongoose");
const { MongoMemoryServer } = require("mongodb-memory-server");
const { startServer } = require("./server");

// Helper for HTTP requests
async function request(baseUrl, path, options = {}) {
  const res = await fetch(`${baseUrl}${path}`, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });
  const body = await res.json();
  return { status: res.status, body };
}

async function runTests() {
  const mongod = await MongoMemoryServer.create();
  const server = await startServer(mongod.getUri(), 0);
  const { port } = server.address();
  const baseUrl = `http://127.0.0.1:${port}`;

  try {
    // 1. Create sample courses (POST /courses)
    const c1 = await request(baseUrl, "/courses", {
      method: "POST",
      body: JSON.stringify({
        title: "Full-Stack Web Development",
        description: "Learn Node.js, Express, and MongoDB from scratch.",
        instructor: "Dr. Ahmed Hassan",
        price: 49.99,
        category: "Web Development",
      }),
    });
    assert.strictEqual(c1.status, 201);
    assert.strictEqual(c1.body.enrolledStudents, 0);
    console.log("PASS  POST /courses creates course with default enrolledStudents = 0 (201)");

    const c2 = await request(baseUrl, "/courses", {
      method: "POST",
      body: JSON.stringify({
        title: "UI/UX Design Essentials",
        description: "Wireframing, prototyping, and visual hierarchy.",
        instructor: "Sara Ali",
        price: 39.99,
        category: "Design",
        enrolledStudents: 120,
      }),
    });
    assert.strictEqual(c2.status, 201);
    assert.strictEqual(c2.body.enrolledStudents, 120);
    console.log("PASS  POST /courses creates second course with custom enrolledStudents (201)");

    // 2. Get all courses (GET /courses)
    const all = await request(baseUrl, "/courses");
    assert.strictEqual(all.status, 200);
    assert.strictEqual(all.body.length, 2);
    console.log("PASS  GET /courses returns all stored courses (200)");

    // 3. Filter courses by category (GET /courses?category=Design)
    const filtered = await request(baseUrl, "/courses?category=Design");
    assert.strictEqual(filtered.status, 200);
    assert.strictEqual(filtered.body.length, 1);
    assert.strictEqual(filtered.body[0].title, "UI/UX Design Essentials");
    console.log("PASS  GET /courses?category=Design filters by category (200)");

    // 4. Get a single course by ID (GET /courses/:id)
    const single = await request(baseUrl, `/courses/${c1.body._id}`);
    assert.strictEqual(single.status, 200);
    assert.strictEqual(single.body.title, "Full-Stack Web Development");
    console.log("PASS  GET /courses/:id returns the requested course (200)");

    // 5. Update a course (PUT /courses/:id)
    const updated = await request(baseUrl, `/courses/${c1.body._id}`, {
      method: "PUT",
      body: JSON.stringify({ price: 59.99, enrolledStudents: 45 }),
    });
    assert.strictEqual(updated.status, 200);
    assert.strictEqual(updated.body.price, 59.99);
    assert.strictEqual(updated.body.enrolledStudents, 45);
    console.log("PASS  PUT /courses/:id updates price and enrolledStudents (200)");

    // 6. Delete a course (DELETE /courses/:id)
    const deleted = await request(baseUrl, `/courses/${c2.body._id}`, {
      method: "DELETE",
    });
    assert.strictEqual(deleted.status, 200);
    assert.strictEqual(deleted.body.message, "Course deleted successfully");
    console.log("PASS  DELETE /courses/:id deletes the course (200)");

    // 7. Verify deleted course returns 404
    const notFound = await request(baseUrl, `/courses/${c2.body._id}`);
    assert.strictEqual(notFound.status, 404);
    console.log("PASS  GET /courses/:id returns 404 for deleted course (404)");

    // 8. Verify invalid ObjectId returns 400
    const badId = await request(baseUrl, "/courses/invalid-id");
    assert.strictEqual(badId.status, 400);
    console.log("PASS  GET /courses/invalid-id returns 400 for invalid ID (400)");

    // 9. Verify missing required fields return 400
    const badCreate = await request(baseUrl, "/courses", {
      method: "POST",
      body: JSON.stringify({ title: "Incomplete Course" }),
    });
    assert.strictEqual(badCreate.status, 400);
    console.log("PASS  POST /courses returns 400 when required fields are missing (400)");

    console.log("\nAll 10 tests passed!");
  } finally {
    server.close();
    await mongoose.disconnect();
    await mongod.stop();
  }
}

runTests().catch((error) => {
  console.error("Test failed:", error);
  process.exit(1);
});
