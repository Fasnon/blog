# blog

## Writeup feed

The blog publishes a small metadata feed at `/blog/writeups.json` for the main site. `npm run build` and `npm run dev` generate `public/writeups.json` from `src/data/writeups.ts`; edit the writeup data rather than the generated JSON. Each entry has a `slug`, `href`, `title`, `excerpt`, `ctf`, `cats`, `datePosted`, and `favourite`. The feed excludes the markdown bodies. A `favourite: true` entry is eligible for the main site's "My Favourites" card.

The production build also writes an `index.html` entry file for each writeup URL, so links from the main site can open directly on GitHub Pages.

## Project setup
```
npm install
```

### Compiles and hot-reloads for development
```
npm run serve
```

### Compiles and minifies for production
```
npm run build
```

### Lints and fixes files
```
npm run lint
```

### Customize configuration
See [Configuration Reference](https://cli.vuejs.org/config/).
