# UNMASKED article exports

This folder contains two independent versions of **“When the Advocate Becomes
the Gatekeeper.”**

## React + Vite

```bash
cd react-vite
npm install
npm run dev
```

To build for GitHub Pages:

```bash
npm run build
```

Upload the contents of `dist/` to GitHub Pages, or use a GitHub Actions workflow that publishes the Vite build. The Vite configuration uses relative asset paths, so it works from a repository subpath.

## Standalone HTML/CSS/JavaScript

Upload everything inside `standalone/` to a GitHub repository. GitHub Pages can serve it directly without a build step.

For local testing, use a small static server because the JavaScript uses ES modules:

```bash
cd standalone
python3 -m http.server 8000
```

Then open `http://localhost:8000`.

The related Fawning for Recognition article opens in a new tab from its
published GitHub Pages URL.

Each version includes the three article photos. They are stored under
`react-vite/public/assets/` for the Vite project and `standalone/assets/` for
the plain HTML version.
