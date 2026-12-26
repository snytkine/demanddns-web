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

A pre-commit hook (Husky, `.husky/pre-commit`) runs `npm run check` and `npm run build:static`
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

## PDF manual

`public/demanddns-manual.pdf` is the whole documentation as one file, with a cover, a table of contents with page
numbers and links, and bookmarks. The site serves it at `/demanddns-manual.pdf`, and the documentation page links to it.

```sh
npx playwright install chromium   # once on every computer that commits changes of the documentation
npm run docs:pdf                  # makes the file again
```

- The pre-commit hook makes it again and adds it to the commit when the commit changes the documentation, a
  screenshot or the code of the manual (`SOURCES` in `build/manual.ts`). Other commits leave it alone. It stops when one of
  those files has changes that are not in the commit, as they would be in the manual.
- The deploy workflow makes no PDF: it publishes the committed file. A test fails when its headings are not those of
  the documentation.
- `src/components/ManualDocument.tsx` and `src/styles/manual.css` are its layout, `src/config/manual.ts` its title.
  `build/printer.ts` prints it with Chromium through Playwright, and `build/manual.ts` prints it twice: the first print
  tells on which page every section starts.

## Deployment

`.github/workflows/deploy.yml` runs the quality checks, then builds and deploys to
GitHub Pages on every push to `main` (direct commits and merges). It can also be
re-run from the Actions tab, but both jobs are guarded to run only on `main`. A failing
check blocks the deployment. Day-to-day work happens on `develop`.

`.github/workflows/release-published.yml` starts that workflow when a release of the app is published, edited,
unpublished or deleted in this repository; see _Release notes and downloads_ below. Nothing runs on GitHub for
`develop` or for pull requests; the pre-commit hook is what checks work on `develop`.

One-time setup in the GitHub repository: **Settings → Pages → Source: GitHub Actions**.

### URLs and deep links

Pages have plain URLs such as `/features` (React Router's `BrowserRouter`, no `#`). GitHub
Pages only serves files that exist, so these things make direct links work:

- `npm run prerender` writes an HTML file for every page, such as `features.html`, which Pages serves for
  `/features` with status 200. A folder with the same name, such as `documentation/`, does not get in the way.
- For any other address Pages serves `404.html`, with status 404. The app starts and shows its own
  "Page not found" screen.
- Assets are loaded from absolute URLs, which a deep link needs. The deploy workflow gets
  the site's path from `actions/configure-pages` and passes it to the build as `BASE_PATH`
  (`/<repository>` for a project site, empty on a custom domain; see `build/base.ts`).
  Locally it defaults to `/`.

`public/.nojekyll` stops Pages from running Jekyll over the build.

### Static pages

The deploy workflow builds the app (`npm run build`) and then writes the static pages (`npm run prerender`):
every page as an HTML file with its full text, so search engines and visitors without JavaScript can read it.
In the browser React takes the HTML over ("hydration") and the site works as a single-page app from then on.

To make and look at the same files on your computer:

```bash
npm run build:static   # npm run build, then npm run prerender; the files are in dist/
npm run preview        # serves dist/, at http://localhost:4173
```

`npm run preview` shows the home page for an unknown address where GitHub Pages answers with `404.html`. The
pre-commit hook makes the static pages too, so a page that cannot be made stops the commit.

- `build/prerender.ts` builds `src/entry-server.tsx` for Node and renders each page with it; `build/seo.ts`
  adds the title, description, canonical address and link preview.
- `src/config/pages.ts` lists every page. **Add a new page to that list as well as to the routes in
  `src/App.tsx`**; a test fails when they differ.
- A new documentation topic is a file in `src/content/documentation` and a line in `descriptions` in
  `src/config/documentation.ts`. Its page, `/documentation/<id>`, and its sitemap entry follow from that.
  Old addresses, `/documentation#<id>`, open the new page (`src/lib/startup.ts`).
- The first render in the browser must equal the static HTML. Show what only the browser knows, such as the
  size of the window, with CSS or once `useHydrated()` is true. `src/entry-server.test.tsx` checks every page.

### Release notes and downloads

`npm run prerender` asks GitHub for the published releases of this repository and writes them into the pages:
the notes of the newest 10 on `/release-notes`, and links straight to the newest installers on `/download`.

- A deployment stops when GitHub does not answer, and the site stays as it was. On your computer the pages are
  then made without the releases, with a warning.
- In the browser the pages ask GitHub once more and show a newer release if there is one, for the minutes a
  deployment takes or when one failed.
- **To rebuild by hand:** Actions → _Deploy to GitHub Pages_ → _Run workflow_ on `main`, or
  `gh workflow run deploy.yml --repo snytkine/demanddns-web --ref main`. That is needed after adding a file to
  a release that is already published, which GitHub does not count as a change of the release.

### Search engines

`/sitemap.xml` lists the pages of `src/config/pages.ts`, and `public/robots.txt` lets every search engine in
and points to it. The date of a page is the last commit of its text, so the deploy workflow checks out the
whole history. Download and Release notes have the date of the newest release if that is later. A page marked `comingSoon`
stays out of the sitemap; when its text no longer says "coming soon", a test fails until the mark is removed.

Submit `https://demanddns.com/sitemap.xml` once in Google Search Console and in Bing Webmaster Tools.

`public/google2d498fac98535128.html` proves to Google Search Console who owns the site. Keep it, unchanged: Google
checks it again from time to time, and the site loses its verification when the file is gone.

Links to the site show `public/og-image.png` (1200 × 630) in chat apps and social networks. It is made from
`build/og-image.svg`: open that file in a browser at its own size, take a screenshot and save it under the
same name. Those services keep a copy, so a new picture can take days to appear.

### Google Analytics

The site reports page views and visitors to Google Analytics 4. The deploy workflow passes the
repository variable `GA_MEASUREMENT_ID` (Settings → Secrets and variables → Actions → **Variables**;
the `G-…` ID, which is public) to the build as `VITE_GA_MEASUREMENT_ID`.

- Analytics only runs in a production build with a valid ID. The dev server, the tests and a build
  without the variable send nothing to Google. Visitors whose browser sends Global Privacy Control
  never load it (`src/config/analytics.ts`).
- The site is a single-page app, so `usePageViews` (called from `PageTransition`) sends a `page_view`
  once a new page or documentation topic is on screen. Only the path is sent: a search
  (`?q=…`) is not a new page view and never reaches Google.
- In the GA admin, under the web stream's _Enhanced measurement → Page views → Advanced_, turn
  **off** "Page changes based on browser history events", or every page is counted twice. Turn
  _Site search_ off too: the docs search sends nothing for it.
- What is collected and how to opt out is on the Privacy page (`src/content/privacy.md`).
