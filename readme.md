# Blog API Project: Step-by-Step Assignment Guide

A simplified Medium-style blogging REST API.

**Stack:** Node.js, Express.js, MySQL (raw SQL via `mysql2`), JWT, bcrypt, Nodemon, Postman
**Frontend:** Out of scope. Generate it after the backend is finished and tested.

> **How to use this guide:** Work phase by phase. Do not start a phase until the previous checkpoint passes. Commit to Git after every phase. Test every endpoint in Postman before moving on.

---

## 1. Project Overview

### 1.1 Aim
Design and implement a secure, modular REST API for a blogging platform supporting authentication, posts, likes, comments, search and pagination, using raw SQL on MySQL.

### 1.2 Learning Objectives
- Design a relational schema with foreign keys and constraints.
- Write raw SQL: INSERT, SELECT, UPDATE, DELETE, JOIN, GROUP BY, LIMIT/OFFSET.
- Implement JWT authentication and password hashing.
- Structure an Express app into routes, controllers and middleware.
- Handle errors and validate input like a production API.

### 1.3 Prerequisites
- Node.js (LTS) and npm
- MySQL Server + Workbench or CLI
- Postman
- VS Code or Antigravity, and Git

### 1.4 Final API Specification

| Method | Endpoint | Auth | Function |
|---|---|---|---|
| POST | `/api/auth/register` | No | Register |
| POST | `/api/auth/login` | No | Login, returns JWT |
| GET | `/api/users/profile` | Yes | Get own profile |
| PATCH | `/api/users/profile` | Yes | Update profile |
| DELETE | `/api/users/profile` | Yes | Delete account |
| POST | `/api/posts` | Yes | Create post |
| GET | `/api/posts` | No | List posts (search, filter, sort, paginate) |
| GET | `/api/posts/:id` | No | Get one post |
| PUT | `/api/posts/:id` | Yes (owner) | Update post |
| DELETE | `/api/posts/:id` | Yes (owner) | Delete post |
| GET | `/api/users/:id/posts` | No | Posts by a user |
| POST | `/api/posts/:id/like` | Yes | Like |
| DELETE | `/api/posts/:id/like` | Yes | Unlike |
| GET | `/api/posts/:id/likes` | No | Like count (+ liked status if logged in) |
| POST | `/api/posts/:id/comments` | Yes | Add comment |
| GET | `/api/posts/:id/comments` | No | List comments |
| PATCH | `/api/comments/:id` | Yes (owner) | Edit comment |
| DELETE | `/api/comments/:id` | Yes (owner) | Delete comment |

> The delete-account, posts-by-user and like-count/status routes are additions to the original spec, because the requirements demand them.

---

## Phase 1: Project Setup and Database Connection

### Task 1.1: Initialize the project
```bash
mkdir blog-api && cd blog-api
npm init -y
npm i express mysql2 dotenv bcrypt jsonwebtoken cors
npm i -D nodemon
```
- In `package.json` add scripts: `"dev": "nodemon src/server.js"` and `"start": "node src/server.js"`.
- Run `git init`. Create `.gitignore` containing `node_modules` and `.env`.

### Task 1.2: Create the folder structure
```
blog-api/
  src/
    config/db.js
    controllers/   (auth, user, post, comment)
    middleware/authMiddleware.js
    routes/        (auth, user, post, comment)
    app.js
    server.js
  .env  .gitignore  package.json  README.md
```

### Task 1.3: Design the database
Before any SQL, draw the relationships on paper:
- users 1 : N posts
- users 1 : N comments, posts 1 : N comments
- users M : N posts through `likes` (junction table)

| Table | Key constraints to include |
|---|---|
| users | PK id; UNIQUE(email); username, password NOT NULL; created_at DEFAULT CURRENT_TIMESTAMP |
| posts | PK id; FK user_id -> users(id) ON DELETE CASCADE; title, content NOT NULL; created_at; updated_at ON UPDATE CURRENT_TIMESTAMP |
| likes | PK id; FK user_id, FK post_id (both ON DELETE CASCADE); UNIQUE(user_id, post_id) to block duplicate likes |
| comments | PK id; FK user_id, FK post_id (ON DELETE CASCADE); content NOT NULL; created_at; add updated_at for edits |

