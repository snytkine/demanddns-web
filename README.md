# Demand DNS website

Demand DNS is a DNS server you host on your own network and manage from a clean graphical interface. Perfect for home labs, small businesses, and anyone who wants to control their network's DNS. Improve privacy of your DNS queries by using secure encrypted DNS upstream servers, improve DNS performance by caching DNS response, use DNS block lists for blocking tracking, known malware domains, reduce ads by blocking most known ad servers. Name your devices, see every query, and decide what resolves — without touching a config file.

Website and DNS server download available at https://demanddns.com

Promotional single-page website for Demand DNS, built with React, TypeScript, Vite and three.js.

## Repository

- Web: <https://github.com/snytkine/demanddns-web>
- Git origin: `git@github.com:snytkine/demanddns-web.git`

```sh
git clone git@github.com:snytkine/demanddns-web.git
```

## Develop

```sh
npm install
npm run dev      # local dev server
npm run build    # type-check and build into dist/
npm run preview  # serve the production build
```

## Quality checks

```sh
npm run check          # everything below, as run by the pre-commit hook and the deploy
npm run typecheck      # TypeScript
npm run lint           # ESLint (npm run lint:fix to auto-fix)
npm run format:check   # Prettier (npm run format to rewrite files)
npm run test           # unit tests (npm run test:watch while developing)
npm run test:coverage  # unit tests with the coverage gate
```

A pre-commit hook (Husky, `.husky/pre-commit`) runs `npm run check` and `npm run build`
and rejects the commit if anything fails. It is installed automatically by `npm install`.

Every change must come with unit tests. Coverage must stay at or above 90% for
statements, branches, functions and lines; the build fails below that.
Tests live next to the code as `*.test.ts(x)` and use Vitest with React Testing Library.

## Updating content

| What                                                            | Where                                                                        |
| --------------------------------------------------------------- | ---------------------------------------------------------------------------- |
| Page text (Markdown)                                            | `src/content/*.md`                                                           |
| Home page cards (Markdown)                                      | `src/content/cards/*.md`                                                     |
| App license                                                     | `src/content/app-license.txt`, an unchanged copy of `LICENSE.txt` of the app |
| Footer links, navigation items, site name, copyright start year | `src/config/site.ts`                                                         |
| Home animation speed, traffic frequency, duration               | `src/config/animation.ts`                                                    |

## Deployment

`.github/workflows/deploy.yml` runs the quality checks, then builds and deploys to
GitHub Pages on every push to `main` (direct commits and merges). It can also be
re-run from the Actions tab, but both jobs are guarded to run only on `main`. A failing
check blocks the deployment. Day-to-day work happens on `develop`.

This is the only workflow. Nothing runs on GitHub for `develop` or for pull requests; the
pre-commit hook is what checks work on `develop`.

One-time setup in the GitHub repository: **Settings → Pages → Source: GitHub Actions**.

### URLs and deep links

Pages have plain URLs such as `/features` (React Router's `BrowserRouter`, no `#`). GitHub
Pages only serves files that exist, so these things make direct links work:

- The build writes an HTML file for every page, such as `features.html`, which Pages serves for
  `/features` with status 200. Each has its own title, description and canonical address.
- For any other address Pages serves `404.html`, with status 404. The app starts and shows its own
  "Page not found" screen.
- Assets are loaded from absolute URLs, which a deep link needs. The deploy workflow gets
  the site's path from `actions/configure-pages` and passes it to the build as `BASE_PATH`
  (`/<repository>` for a project site, empty on a custom domain; see `build/base.ts`).
  Locally it defaults to `/`.

`public/.nojekyll` stops Pages from running Jekyll over the build.

### Search engines

`src/config/pages.ts` lists every page with its title and description. From it `build/seo.ts` makes the
HTML files above and `/sitemap.xml`. **Add a new page to that list as well as to the routes in
`src/App.tsx`**; a test fails when they differ. `public/robots.txt` lets every search engine in and points
to the sitemap.

A page marked `comingSoon` in that list stays out of the sitemap. When its text no longer says "coming
soon", a test fails until the mark is removed.

The date of a page in the sitemap is the last commit of its text, so the deploy workflow checks out the
whole history. Release notes have no date, because their text comes from GitHub.

After the first deployment, submit `https://demanddns.com/sitemap.xml` once in Google Search Console and in
Bing Webmaster Tools.

### Google Analytics

The site reports page views and visitors to Google Analytics 4. The deploy workflow passes the
repository variable `GA_MEASUREMENT_ID` (Settings → Secrets and variables → Actions → **Variables**;
the `G-…` ID, which is public) to the build as `VITE_GA_MEASUREMENT_ID`.

- Analytics only runs in a production build with a valid ID. The dev server, the tests and a build
  without the variable send nothing to Google. Visitors whose browser sends Global Privacy Control
  never load it (`src/config/analytics.ts`).
- The site is a single-page app, so `usePageViews` (called from `PageTransition`) sends a `page_view`
  once a new page is on screen. Only the path is sent: a documentation topic (`#…`) or a search
  (`?q=…`) is not a new page view and never reaches Google.
- In the GA admin, under the web stream's _Enhanced measurement → Page views → Advanced_, turn
  **off** "Page changes based on browser history events", or every page is counted twice. Turn
  _Site search_ off too: the docs search sends nothing for it.
- What is collected and how to opt out is on the Privacy page (`src/content/privacy.md`).
