# Frontend

The frontend uses React Router 7 Framework Mode with static pre-rendering. It pre-renders public routes and company/article details from the Django REST API. `/admin`, `/search`, and `/companies/compare` use the generated SPA fallback.

## Development

Use Node.js 20 or newer. Copy `.env.example` to `.env`, set `API_URL` and `DEV_API_TARGET` to the Django origin, then install and run:

```sh
yarn install
yarn dev
```

The development server proxies `/api` and `/media` to `DEV_API_TARGET`.

## Build and deploy

Set `API_URL` to a reachable Django API and `VITE_SITE_URL` to the canonical public site origin, then run:

```sh
yarn typecheck
yarn lint
yarn build
```

The build pre-renders public routes and writes `sitemap.xml` and `robots.txt` to `build/client`. It fails if the API is unavailable. Rebuild and redeploy after publishing a new company or article so its detail page and sitemap entry are generated.

Serve `build/client` with the included `deploy/nginx.conf.example`. The root page is pre-rendered, so non-pre-rendered client routes use `__spa-fallback.html`.
