# Project facts

- Runtime: Node 22.23.4 or later. The deployment uses Node 24.
- Package manager: npm.
- Framework: Astro 7, static output, no server and no content editor.
- `npm run dev`: http://localhost:4321/amine-portfolio.
- `npm test`: unit tests in `tests`, with the Node test runner.
- `npm run build`: static site in `dist`, with base path `/amine-portfolio`.
- `npm run preview`: serves `dist`.
- Deployment: `.github/workflows/deploy.yml` publishes `main` to GitHub Pages.
- Content: `src/content/works`, `src/content/photos`, and `src/content/trajet.yaml`. The schema is `src/content.config.ts`. Images are in `src/assets`.
- `Photographie`, `Peintures`, and `mockup` are local source folders and are not in Git.