- Save your CREATE TABLE statements in `schema.sql` at the project root and commit it.
- Add indexes you will need later: `posts(user_id)`, `posts(created_at)`, `comments(post_id)`.

### Task 1.4: Environment and DB connection
- `.env` keys: `PORT`, `DB_HOST`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`, `JWT_SECRET`, `JWT_EXPIRES_IN`.
- In `config/db.js` load dotenv, create a `mysql2/promise` pool with the `.env` values, and export it.

### Task 1.5: Basic server
- `app.js`: create the Express app, add `express.json()` and `cors()`, add `GET /health` returning `{ status: "ok" }`.
- `server.js`: import the app, test the DB with `SELECT 1`, then listen on `PORT`.

**Checkpoint:** `npm run dev` starts with no errors, `/health` works in Postman, and the DB test query succeeds. Commit.

---

## Phase 2: User Registration and Login

### Task 2.1: Register (`POST /api/auth/register`)
- Read username, email, password from `req.body`.
- Validate: all present, email format valid, password at least 6-8 characters.
- Query users by email. If found, return 409 Conflict.
- Hash the password with bcrypt (salt rounds 10).
- INSERT the user using a parameterized query (`?` placeholders, never string concatenation).
- Return 201 with the user id, username and email. Never return the password.

### Task 2.2: Login (`POST /api/auth/login`)
- Find user by email. If missing, return 401 with a generic "Invalid credentials".
- Compare the password using `bcrypt.compare`. If wrong, return the same 401 message.
- Sign a JWT with payload `{ id }` using `JWT_SECRET` and an expiry (e.g. 7d).
- Return 200 with token and basic user info.

### Test cases (Postman)

| Test | Expected |
|---|---|
| Register valid user | 201 |
| Register same email again | 409 |
| Register with missing field | 400 |
| Login correct credentials | 200 + token |
| Login wrong password | 401 |

**Checkpoint:** Check in MySQL that the stored password is a bcrypt hash (starts with `$2b$`), not plain text.

---

## Phase 3: JWT Authentication Middleware

### Task 3.1: Build `authMiddleware.js`
- Read the `Authorization` header. Expect format `Bearer <token>`.
- If missing or malformed, return 401.
- Verify with `jwt.verify`. On failure (invalid or expired), return 401.
- Attach the decoded user id to `req.user` and call `next()`.

### Task 3.2: Profile routes
- `GET /api/users/profile`: fetch the user by `req.user.id`, exclude the password column.
- `PATCH /api/users/profile`: update only the supplied fields (username, email, password). Re-hash the password if changed. Re-check email uniqueness.
- `DELETE /api/users/profile`: delete the user row; cascades remove their posts, likes, comments.

**Checkpoint:** Profile route returns 401 without a token and 200 with a valid one. Update and delete work.

---

## Phase 4: Blog Post CRUD

### Task 4.1: Create post (`POST /api/posts`)
- Protected. Validate title and content are non-empty.
- INSERT with `user_id = req.user.id`. Return 201 with the new post.

### Task 4.2: List and view posts
- `GET /api/posts`: JOIN posts with users to return the author username. Order by `created_at DESC`.
- `GET /api/posts/:id`: same JOIN for one post. Return 404 if not found.
- `GET /api/users/:id/posts`: all posts where `user_id` matches, newest first.

### Task 4.3: Update and delete (ownership check)
- `PUT /api/posts/:id`: first SELECT the post. If missing, 404. If `post.user_id != req.user.id`, 403 Forbidden. Then UPDATE title and content.
- `DELETE /api/posts/:id`: same ownership check, then DELETE.

### Test cases

| Test | Expected |
|---|---|
| Create post without token | 401 |
| Create post with token | 201 |
| Get post with invalid id | 404 |
| User B edits User A's post | 403 |
| Owner edits own post | 200, `updated_at` changes |
| Owner deletes post | 200 / 204 |

**Checkpoint:** Use two registered users to prove ownership rules work. Commit.

---

## Phase 5: Likes

### Task 5.1: Like and unlike
- `POST /api/posts/:id/like`: confirm the post exists (404 otherwise). INSERT into `likes`. If MySQL throws `ER_DUP_ENTRY` (the UNIQUE constraint), return 409 "Already liked".
- `DELETE /api/posts/:id/like`: DELETE where `user_id` and `post_id` match. If `affectedRows` is 0, return 404 "Not liked yet".

### Task 5.2: Like count and liked status
- `GET /api/posts/:id/likes`: use `SELECT COUNT(*) FROM likes WHERE post_id = ?`.
- Return `{ likeCount, likedByMe }`. For `likedByMe` you need the logged-in user, so make an optional auth middleware that sets `req.user` if a valid token exists but does not reject when missing.
- Bonus: include `likeCount` in the `GET /api/posts` list using a LEFT JOIN with GROUP BY, or a subquery.

**Checkpoint:** Liking twice returns 409, unliking works, and the count changes correctly with two different users.

---

## Phase 6: Comments

### Task 6.1: Add and list
- `POST /api/posts/:id/comments`: protected, validate content, confirm post exists, INSERT.
- `GET /api/posts/:id/comments`: JOIN with users for the commenter name, order by `created_at ASC`.

### Task 6.2: Edit and delete own comments
- `PATCH /api/comments/:id`: SELECT the comment, 404 if missing, 403 if not the owner, then UPDATE content.
- `DELETE /api/comments/:id`: same checks, then DELETE.

**Checkpoint:** A user cannot edit or delete another user's comment. Deleting a post removes its comments (cascade).

---

## Phase 7: Search, Filter, Sort and Pagination

All of this is done on `GET /api/posts` using query parameters. Build the SQL dynamically but keep every value parameterized.

| Query param | Example | SQL idea |
|---|---|---|
| search | `?search=node` | `WHERE title LIKE ? OR content LIKE ?` with `%term%` |
| author | `?author=3` | `AND posts.user_id = ?` |
| sort | `?sort=oldest` | `ORDER BY created_at ASC` (default DESC). Whitelist values; never insert raw input |
| page, limit | `?page=2&limit=10` | `LIMIT ? OFFSET (page-1)*limit` |

### Tasks
- Start with a base query and an empty array of conditions and params. Push a condition for each filter present, then join them with AND.
- Set defaults: page = 1, limit = 10. Cap limit at 50. Convert to numbers and reject invalid values.
- Run a second `COUNT(*)` query with the same conditions to get the total.
- Return `{ data, page, limit, total, totalPages }`.
- Optional upgrade: add a FULLTEXT index on `(title, content)` and use `MATCH ... AGAINST` for better keyword search.

**Checkpoint:** Combining search + author + sort + page works together, and an empty result returns an empty array, not an error.

---

## Phase 8: Error Handling and Validation

### Tasks
- Wrap async controllers in try/catch (or a small `asyncHandler` wrapper) and forward errors with `next(err)`.
- Create a central error-handling middleware (4 arguments) returning a consistent JSON shape: `{ success: false, message }`.
- Add a 404 handler for unknown routes.
- Validate numeric `:id` params; return 400 for invalid ids.
- Use correct status codes: 200, 201, 400, 401, 403, 404, 409, 500.
- Never leak stack traces or SQL errors to the client in production.
- Optional: add `helmet` and `express-rate-limit`, especially on login.
- Optional: use `express-validator` or Joi for request validation.

### Final polish
- Write the project README: setup steps, env variables, schema, and the endpoint table with example requests and responses.
- Export your Postman collection and place it in the repo.
- Push to GitHub with meaningful commits.

---

## Submission Checklist

- [ ] `schema.sql` with all 4 tables, FKs and UNIQUE constraints
- [ ] All 18 endpoints working in Postman
- [ ] Passwords hashed, JWT-protected routes
- [ ] Ownership checks (403) on posts and comments
- [ ] Duplicate email (409) and duplicate like (409) prevented
- [ ] Search, filter, sort and pagination working together
- [ ] Central error handler and consistent responses
- [ ] README and Postman collection in repo
- [ ] No secrets committed (`.env` ignored)

## Common Mistakes to Avoid
- Building string-concatenated SQL (SQL injection). Always use `?` placeholders.
- Returning the password hash in any response.
- Forgetting to check ownership before update or delete.
- Different error messages for "email not found" and "wrong password" (leaks which emails exist).
- Forgetting CORS before connecting a frontend.

## After the Backend: Frontend
Once everything passes, generate the frontend with Lovable, Antigravity or Claude using your endpoint table and sample JSON responses. Store the JWT on the client and send it as `Authorization: Bearer <token>`.