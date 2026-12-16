# Product Listing

A responsive storefront built with Next.js App Router, React, TypeScript and Tailwind CSS. Products come directly from the [Fake Store API](https://fakestoreapi.com/) in the browser.

## Getting started

Use Node.js 22.13 or later in the 22.x series with npm. Development used Node.js 22.19.0 and npm 10.9.3. The browser needs internet access and support for `IntersectionObserver` and `ResizeObserver`. No API key or environment file is required.

From the project root, run

```sh
npm ci
npm run dev
```

Open [localhost:3000](http://localhost:3000) or the local URL printed by Next.js.

## Features

- Browse product cards with an image, title, USD price, rating and review count. **Add to Cart** is a disabled placeholder.
- Select a category or use **Clear Filters** to reset the list without reloading the page.
- Scroll to reveal products in batches of eight or activate **Load more products**.
- See a full-width promotional banner after two complete product rows.
- Retry failed product requests. The page also handles loading, empty results and the end of the list.

## Architecture

| Module | Responsibility |
| --- | --- |
| [Page](src/app/page.tsx) | Renders the page heading and mounts the listing. |
| [ProductListing](src/components/ProductListing.tsx) | Owns request state, category selection and the visible product count. |
| [Product service](src/services/products.ts) | Fetches products and categories, checks HTTP responses and deduplicates products by ID. |
| [CategoryFilter](src/components/CategoryFilter.tsx) | Displays the controlled dropdown, reset button and result count. |
| [useInfiniteScroll](src/hooks/useInfiniteScroll.ts) | Observes the load button’s container and triggers the next batch. |
| [ProductGrid](src/components/ProductGrid.tsx) | Measures CSS columns and places configured content among [product cards](src/components/ProductCard.tsx). |
| [RichContent](src/components/RichContent.tsx) | Maps each supported content type to a component with matching props. |

### Client-side fetching and progressive rendering

`ProductListing` uses `"use client"`, React effects and native `fetch`. The browser contacts Fake Store directly. You can inspect the requests in **DevTools → Network → Fetch/XHR**.

| Trigger | Request | Result |
| --- | --- | --- |
| Initial mount | `GET /products?limit=8` | Displays up to eight unique products. |
| Initial mount, in parallel | `GET /products/categories` | Makes categories outside the first batch selectable. |
| Scrolling or clicking Load more while the list is partial | `GET /products?limit=16`, then `?limit=24`, etc. | Increases the limit by eight until a response is shorter than the requested limit. |
| Selecting a category while the list is partial | `GET /products` | Replaces the partial list with the deduplicated catalogue. |
| Scrolling or filtering after the catalogue is complete | None | Uses the catalogue already in memory. |

The service checks the response length **before** removing duplicate IDs. This prevents duplicates from prematurely ending pagination. Each fetch effect aborts its request during cleanup and ignores aborted results.

The listing filters first, then renders `filteredProducts.slice(0, visibleCount)`. Changing or clearing a filter resets the limit to eight. Each batch waits for a new scroll or a click on the load button. The observer uses a 100-pixel bottom margin and disconnects during cleanup. The button remains available when the page is too short to scroll.

## Configuring rich content

Edit [src/config/richContent.ts](src/config/richContent.ts). The current entry is

```ts
{
  id: "discover",
  type: "promoBanner",
  afterRow: 2,
  props: {
    title: "Discover more products",
    description: "Explore fashion, jewelry and electronics in one place.",
  },
}
```

Use a unique `id` and a positive, one-based `afterRow`. To move the banner after the first row, change only `afterRow` to `1`.

A `ResizeObserver` reads the grid’s computed column tracks. The grid inserts content after `afterRow × column count` visible products. It skips the entry until enough products are visible. Rich content spans the grid and does not count toward product batches.

| Layout | Columns | Default banner position |
| --- | ---: | --- |
| Mobile | 2 | After product 4 |
| Tablet | 3 | After product 6 |
| Desktop | 4 | After product 8 |

### Adding a component type

1. Create a component and export its props interface, following [PromoBanner](src/components/PromoBanner.tsx).
2. In [RichContent.tsx](src/components/RichContent.tsx), add the type key and props interface to `PropsByType`. Register the component under the same key in `registry`.
3. Add an entry to the configuration with the new type and its props. TypeScript checks the props against the chosen type. The grid placement logic stays unchanged.

## Validation

Run these commands from the project root.

```sh
npm run lint
npx tsc --noEmit --incremental false
npm run build
```

After a successful build, run `npm start` to serve it locally. Stop the development server first if it occupies the same port.

For a quick browser check, select a category before scrolling, clear it, then scroll to the end. Verify that products do not repeat and the banner appears once. Resize across the three layouts and select a category with fewer than two rows to confirm the banner disappears.

## AI tools used

OpenAI Codex assisted with planning, implementation, PR review, debugging and documentation. Codex also ran lint, TypeScript and production build checks and used Playwright with Chrome for browser verification. The browser checks were run outside the project and are not included as a test suite.

## Known limitations

- Fake Store returned the first page again for both `offset` and `page` queries during testing. Increasing the limit downloads earlier products again. An exact multiple of eight requires one more request to detect the end.
- If the category request fails, the dropdown falls back to categories in loaded products. Some options may be missing until the full catalogue arrives.
- The service checks the response array but does not validate every product field. Malformed records, including missing ratings, can cause rendering errors.

## Production improvements

For a larger catalogue, use an API with server-side category filtering and cursor pagination. Validate product records at the service boundary and provide fallbacks for missing ratings and broken images. Add repeatable browser tests for retries, duplicate IDs, filter resets and banner placement across breakpoints.
