# GeoArt Construction

Five Georgian pages built with Next.js App Router, TypeScript and Tailwind CSS.

## Run

```sh
npm install
npm run dev
npm run build
npm start
npm run lint
npm run test:e2e
```

Set `SITE_URL` to the actual public website origin before deploying. Without configuration, metadata, robots and sitemap use `http://localhost:3000`. The email domain is not used as the website domain.

## Brand and assets

The user-supplied original logo is stored at `public/brand/geoart-original.jpg`. `public/brand/geoart-logo.png` crops only empty outside margins, retaining the complete artwork, lettering, colors and aspect ratio. Both header and footer use it via `next/image`. The graphite/orange palette follows the supplied logo and brief. Orange buttons use dark graphite text for readable contrast.

Photos are illustrative stock architecture images, explicitly captioned on the site; they do not represent GeoArt projects.

- `public/images/architecture.jpg`: https://images.unsplash.com/photo-1600585154340-be6161a56a0c
- `public/images/structure.jpg`: https://images.unsplash.com/photo-1486406146926-c627a92ad1ab
- Local Noto Sans Georgian font from Google Fonts (SIL Open Font License).

No database, admin panel or contact form is required.
# GeoArt
