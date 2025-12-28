# micro-proxy

[![Node.js](https://img.shields.io/badge/node-%3E=18-green.svg)](https://nodejs.org/)
[![Docker](https://img.shields.io/badge/docker-%2300A71D.svg?style=flat&logo=docker&logoColor=white)](https://www.docker.com/)

## Description

micro-proxy is a lightweight Node.js HTTP proxy server that provides secure, authenticated access to a target backend service. It enforces Bearer token authentication, logs incoming requests with masked tokens, enables CORS for all origins, and forwards requests to a configurable target URL. Ideal for securely exposing internal services like LLM endpoints behind a simple authentication layer.

## Features

- Bearer token authentication (server exits if `AUTH_TOKEN` missing)
- Request logging: timestamp, client IP, method, masked token
- CORS headers: `Access-Control-Allow-Origin: *`, supports GET, POST, OPTIONS
- Configurable target URL, listen port, and bind IP
- Proxy error handling with JSON responses
- Lightweight: single dependency (`http-proxy`)
- Dockerized with production-optimized Dockerfile and docker-compose support

## Prerequisites

- Node.js >= 18
- npm (for local development)
- Docker and Docker Compose (recommended for production)

## Quick Start

### Local Installation

1. Copy `.env.example` to `.env` and edit values:
   ```
   AUTH_TOKEN=your-secure-token-here
   TARGET_URL=http://localhost:your-backend-port
   LISTEN_PORT=3000
   LISTEN_IP=0.0.0.0
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the proxy:
   ```bash
   node index.js
   ```

Server logs: `Proxy bridge established. Listening on http://0.0.0.0:3000.`

### Docker

1. Copy and configure `.env` as above.
2. Build and run:
   ```bash
   docker-compose up -d --build
   ```

Access at `http://localhost:3000`.

## Configuration

Required environment variables (see `.env.example`):

| Variable      | Description                                      | Example Value                          | Required |
|---------------|--------------------------------------------------|----------------------------------------|----------|
| `AUTH_TOKEN`  | Bearer token for request authentication          | `ace36fb4190a6774474c1314ba03352d...` | Yes     |
| `TARGET_URL`  | Destination URL to proxy requests to             | `http://host.docker.internal:12434`    | Yes     |
| `LISTEN_PORT` | Port for the proxy server to listen on           | `3000`                                 | No      |
| `LISTEN_IP`   | IP address to bind (e.g., `0.0.0.0` for all)     | `0.0.0.0`                              | No      |

## Usage Examples

Proxy a POST request (e.g., to an LLM endpoint):

```bash
curl -H "Authorization: Bearer $AUTH_TOKEN" \
     -H "Content-Type: application/json" \
     -X POST http://localhost:3000/v1/chat/completions \
     -d '{
       "model": "gpt-4",
       "messages": [{ "role": "user", "content": "Hello!" }]
     }'
```

- Logs example: `2025-12-28T21:01:56.233Z - 127.0.0.1 - POST - ace36fb4190a...`
- Unauthorized: `401 { "error": "Invalid or missing authorization token" }`

## Development

- Install: `npm install`
- Run: `node index.js`
- Logs requests and errors to console.
- No dev scripts; extend `package.json` as needed.

## Architecture

```
Client ──(HTTPS/HTTP + Bearer Token)──> micro-proxy (Node.js + http-proxy)
  │
  └─(log, CORS, auth)──> TARGET_URL (e.g., LLM service)
```

- **Auth**: Validates `Authorization: Bearer $AUTH_TOKEN`
- **Proxy**: Forwards via `http-proxy.createProxyServer`
- **Single file**: `index.js` (~50 lines)

## Contributing

1. Fork the repo.
2. Create your feature branch (`git checkout -b feature/AmazingFeature`).
3. Commit changes (`git commit -m 'Add some AmazingFeature'`).
4. Push (`git push origin feature/AmazingFeature`).
5. Open a Pull Request.

## License

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE.md)

This project is licensed under the [MIT License](LICENSE.md).
