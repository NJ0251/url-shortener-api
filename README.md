# 🔗 URL Shortener REST API

![Node.js](https://img.shields.io/badge/Node.js-22-green)
![Express.js](https://img.shields.io/badge/Express.js-5-black)
![MongoDB](https://img.shields.io/badge/MongoDB-Atlas-green)
![Docker](https://img.shields.io/badge/Docker-Containerized-blue)
![Tests](https://img.shields.io/badge/Tests-16%20Passing-brightgreen)
![Status](https://img.shields.io/badge/Status-Development-yellow)

A RESTful URL shortening service built with **Node.js, Express.js,
MongoDB Atlas, and Mongoose**.

The project focuses on practical backend engineering concepts, including
API design, database integration, input validation, collision handling,
rate limiting, automated testing, and Docker containerization.

> **Project Status:** The core API is implemented and tested locally.
> Cloud deployment is currently being improved and is not yet available
> as a reliable public demo.

---

## 📌 Project Overview

The URL Shortener API converts long URLs into shorter, shareable links.

When a user visits a shortened URL, the application retrieves the
original destination from MongoDB and redirects the user.

The application also records basic usage analytics, including the
number of redirects and the most recent access timestamp.

### Example

Original URL:

```text
https://example.com/products/category/electronics
```

Generated short URL:

```text
http://localhost:5000/a1b2c3d4e5f6
```

When someone opens the shortened URL, the API returns an HTTP 302
redirect to the original destination.

---

## 🚀 Features

### 1. URL Shortening

- Accepts valid HTTP and HTTPS URLs.
- Generates random 12-character hexadecimal short codes.
- Stores URL mappings in MongoDB Atlas.
- Returns the generated short URL.

### 2. URL Redirection

- Retrieves the original URL using its short code.
- Returns an HTTP 302 redirect.
- Handles unknown short codes with HTTP 404.

### 3. Click Analytics

Tracks:

- Total redirect count
- Last accessed timestamp
- URL creation timestamp
- Original URL

### 4. Collision Handling

- Generates short codes using Node.js `crypto.randomBytes()`.
- Uses a MongoDB unique index to enforce short-code uniqueness.
- Retries duplicate-key errors.
- Limits generation to five attempts.

### 5. Rate Limiting

The URL creation endpoint is protected using `express-rate-limit`.

Current configuration:

- 30 requests per IP address
- 15-minute window
- HTTP 429 when the limit is exceeded

### 6. Error Handling

Handles:

- Invalid URLs
- Unsupported protocols
- Missing request fields
- Unknown short codes
- Database operation failures
- Duplicate short-code collisions

---

## 🛠️ Technology Stack

| Category | Technology |
|---|---|
| Runtime | Node.js 22 |
| Language | JavaScript (CommonJS) |
| Backend Framework | Express.js |
| Database | MongoDB Atlas |
| ODM | Mongoose |
| Testing | Vitest, Supertest |
| Rate Limiting | express-rate-limit |
| Containerization | Docker |
| CI/CD Configuration | GitHub Actions |
| Cloud Platform | Railway (deployment troubleshooting pending) |

---

## 🏗️ Project Architecture

The application separates HTTP request handling from database
initialization and server startup.

```text
Client
  |
  v
Express Application (app.js)
  |
  +-- Request Validation
  |
  +-- Rate Limiting
  |
  +-- URL Shortening
  |
  +-- URL Redirection
  |
  +-- Click Analytics
  |
  v
Mongoose URL Model
  |
  v
MongoDB Atlas
```

### Key Components

**app.js**

Contains:

- Express application configuration
- Middleware
- API endpoints
- Input validation
- Short-code generation
- Collision handling
- Redirection logic
- Analytics

**server.js**

Responsible for:

- Loading environment variables
- Establishing the MongoDB connection
- Starting the HTTP server

**models/Url.js**

Defines the Mongoose schema for URL mappings and analytics.

**tests/api.test.mjs**

Contains automated API tests using Vitest and Supertest.

### Engineering Decision: Dependency Injection

The Express application accepts the URL model as a dependency.

This allows automated tests to replace database operations with
mocked implementations without connecting to a live MongoDB instance.

It also separates application logic from server initialization,
improving testability and maintainability.

---

## 📁 Project Structure

```text
url-shortener-api/
│
├── .github/
│   └── workflows/
│       └── ci.yml
│
├── models/
│   └── Url.js
│
├── tests/
│   └── api.test.mjs
│
├── app.js
├── server.js
│
├── Dockerfile
├── .dockerignore
├── .gitignore
│
├── package.json
├── package-lock.json
└── README.md
```

---

## 📡 API Documentation

| Method | Endpoint | Description |
|---|---|---|
| GET | `/` | Health check |
| POST | `/api/shorten` | Create a shortened URL |
| GET | `/:shortCode` | Redirect to the original URL |
| GET | `/api/urls/:shortCode/stats` | Retrieve URL analytics |

### POST /api/shorten

Creates a shortened URL.

**Request:**

```json
{
  "originalUrl": "https://example.com"
}
```

**Example response (201 Created):**

```json
{
  "originalUrl": "https://example.com/",
  "shortCode": "a1b2c3d4e5f6",
  "shortUrl": "http://localhost:5000/a1b2c3d4e5f6"
}
```

The short code is randomly generated.

### GET /:shortCode

Redirects to the original destination.

**Example:**

```http
GET /a1b2c3d4e5f6
```

**Response:**

```http
302 Found
Location: https://example.com/
```

The application also increments the click counter and updates the
last-accessed timestamp.

### GET /api/urls/:shortCode/stats

Returns analytics for a shortened URL.

**Example response:**

```json
{
  "originalUrl": "https://example.com/",
  "shortCode": "a1b2c3d4e5f6",
  "clicks": 5,
  "lastAccessedAt": "2026-12-16T11:00:00.000Z",
  "createdAt": "2026-12-15T10:00:00.000Z"
}
```

The values above are illustrative.

---

## 💻 Local Setup

### Prerequisites

- Node.js 22
- npm
- MongoDB Atlas database
- Valid MongoDB connection string

### 1. Clone the Repository

```bash
git clone https://github.com/NJ0251/url-shortener-api.git

cd url-shortener-api
```

### 2. Install Dependencies

```bash
npm ci
```

### 3. Configure Environment Variables

Create a `.env` file in the project root.

```env
PORT=5000
BASE_URL=http://localhost:5000
MONGODB_URI=your_mongodb_connection_string
```

Replace the placeholder with your actual MongoDB connection string.

**Security:** Never commit `.env` files or database credentials.

### 4. Start the Application

```bash
npm start
```

Expected output:

```text
MongoDB connected successfully
Server running on port 5000
```

### 5. Verify the Health Endpoint

Open:

```text
http://localhost:5000/
```

Expected response:

```text
API is running smoothly.
```

---

## 🧪 Automated Testing

The project includes **16 automated API tests** using Vitest and Supertest.

### Run Tests

```bash
npm test
```

### Latest Verified Local Result

```text
Test Files  1 passed
Tests       16 passed
Tests       0 failed
```

### Test Coverage Areas

| Test Area | Verified |
|---|---|
| Valid URL creation | ✅ |
| Missing URL validation | ✅ |
| Invalid URL rejection | ✅ |
| Unsupported protocols | ✅ |
| Unknown short codes | ✅ |
| HTTP redirects | ✅ |
| Click analytics | ✅ |
| Database failure handling | ✅ |
| Duplicate-code retries | ✅ |
| Collision retry exhaustion | ✅ |
| Rate limiting (HTTP 429) | ✅ |
| Health endpoint | ✅ |

### Testing Strategy

The test suite uses dependency injection and mocked database methods.

This allows API behavior to be tested without connecting to MongoDB.

**Limitation:** These tests are not a replacement for integration tests
against a real MongoDB database.

---

## 🐳 Docker

The application is containerized using Docker.

### Build the Image

```bash
docker build -t url-shortener-api:local .
```

### Run the Container

```bash
docker run --rm \
  --name url-shortener-api \
  -p 5000:5000 \
  --env-file .env \
  url-shortener-api:local
```

### Docker Configuration

- Node.js 22 Alpine base image
- Production dependency installation
- Non-root application user
- Runtime environment configuration
- Application files copied into the image

The Docker image was successfully built and tested locally.

---

## ⚙️ CI/CD

A GitHub Actions workflow is available at:

```text
.github/workflows/ci.yml
```

The workflow is configured to:

1. Check out the repository.
2. Configure Node.js.
3. Install dependencies using `npm ci`.
4. Run automated tests.
5. Build the Docker image after tests pass.

**Status:** Workflow configured.

GitHub-hosted execution results should be checked in the
repository's Actions tab.

---

## ☁️ Cloud Deployment

### Railway

The application has been deployed experimentally using Railway.

The Docker image builds successfully, but the hosted application
has experienced MongoDB Atlas connectivity issues.

**Current Status: Deployment troubleshooting pending.**

A reliable public demo is not currently advertised.

### Known Deployment Challenge

MongoDB Atlas restricts database connections using network
access controls.

A cloud deployment must have:

- Correct MongoDB connection credentials
- Appropriate Atlas network access configuration
- Secure environment variables
- Correct runtime port configuration

Cloud deployment will be revisited after the local project
documentation is finalized.

---

## 🔐 Security Considerations

Implemented protections include:

- HTTP/HTTPS URL validation
- Random short-code generation
- Database-enforced uniqueness
- Bounded collision retries
- Basic request rate limiting
- Environment-based configuration
- Non-root Docker execution

### Current Limitations

This project is a portfolio MVP and is not intended to be
a fully hardened public URL shortening service.

Additional protections would be required for production use:

- Stronger malicious URL detection
- Authentication and authorization
- Persistent rate limiting across multiple instances
- Restricted access to analytics
- More comprehensive security testing
- Monitoring and observability
- Improved operational resilience

---

## 📈 Future Improvements

- [ ] Resolve Railway and MongoDB Atlas connectivity
- [ ] Add integration tests using a temporary MongoDB instance
- [ ] Add Redis caching
- [ ] Implement persistent rate limiting
- [ ] Add authenticated analytics
- [ ] Add custom short codes
- [ ] Implement URL expiration
- [ ] Add structured logging
- [ ] Add OpenAPI documentation
- [ ] Improve security and abuse prevention
- [ ] Build a frontend dashboard

---

## 🎯 Engineering Skills Demonstrated

This project demonstrates practical experience with:

- REST API development
- Express.js middleware
- MongoDB schema design
- Input validation
- Database error handling
- Collision prevention
- Automated API testing
- Dependency injection
- Docker containerization
- CI/CD configuration
- Cloud deployment troubleshooting

---

## 👨‍💻 Author

**Naitikkumar Jasani**

M.Sc. Internet of Things and Smart Systems  
Westsächsische Hochschule Zwickau, Germany

**GitHub:** https://github.com/NJ0251

**LinkedIn:** https://www.linkedin.com/in/naitik-jasani/

---

## 📄 Project Status

| Component | Status |
|---|---|
| Core REST API | ✅ Implemented |
| MongoDB Integration | ✅ Locally verified |
| Automated Testing | ✅ 16 tests passing |
| Docker | ✅ Locally verified |
| GitHub Actions | ✅ Configured |
| Railway Deployment | ⚠️ Troubleshooting pending |
| Production Hardening | ⏳ Future work |

**This project is actively maintained as part of my backend
software engineering portfolio.**
