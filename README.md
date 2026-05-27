# High-Scale URL Shortener (System Design Implementation)

A production-grade, horizontally scalable URL shortener API built to handle millions of concurrent read/write operations. 

This project was engineered to solve classic distributed system challenges, including ID collision prevention, ultra-low latency read caching, and distributed rate limiting.

## 🚀 Features & Architecture

* **Stateless Horizontal Scaling:** Uses an atomic `INCR` counter in Redis to guarantee zero ID collisions across multiple Node.js instances.
* **Compact Base62 Encoding:** Converts base-10 integers into short, 5-7 character alphanumeric strings (e.g., `cb1gZ`).
* **Ultra-Low Latency Caching:** Implements an $O(1)$ read-through cache using Redis, bypassing the database for frequently accessed URLs.
* **Optimized Storage:** Utilizes MongoDB with a **Hashed Index** on the `shortId` field to guarantee rapid lookups during cache misses.
* **Distributed Rate Limiting:** Redis-backed rate limiting ensures that API limits are enforced globally across all server instances, mitigating DDoS and spam attacks.
* **Production Hardened:** Protected with Helmet.js security headers and a centralized global error handler to prevent unhandled process crashes.

## 🛠️ Tech Stack

* **Runtime:** Node.js
* **Framework:** Express.js
* **Language:** TypeScript
* **Database:** MongoDB (Mongoose)
* **Cache & Memory Store:** Redis
* **Security:** Helmet, Express Rate Limit (Redis Store)

## 📦 Getting Started

### Prerequisites
* Node.js (v18+)
* A MongoDB connection string
* A Redis server (Local or Cloud)

### Installation

1. Clone the repository:
   ```bash
   git clone [https://github.com/yourusername/scalable-url-shortener.git](https://github.com/yourusername/scalable-url-shortener.git)
   cd scalable-url-shortener
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Environment Setup

Create a `.env` file in the root directory and configure your variables:

```env
PORT=5000
MONGO_URI="mongodb+srv://<user>:<password>@cluster.mongodb.net/url-shortener"
REDIS_URL="redis://default:<password>@your-redis-cloud-url:12553"
```

4. Running the Server

Build and run the server:

```bash
npm run build
npm run start
```

For development with hot-reloading, use `npm run dev`.

---

## 📡 API Reference

### 1. Create a Short URL

Generates a unique, Base62 encoded short link and caches it instantly.

- **Endpoint:** `POST /api/shorten`
- **Headers:** `Content-Type: application/json`
- **Body:**

```json
{
  "originalUrl": "https://www.example.com/very/long/article/path"
}
```

- **Success Response (201 Created):**

```json
{
  "shortUrl": "http://short.ly/cb1ha",
  "originalUrl": "https://www.example.com/very/long/article/path"
}
```

### 2. Redirect to Original URL

Ultra-fast read endpoint that checks the Redis cache before querying MongoDB.

- **Endpoint:** `GET /:shortId`
- **Success Response (302 Redirect):** Instantly redirects the client to the `originalUrl`.
- **Error Response (404 Not Found):** Returns if the ID does not exist in the cache or database.

---

## 🧠 System Design Flow

1. Client requests a short URL.
2. Node asks Redis for a globally unique, atomic integer (`INCR`).
3. Node encodes the integer into **Base62**.
4. Node saves the mapping to **MongoDB** and pre-caches the URL in **Redis** with a **24-hour TTL**.
5. When a user clicks the short link, Node queries **Redis**.
6. On a **cache hit**, the redirect happens in **< 5ms**. On a **miss**, it fetches from MongoDB, updates the cache, and redirects.


   