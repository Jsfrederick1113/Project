# Deploying to Render

This app is configured for Render with a persistent disk for form submissions.

## What is configured

- [`render.yaml`](./render.yaml) defines a Node web service.
- Render mounts a persistent disk at `/var/data`.
- The app writes submissions to the directory set by `DATA_DIR`.
- If `DATA_DIR` is not set, the app falls back to the local `data` directory for local development.

## Deploy steps

1. Push this project to GitHub, GitLab, or Bitbucket.
2. In Render, create a new Blueprint instance from the repo.
3. Review the generated service settings and deploy.
4. After the deploy completes, open the service URL and verify `/health`.

## Important notes

- Persistent disks are only available on paid Render web services, which is why the Blueprint uses the `starter` plan.
- Because the service uses a persistent disk, redeploys are not zero-downtime on Render.
- This app stores submission data in a JSON file. That is acceptable for a small single-instance deployment, but it is not a replacement for a real database if traffic or concurrency increases.
