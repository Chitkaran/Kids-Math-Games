# Math Tug of War

A kid-friendly math arcade featuring 2-player head-to-head battle games and solo math mini-games built with React, TypeScript, Vite, and Tailwind CSS.

## Local Development

```bash
npm install
npm run dev
```

Build for production:

```bash
npm run build
```

## Deploy to Render (from GitHub)

This project is a 100% client-side static React app and requires **no environment variables** on Render.

### Option A: Automatic Setup with Render Blueprint (`render.yaml`)

1. Push this project to a GitHub repository.
2. Log in to [Render](https://dashboard.render.com).
3. Click **New +** -> **Blueprint**.
4. Connect your GitHub account and select your repository.
5. Render will detect `render.yaml` automatically — click **Apply** to deploy.

### Option B: Manual Static Site Setup

1. Push this project to GitHub.
2. In Render, click **New +** -> **Static Site**.
3. Connect your repository and enter:
   - **Build Command:** `npm install && npm run build`
   - **Publish Directory:** `dist`
4. Click **Create Static Site**.
