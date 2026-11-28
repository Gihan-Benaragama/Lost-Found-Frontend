# Campus Lost & Found: Frontend

[![CI](https://github.com/Gihan-Benaragama/Lost-Found-Frontend/actions/workflows/ci.yml/badge.svg)](https://github.com/Gihan-Benaragama/Lost-Found-Frontend/actions/workflows/ci.yml)
[![Live demo](https://img.shields.io/badge/live%20demo-online-1b8a5a)](https://lost-found-frontend-1eys.onrender.com)

React single-page app for [Campus Lost & Found](https://github.com/Gihan-Benaragama/Lost-Found), a platform where students report lost and found items, get automatic match suggestions, and recover items through a verified claim process.

**Live demo:** https://lost-found-frontend-1eys.onrender.com

The project overview, screenshots, architecture and engineering decisions are in the [main repository](https://github.com/Gihan-Benaragama/Lost-Found).

## Highlights

- Responsive interface with a custom design system (Tailwind CSS), keyboard focus states, labelled form fields, and reduced-motion support
- JWT login with automatic silent token refresh (one shared refresh for many failed requests)
- Live notifications over STOMP WebSocket, with automatic reconnect
- Leaflet map: pick a location, browse pins, and see an item’s place
- Search filters stored in the URL, so a filtered view can be shared or bookmarked
- Photos are shrunk in the browser before upload, which also fixes sideways photos and removes GPS data from camera photos
- Private claim-proof photos are loaded with the user’s token

## Tech stack

React, Vite, Tailwind CSS, React Router, Axios, Leaflet, @stomp/stompjs

## Run it locally

You need Node.js 22 or newer and the [backend](https://github.com/Gihan-Benaragama/Lost-Found) running on port 8080.

```bash
npm install
npm run dev
```

Open http://localhost:5173.

## Configuration

| Variable | Purpose |
|---|---|
| `VITE_API_URL` | Address of the backend, for example `https://your-api.onrender.com`. No trailing slash and no `/api`. Defaults to `http://localhost:8080`. |

Vite reads this value only while building, so change it before running `npm run build`.

## Deploy

The site is a static build hosted on Render:

- Build command: `npm ci && npm run build`
- Publish directory: `dist`
- Environment variable: `VITE_API_URL`
- Rewrite rule: `/*` to `/index.html`, so refreshing a page such as `/items` works
