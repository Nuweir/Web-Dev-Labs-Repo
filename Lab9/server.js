require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const courseRouter = require("./routes/courseRouter");

const app = express();
const PORT = process.env.PORT || 3000;
const MONGODB_URI =
  process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/course_api";

// Parse incoming JSON requests
app.use(express.json());

// Log each incoming request
app.use((req, res, next) => {
  console.log(`${req.method} ${req.url}`);
  next();
});

// Root route
app.get("/", (req, res) => {
  res.json({
    message: "Course Management API",
    endpoints: [
      "GET /courses",
      "GET /courses/:id",
      "POST /courses",
      "PUT /courses/:id",
      "DELETE /courses/:id",
    ],
  });
});

// Mount course routes
app.use("/courses", courseRouter);

// Handle unknown routes
app.use((req, res) => {
  res.status(404).json({ error: "Route not found" });
});

// Connect to MongoDB and start server
async function startServer(uri = MONGODB_URI, port = PORT) {
  await mongoose.connect(uri);
  console.log("Successful connection to MongoDB");

  const server = app.listen(port, () => {
    console.log(`Server is running on http://localhost:${server.address().port}`);
  });
  return server;
}

if (require.main === module) {
  startServer().catch((error) => {
    console.error("Failed to start server:", error.message);
    process.exit(1);
  });
}

module.exports = { app, startServer };
