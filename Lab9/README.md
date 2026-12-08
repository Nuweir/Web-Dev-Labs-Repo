# Lab 9 - Course Management API

Node.js, Express, and MongoDB (Mongoose) REST API for managing courses (Udemy-style), organized with Express Router.

## Project Structure

```text
Lab9/
├── server.js
├── routes/
│   └── courseRouter.js
├── models/
│   └── Course.js
├── test-api.js
└── package.json
```

## Run

Set `MONGODB_URI` in a `.env` file (defaults to `mongodb://127.0.0.1:27017/course_api`), then run:

```bash
npm install
npm start
```

Server listens on `http://localhost:3000`.

## Test

Runs all CRUD endpoint tests against a local MongoDB instance:

```bash
npm test
```

## Endpoints

- `GET /courses` — List all courses (optional `?category=` filter)
- `GET /courses/:id` — Get a single course by ID
- `POST /courses` — Create a new course
- `PUT /courses/:id` — Update a course by ID
- `DELETE /courses/:id` — Delete a course by ID
