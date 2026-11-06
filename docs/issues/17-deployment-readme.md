# 17 — Deployment and README

Status: in progress · Area: infra · Blocked by: all · Plan: Task 17

## Goal
The API runs on a free-tier host, and anyone can set up and run the project from the README.

## Scope
- Free-tier deploy config for the API (Render `render.yaml` or Fly equivalent): Postgres, `alembic upgrade head` at start, env vars from `.env.example`.
- README: local setup (`uv`, `docker compose up`, `python -m app.seed`, `npx expo start`), environment variables, how to run tests.
- Manual end-to-end check with two phones: create → pickup → departure date passes → arrival → handover.

## Acceptance criteria
- [ ] The deployed API answers `/health`.
- [ ] A new developer can follow the README to a running app.
- [ ] The end-to-end journey completes; the result is noted in the README or PR description.

## Out of scope
Store builds.
