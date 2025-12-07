# Pento Drawing & Animation App

A PWA-friendly drawing and animation tool with layers, frames, onion skinning, GIF export, and offline support. Built with vanilla HTML/CSS/JS and Firebase Hosting.

## Features

- Pen/brush/eraser with pressure support and bucket fill
- Shapes: rectangle, circle, line (shape tool + Ctrl+R/C/L shortcuts)
- Layers: add, duplicate, toggle visibility
- Frames and animation playback with onion skin
- Exports: PNG (current), ZIP (all frames + optional layers), GIF (transparent/white)
- Keyboard shortcuts: P/B/E/F/C/S, Ctrl+R/C/L for shapes, Space play/pause, T/R/Esc for UI
- PWA: manifest + service worker for offline

## Getting Started

1. Clone the repo and install Firebase CLI if deploying:
   ```bash
   git clone <your-repo-url>
   cd drawing-app
   npm install -g firebase-tools
   ```
2. Run locally with a static server (needed for service worker):
   ```bash
   npx serve .
   ```
   or use any static server you prefer.
3. Deploy to Firebase Hosting:
   ```bash
   firebase login
   firebase init hosting   # choose existing project or create new
   firebase deploy
   ```

## Project Structure

- `index.html` – UI layout and modals
- `styles.css` – Styling
- `app.js` – Application logic (drawing, layers, frames, downloads, shortcuts)
- `service-worker.js` – Cache-first offline support
- `manifest.json` – PWA metadata
- `firebase.json` – Firebase Hosting config
- `404.html` – Custom 404 fallback

## Assets

- `Pento Logo.png` – App icon / favicon

---

## Project Structure (current)

This can vary, and may change in the future, this is merely in its current state.

```
Pento Draw/
├── public
│   └── images/
│		└── logo.png
├── .firebaserc
├── .gitignore
├── 404.html            #  404 page
├── app.js
├── firebase.json
├── index.html
├── LICENSE
├── manifest.json
├── README.md
├── service-worker.js
└── styles.css
```

---

## License

MIT License (see `LICENSE`).
