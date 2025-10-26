# Distributed File Sharing & Storage System (Starter)

This is a starter VS Code project for a **mini Dropbox-like system**.
It contains two Node.js microservices (auth-service, file-service), a simple worker, Redis, Postgres, and MinIO config wired via Docker Compose.
Start here to expand functionality (thumbnails, queues, monitoring).

## Quick start (Docker required)

1. Copy `.env.example` to `.env` and edit if needed.
2. From repository root run:
   ```bash
   docker-compose up --build
   ```
3. Auth service will be on: http://localhost:4000
   File service will be on: http://localhost:5000
   MinIO console: http://localhost:9001 (access_key=minio, secret=minio123)

## What's included
- `auth-service/` - register/login using Postgres + JWT
- `file-service/` - upload metadata and proxy upload to MinIO (presigned URLs)
- `worker/` - placeholder for background jobs (thumbnails, virus-scan)
- `docker-compose.yml` - brings up Postgres, Redis, MinIO, services

This is a starter kit — implement features incrementally:
- Add Redis caching, message queue, background thumbnail worker
- Add tracing, Prometheus metrics, rate-limiting
- Add frontend client (React) to upload/download files

