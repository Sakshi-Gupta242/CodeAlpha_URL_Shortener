# URL Shortener API

A simple, production-ready URL Shortener REST API built with **Node.js**, **Express.js**, and **MongoDB**.

Built for **CodeAlpha Backend Development Internship — Task 1**.

---

## Features

- Shorten any long URL into a unique short code
- Redirect short URLs to their original destination
- URL validation (must be a valid `http`/`https` URL) using `express-validator`
- Click count tracking
- Created date (via Mongoose timestamps)
- Optional URL expiry (in days)
- Clean MVC architecture
- Centralized error handling with proper HTTP status codes
- Fully commented, beginner-friendly code

---

## Tech Stack

| Tool               | Purpose                              |
|---------------------|---------------------------------------|
| Node.js              | Runtime environment                   |
| Express.js            | Web framework / REST API              |
| MongoDB + Mongoose    | Database + ODM                        |
| dotenv                | Environment variable management       |
| express-validator     | Request validation                    |
| nanoid                | Unique short code generation          |

> **Note:** This project uses `nanoid@3` instead of the latest `nanoid@5+`. Newer nanoid versions are ESM-only and cannot be loaded with `require()` in a standard CommonJS project like this one. Pinning to v3 keeps the setup simple for beginners without needing to convert the whole project to ES Modules.

---

## Folder Structure

```
url-shortener/
├── config/
│   └── db.js                  # MongoDB connection setup
├── models/
│   └── Url.js                 # Mongoose schema/model
├── controllers/
│   └── urlController.js       # Business logic (create, redirect, stats)
├── routes/
│   ├── urlRoutes.js           # /api/url/* routes
│   └── redirectRoutes.js      # Root-level /:shortCode redirect route
├── middleware/
│   ├── validateUrl.js         # express-validator rules
│   └── errorHandler.js        # 404 + centralized error handler
├── utils/
│   └── generateShortCode.js   # nanoid wrapper
├── .env                       # Environment variables (not committed)
├── .env.example                # Template for environment variables
├── .gitignore
├── package.json
├── server.js                   # App entry point
├── postman_collection.json      # Postman collection for testing
└── README.md
```

---

## Step-by-Step Setup Instructions

