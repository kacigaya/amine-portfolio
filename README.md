# Amine Sekhane, portfolio

A static Astro site. Nine photographs each hide a painting, and the visitor brushes over the photograph to uncover it.

## Run it

```sh
npm install
npm run dev
```

Open http://localhost:4321/amine-portfolio.

## Publish on GitHub Pages

1. In the repository settings, open Pages and set the source to GitHub Actions.
2. Push to `main`.

The site is then at https://kacigaya.github.io/amine-portfolio/.

If you add a custom domain, change `site` and remove `base` in `astro.config.mjs`.

## Change the content

Each item is one text file in `src/content`, and its image is in `src/assets`. The build stops with an error if a field is missing or wrong.

To add a painting, put the image in `src/assets/works/my-painting/image.jpg`, then create `src/content/works/my-painting.yaml`:

```yaml
title: Good morning world
kind: painting
image: ../../assets/works/my-painting/image.jpg
alt: Description of the image, for people who cannot see it.
medium: Oil on canvas, 60 × 50 cm
text: Optional text by the artist.
```

- `kind` is `painting` (hung from a nail), `drawing` (pinned), or `digital` (shown on a screen, also in the digital art section).
- `text` appears in the large view, and on a sticky note if the painting is a stop.
- Photographs are in `src/content/photos`. With `unpainted: true`, a photograph also appears in the "Photographs" strip.
- To remove an item, delete its text file and its image folder.
- `src/content/trajet.yaml` lists the stops of the metro line, in order. The line holds 2 to 9 stops, because a longer line does not fit beside the page on a laptop.
- In a stop, `colour` is one of the names in `src/lib/wall.js`, and `stroke` is the first brush stroke, as x,y points between 0 and 1.

The gallery sorts itself from the darkest image to the brightest. The page picks the layout of each stop from the shape of its painting.
