# A Little Garden for Pricy

A React and Vite experience with the original apology homepage, a selectable 3D botanical gallery, and a surprise reveal of the bundled PRICY typography portrait. The artwork is stored locally, revealed on demand, and can be downloaded as a high-resolution PNG.

## Run locally

```sh
npm install
npm run dev
```

Open the local URL printed by Vite. Accept the apology to open the flower selector, choose a flower, and use **NEXT PAGE** to reach the portrait reveal. Select **Surprise** to reveal the artwork and **Download** to save it. Use `npm run build` to create the production site in `dist`.

## Deploy with Netlify

Connect this repository to Netlify. The included `netlify.toml` runs `npm run build` and publishes `dist`.