### 1. Prerequisites
- [Node.js](https://nodejs.org/) v16 or higher installed
- MongoDB installed locally **or** a free [MongoDB Atlas](https://www.mongodb.com/atlas) cluster

### 2. Clone / Download the project
```bash
git clone <your-repo-url>
cd url-shortener
```

### 3. Install dependencies
```bash
npm install
```

### 4. Configure environment variables
Copy `.env.example` to `.env` and update the values:
```bash
cp .env.example .env
```

`.env` file:
```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/url-shortener
BASE_URL=http://localhost:5000
```

- `PORT` — Port the server runs on
- `MONGO_URI` — Your MongoDB connection string (local or Atlas)
- `BASE_URL` — Base URL used to build short links (change this to your deployed URL in production)

### 5. Start MongoDB (if running locally)
```bash
mongod
```

### 6. Run the server

Development mode (auto-restarts on file changes):
```bash
npm run dev
```

Production mode:
```bash
npm start
```

The server will start at `http://localhost:5000` (or whichever `PORT` you set).

### 7. Verify it's running
```bash
curl http://localhost:5000/health
```
Expected response:
```json
{ "success": true, "message": "Server is up and running" }
```

---

## API Documentation

Base URL: `http://localhost:5000`

### 1. Create a Short URL

`POST /api/url/shorten`

**Request Body:**
```json
{
  "originalUrl": "https://www.example.com/some/very/long/path",
  "expiresInDays": 7
}
```
> `expiresInDays` is **optional**. Omit it for a short URL that never expires.

**Success Response — `201 Created`**
```json
{
  "success": true,
  "message": "Short URL created successfully",
  "data": {
    "_id": "66b1f2c1e4a1f2a1b8a1c111",
    "originalUrl": "https://www.example.com/some/very/long/path",
    "shortCode": "aZ3kD9x",
    "shortUrl": "http://localhost:5000/aZ3kD9x",
    "clicks": 0,
    "expiresAt": "2026-08-01T10:00:00.000Z",
    "createdAt": "2026-07-25T10:00:00.000Z",
    "updatedAt": "2026-07-25T10:00:00.000Z"
  }
}
```

**Validation Error Response — `400 Bad Request`**
```json
{
  "success": false,
  "message": "Validation failed",
  "errors": [
    {
      "field": "originalUrl",
      "message": "originalUrl must be a valid URL and include http:// or https://"
    }
  ]
}
```

---

### 2. Redirect to Original URL

`GET /:shortCode`

Example:
```
GET http://localhost:5000/aZ3kD9x
```

**Success:** Responds with `302 Found` and redirects the browser to the original URL. Also increments the click count.

**Not Found — `404`**
```json
{ "success": false, "message": "Short URL not found" }
```

**Expired — `410 Gone`**
```json
{ "success": false, "message": "This short URL has expired" }
```

---

### 3. Get Stats for a Short URL

`GET /api/url/stats/:shortCode`

Example:
```
GET http://localhost:5000/api/url/stats/aZ3kD9x
```

**Success Response — `200 OK`**
```json
{
  "success": true,
  "data": {
    "originalUrl": "https://www.example.com/some/very/long/path",
    "shortUrl": "http://localhost:5000/aZ3kD9x",
    "shortCode": "aZ3kD9x",
    "clicks": 4,
    "createdAt": "2026-07-25T10:00:00.000Z",
    "expiresAt": "2026-08-01T10:00:00.000Z",
    "isExpired": false
  }
}
```

---

### 4. Get All Short URLs

`GET /api/url`

**Success Response — `200 OK`**
```json
{
  "success": true,
  "count": 2,
  "data": [
    { "_id": "...", "originalUrl": "...", "shortCode": "...", "shortUrl": "...", "clicks": 4, "createdAt": "...", "expiresAt": null }
  ]
}
```

---

### HTTP Status Codes Used

| Code | Meaning                                     |
|------|-----------------------------------------------|
| 200  | Successful GET request                          |
| 201  | Resource created successfully                    |
| 400  | Validation error / bad request                    |
| 404  | Short URL or route not found                        |
| 409  | Duplicate key conflict                                |
| 410  | Short URL has expired                                    |
| 500  | Internal server error                                        |

---

## Postman Collection

Import `postman_collection.json` (included in this project) into Postman:

1. Open Postman → **Import** → select `postman_collection.json`
2. A collection named **"URL Shortener API"** will appear with all 4 requests pre-configured
3. Update the `baseUrl` collection variable if your server runs on a different port/domain

---

## Common Errors and Fixes

| Error | Cause | Fix |
|-------|-------|-----|
| `MongoDB Connected` never prints / app exits | MongoDB isn't running or `MONGO_URI` is wrong | Start `mongod` locally, or double-check your Atlas connection string and IP whitelist |
| `Error: listen EADDRINUSE: address already in use :::5000` | Another process is already using the port | Change `PORT` in `.env`, or stop the other process |
| `originalUrl must be a valid URL...` | URL missing `http://` or `https://` | Always include the protocol, e.g. `https://example.com` |
| `Short URL not found` (404) on redirect | Wrong/mistyped short code, or it was never created | Double check the code returned from `/api/url/shorten` |
| `This short URL has expired` (410) | `expiresInDays` was set and that time has passed | Create a new short URL |
| `MongooseServerSelectionError` | Cannot reach MongoDB (network, firewall, wrong URI) | Verify MongoDB is running/reachable and the URI is correct |
| Validation errors on `shortCode` param | Code contains disallowed characters or wrong length | Short codes are 3–20 characters, letters/numbers/`-`/`_` only |
| `nanoid` import errors | Using nanoid v5+ (ESM-only) with `require()` | Make sure `package.json` has `nanoid` pinned to `^3.3.7` |

---

## Deployment Guide (Render / Railway)

### Option A: Deploy on Render

1. Push this project to a GitHub repository.
2. Go to [Render](https://render.com/) → **New** → **Web Service**.
3. Connect your GitHub repo.
4. Configure the service:
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
5. Under **Environment**, add the environment variables:
   - `MONGO_URI` → your MongoDB Atlas connection string
   - `BASE_URL` → your Render URL, e.g. `https://url-shortener.onrender.com`
   - `PORT` → Render sets this automatically, but you can leave your `.env` default as a fallback
6. Click **Create Web Service**. Render will build and deploy automatically on every push.

### Option B: Deploy on Railway

1. Push this project to a GitHub repository.
2. Go to [Railway](https://railway.app/) → **New Project** → **Deploy from GitHub repo**.
3. Select your repository.
4. Go to the **Variables** tab and add:
   - `MONGO_URI`
   - `BASE_URL` (your Railway-generated domain, e.g. `https://url-shortener.up.railway.app`)
   - `PORT` (Railway provides `PORT` automatically; the app already reads `process.env.PORT`)
5. Railway auto-detects Node.js and runs `npm install && npm start`.
6. Once deployed, generate a public domain from the **Settings** tab.

### Using MongoDB Atlas (recommended for both)

1. Create a free cluster at [MongoDB Atlas](https://www.mongodb.com/atlas).
2. Create a database user (username/password).
3. Under **Network Access**, allow access from anywhere (`0.0.0.0/0`) for simplicity, or whitelist your host's IP.
4. Copy the connection string and replace `<username>`, `<password>`, and add your database name (e.g. `url-shortener`) before the `?` query params.
5. Paste it as `MONGO_URI` in your deployment platform's environment variables.

---

## License

ISC — free to use for learning and internship submission purposes.
