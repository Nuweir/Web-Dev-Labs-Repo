# Mini-Twitter REST API Documentation

**Base URL:** `http://localhost:3000`  
**OpenAPI Specification:** `GET /openapi.json` ([`openapi.json`](./openapi.json))  
**Content-Type:** `application/json`

---


#### `Post`
```json
{
  "id": 1,
  "name": "Hello",
  "content": "I am making a rest api"
}
```

#### `Comment`
```json
{
  "id": 1,
  "postId": 1,
  "comment": "This is a great start!"
}
```

#### `Error`
```json
{
  "error": "Post with ID 99 not found."
}
```

---

## Endpoints Summary

| Method | Endpoint | Description | Success Status |
| :--- | :--- | :--- | :--- |
| `GET` | `/` | API metadata and available endpoint list | `200 OK` |
| `GET` | `/health` | Check server status and record counts | `200 OK` |
| `GET` | `/openapi.json` | Machine-readable OpenAPI 3.0.3 specification | `200 OK` |
| `GET` | `/posts` | List all posts (optional `search`, `sortBy`, `order`) | `200 OK` |
| `GET` | `/posts/:id` | Get a single post by ID | `200 OK` |
| `POST` | `/posts` | Create a new post | `201 Created` |
| `PUT` | `/posts/:id` | Update an existing post by ID | `200 OK` |
| `DELETE` | `/posts/:id` | Delete a post and its comments | `200 OK` |
| `GET` | `/posts/:id/comments` | List all comments for a post | `200 OK` |
| `POST` | `/posts/:id/comments` | Add a comment to a post | `201 Created` |

---

## Endpoint Details

### 1. List All Posts
- **Method & Path:** `GET /posts`
- **Query Parameters (optional):**
  - `search`: case-insensitive substring match against `name` or `content`
  - `sortBy`: `id` or `name`
  - `order`: `asc` (default) or `desc`
- **Response (`200 OK`):**
```json
[
  {
    "id": 1,
    "name": "Hello",
    "content": "I am making a rest api"
  },
  {
    "id": 2,
    "name": "Hi",
    "content": "I am creating a web application"
  }
]
```
- **Example:**
```bash
curl http://localhost:3000/posts
curl "http://localhost:3000/posts?search=rest&sortBy=id&order=desc"
```

---

### 2. Get Single Post
- **Method & Path:** `GET /posts/:id`
- **Path Parameters:** `id` — positive integer post ID
- **Responses:**
  - `200 OK` — returns the matching `Post` object
  - `400 Bad Request` — `id` is not a positive integer
  - `404 Not Found` — no post exists with that `id`
- **Example:**
```bash
curl http://localhost:3000/posts/1
```

---

### 3. Create Post
- **Method & Path:** `POST /posts`
- **Request Body (`application/json`):**
```json
{
  "name": "Express API",
  "content": "Building the Mini-Twitter backend in Node.js"
}
```
> **Note:** `title` is also accepted as an alias for `name`.
- **Responses:**
  - `201 Created` — returns the newly created `Post` with assigned `id`:
```json
{
  "id": 3,
  "name": "Express API",
  "content": "Building the Mini-Twitter backend in Node.js"
}
```
  - `400 Bad Request` — missing or empty `name`/`title` or `content`
- **Example:**
```bash
curl -X POST http://localhost:3000/posts \
  -H "Content-Type: application/json" \
  -d '{"name":"Express API","content":"Building the Mini-Twitter backend in Node.js"}'
```

---

### 4. Update Post
- **Method & Path:** `PUT /posts/:id`
- **Path Parameters:** `id` — positive integer post ID
- **Request Body (`application/json`):** At least one of `name` (or `title`) or `content`
```json
{
  "name": "Express API v2",
  "content": "Updated content for this post"
}
```
- **Responses:**
  - `200 OK` — returns the updated `Post` object
  - `400 Bad Request` — invalid ID, missing fields, or empty string values
  - `404 Not Found` — post does not exist
- **Example:**
```bash
curl -X PUT http://localhost:3000/posts/1 \
  -H "Content-Type: application/json" \
  -d '{"name":"Hello (Updated)","content":"Updated REST API post"}'
```

---

### 5. Delete Post
- **Method & Path:** `DELETE /posts/:id`
- **Path Parameters:** `id` — positive integer post ID
- **Responses:**
  - `200 OK` — removes the post and its comments:
```json
{
  "message": "Post deleted successfully.",
  "deleted": {
    "id": 2,
    "name": "Hi",
    "content": "I am creating a web application"
  }
}
```
  - `400 Bad Request` — invalid ID
  - `404 Not Found` — post does not exist
- **Example:**
```bash
curl -X DELETE http://localhost:3000/posts/2
```

---

### 6. Get Comments for a Post
- **Method & Path:** `GET /posts/:id/comments`
- **Path Parameters:** `id` — positive integer post ID
- **Responses:**
  - `200 OK` — array of `Comment` objects for post `:id`:
```json
[
  {
    "id": 1,
    "postId": 1,
    "comment": "This is a great start!"
  },
  {
    "id": 2,
    "postId": 1,
    "comment": "Keep up the good work!"
  }
]
```
  - `400 Bad Request` — invalid ID
  - `404 Not Found` — post does not exist
- **Example:**
```bash
curl http://localhost:3000/posts/1/comments
```

---

### 7. Add Comment to a Post
- **Method & Path:** `POST /posts/:id/comments`
- **Path Parameters:** `id` — positive integer post ID
- **Request Body (`application/json`):**
```json
{
  "comment": "Great work on the Node.js server!"
}
```
> **Note:** `content` or `text` is also accepted as an alias for `comment`.
- **Responses:**
  - `201 Created` — returns the newly created `Comment` object:
```json
{
  "id": 3,
  "postId": 1,
  "comment": "Great work on the Node.js server!"
}
```
  - `400 Bad Request` — invalid ID or empty `comment`
  - `404 Not Found` — post does not exist
- **Example:**
```bash
curl -X POST http://localhost:3000/posts/1/comments \
  -H "Content-Type: application/json" \
  -d '{"comment":"Great work on the Node.js server!"}'
```
