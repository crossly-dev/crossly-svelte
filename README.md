<p align="center">
  <a href="https://crossly.net"><img src="https://crossly.net/logo.png" alt="Crossly" height="64"></a>
</p>
<h1 align="center">@crossly/svelte</h1>
<p align="center">Svelte 5 components for the Crossly embeddable storefront: catalog, buy button and Vault Markets widgets for your reselling inventory.</p>
<p align="center">
  <a href="https://crossly.net"><img src="https://raw.githubusercontent.com/crossly-dev/.github/main/badges/official-sdk.svg" alt="Official Crossly SDK" height="28"></a><br>
  <a href="https://www.npmjs.com/package/@crossly/svelte"><img src="https://img.shields.io/npm/v/@crossly/svelte" alt="npm"></a>
  <a href="https://www.npmjs.com/package/@crossly/svelte"><img src="https://img.shields.io/npm/dm/@crossly/svelte" alt="npm downloads"></a>
  <a href="https://github.com/crossly-dev/crossly-svelte/actions/workflows/ci.yml"><img src="https://github.com/crossly-dev/crossly-svelte/actions/workflows/ci.yml/badge.svg" alt="CI"></a>
  <a href="https://github.com/crossly-dev/crossly-svelte#compatibility"><img src="https://img.shields.io/badge/svelte-5-ff3e00" alt="Svelte 5"></a>
  <a href="https://github.com/crossly-dev/crossly-svelte/blob/main/LICENSE"><img src="https://img.shields.io/github/license/crossly-dev/crossly-svelte" alt="License"></a>
</p>
<p align="center">
  <a href="https://crossly.net/docs">Docs</a> ·
  <a href="https://crossly.net/docs/ref-embeds">Guide</a> ·
  <a href="https://crossly.net/register">Free account</a> ·
  <a href="https://github.com/crossly-dev">All Crossly repos</a>
</p>

## Quick start

### Install

```bash
npm install @crossly/svelte
# pnpm add @crossly/svelte · yarn add @crossly/svelte · bun add @crossly/svelte
```

`svelte` 5 is a peer dependency. `@crossly/embed` is installed with this package (see
[Why `@crossly/embed` is a dependency](#why-crosslyembed-is-a-dependency)).

### Use it

Mint a publishable key in **Crossly → Settings → API & developers → Embed keys**.

```svelte
<!-- src/routes/+layout.svelte -->
<script lang="ts">
  import { CrosslyProvider } from '@crossly/svelte';
  import { PUBLIC_CROSSLY_PK } from '$env/static/public';
  let { children } = $props();
</script>

<CrosslyProvider pk={PUBLIC_CROSSLY_PK}>
  {@render children()}
</CrosslyProvider>
```

```svelte
<!-- src/routes/+page.svelte -->
<script lang="ts">
  import { BuyButton, Catalog } from '@crossly/svelte';
</script>

<Catalog
  limit={24}
  onloaded={({ listings }) => console.log(`${listings.length} listings`)}
  onerror={({ message }) => console.warn(message)}
>
  {#snippet fallback()}<p>Loading the shop…</p>{/snippet}
</Catalog>

<BuyButton listing="lst_123" label="Buy now" />
```

More in [`examples/sveltekit`](https://github.com/crossly-dev/crossly-svelte/tree/main/examples/sveltekit).

## Overview

Svelte 5 components for the [Crossly](https://crossly.net) embeddable storefront. Put your Crossly listings, a buy
button and Vault Markets price widgets on your own Svelte or SvelteKit site, with typed props and callback props.

They wrap the custom elements from [`@crossly/embed`](https://github.com/crossly-dev/crossly-embed)
(`<crossly-catalog>`, `<crossly-buy-button>`, `<crossly-index>`, `<crossly-mark>`). Every prop, event and
default below comes from that package's source.

- **SSR-safe.** Nothing touches `window` at import. The elements are registered in `onMount`. No `browser`
  guards and no `ssr = false`.
- **One request per mount.** Each element is created with all its attributes before it's connected.
- **No payments on your page.** The buy button sends the buyer to a Crossly-hosted checkout.
- **Public key only.** Uses a publishable key (`crossly_pk_live_…`). It is built to sit in page source.

## Components

Every component accepts:

| prop | type | |
|---|---|---|
| `pk` | `string` | Your publishable key. **Required** here, on `<CrosslyProvider>`, or through `setCrosslyConfig()`. The prop wins. Without it the element shows "Missing `pk`". |
| `api` | `string` | Overrides the API base (default `https://crossly.net/api`). For testing. |
| `class`, `style`, `id` | `string` | Set on the custom element. `style="--crossly-accent: #ff5a5f"` works. |
| `fallback` | `Snippet` | Rendered on the server and until the elements are registered. |
| `onerror` | `(detail: { message: string }, event: CustomEvent) => void` | `crossly:error`: the API rejected the request, or the embed script failed to load. |

Callbacks get the event's `detail` first and the raw `CustomEvent` second.

### `<Catalog>` (`<crossly-catalog>`)

Your active listings as a responsive grid. Sold items show "Sold" in place of a price.

| prop | type | default | |
|---|---|---|---|
| `limit` | `number` | `12` | How many to show, 1–48. |
| `q` | `string` | | Free-text filter over title and brand. See [Known limitations](#known-limitations). |
| `onloaded` | `(detail: { listings: EmbedListing[] }, event) => void` | | `crossly:loaded`: the listings that were rendered. Not fired for an empty catalog (the element shows "Nothing listed right now."). |

`EmbedListing` is `{ id, title, description, priceCents, imageUrl, brand, size, condition, available }`. Money is
always integer cents.

### `<BuyButton>` (`<crossly-buy-button>`)

Starts a checkout. It POSTs `{ items: [{ listingId, quantity }], returnUrl: location.href }` and sends the buyer to
the returned Crossly-hosted URL.

| prop | type | default | |
|---|---|---|---|
| `listing` | `string` | | **Required.** The listing id. The button is disabled without it. |
| `quantity` | `number` | `1` | Units (the API accepts 1–10). |
| `label` | `string` | `"Buy now"` | Button text. Shows "Starting checkout…" while the request runs. |
| `target` | `'_self' \| '_blank' \| string` | `'_self'` | `_self` navigates this tab. Any other value goes to `window.open(url, target, 'noopener,noreferrer')`. |
| `oncheckout` | `(detail: { checkoutUrl: string }, event) => void` | | `crossly:checkout`: the checkout URL was issued, just before navigation. |

### `<PriceIndex>` (`<crossly-index>`)

A Crossly Vault Markets index level, its move, a sparkline, and what it rests on (quality letter, n markets,
as-of date). Shows **Insufficient data** when the data is too thin.

| prop | type | default | |
|---|---|---|---|
| `slug` | `string` | | **Required.** The index slug, e.g. `crossly-50`. |
| `range` | `'1m' \| '3m' \| '6m' \| '1y' \| '5y'` | `'1y'` | Sparkline history. |
| `onloaded` | `(detail: { index: EmbedIndexWidget }, event) => void` | | `crossly:loaded`. |

### `<PriceMark>` (`<crossly-mark>`)

One vault market's mark, with its quality letter, trades in the last 30 days and as-of date. Shows **No market
yet** when there isn't one.

| prop | type | default | |
|---|---|---|---|
| `bookKey` | `string` | | **Required.** The market's book key, `<variantId>:<condition>:<grade>`. Set as the element's `key` attribute. |
| `range` | `'1m' \| '3m' \| '6m' \| '1y' \| '5y'` | `'1y'` | Sparkline history. |
| `onloaded` | `(detail: { mark: EmbedMarkWidget }, event) => void` | | `crossly:loaded`. |

### Context and helpers

| export | |
|---|---|
| `<CrosslyProvider pk api>` | Sets the default `pk` / `api` for its children. It stays reactive when its props change. |
| `setCrosslyConfig(config)` / `getCrosslyConfig()` | The same, as context functions. Call them during component init. Use getters or `$state` for live values. |
| `loadCrosslyElements()` | Registers the four elements. Browser only (rejects on a server). Shared and idempotent. |
| `isCrosslyDefined()` | `true` once all four tags are registered, by this package or by the hosted `embed.js`. |
| `mountCrosslyElement(options)` | The primitive the components use: create an element with complete attributes, then connect it. Returns a cleanup function. |
| types | `EmbedListing`, `EmbedIndexWidget`, `EmbedMarkWidget`, `CrosslyRange`, `CatalogLoadedDetail`, `CheckoutDetail`, `IndexLoadedDetail`, `MarkLoadedDetail`, `ErrorDetail`, `CrosslyEventMap`, `CrosslyConfig`. |

Each component renders the element inside a `<div style="display: contents">`, so it adds no box to your layout.

## Theming

The elements use Shadow DOM, so your CSS can't break their layout. They expose CSS custom properties and `::part`s.
Set the variables **on the element** (`class`/`style` props, or a global selector), not on a parent: each element
declares its own defaults on `:host`, and those override inherited values. Svelte's scoped styles don't reach the
element, which is created at runtime, so use `:global(...)`:

```svelte
<Catalog class="shop" />

<style>
  :global(crossly-catalog.shop) {
    --crossly-accent: #ff5a5f;
    --crossly-min-col: 260px;
  }
  :global(crossly-catalog.shop::part(card)) {
    box-shadow: 0 2px 8px rgb(0 0 0 / 0.08);
  }
</style>
```

| variable | default (light) | dark (`prefers-color-scheme`) |
|---|---|---|
| `--crossly-gap` | `16px` | |
| `--crossly-radius` | `10px` | |
| `--crossly-fg` | `#111` | `#f3f4f6` |
| `--crossly-muted` | `#666` | `#9ca3af` |
| `--crossly-accent` | `#10b981` | |
| `--crossly-card-bg` | `#fff` | `#111827` |
| `--crossly-border` | `#e5e7eb` | `#374151` |
| `--crossly-min-col` | `200px` | |

| element | parts |
|---|---|
| `crossly-catalog` | `grid`, `card`, `image`, `title`, `meta`, `price` |
| `crossly-buy-button` | `button` |
| `crossly-index`, `crossly-mark` | `widget`, `title`, `value`, `change` (index), `image` (mark), `sparkline`, `meta` |

## SSR (SvelteKit)

- `@crossly/embed` declares `class … extends HTMLElement` at module scope, so importing it on a server throws.
  This package never imports it statically.
- On the server, each component renders its `fallback` snippet (CI checks this with `svelte/server`). In the
  browser, `onMount` runs one shared dynamic `import('@crossly/embed')`. Then the component creates the element
  with every attribute set and connects it.
- If your page already loads `https://crossly.net/embed.js`, that's fine. Registration is guarded.

## Known limitations

These come from `@crossly/embed` 0.1.0 and the live API. The wrapper does not hide them:

- **`crossly:checkout` can't be cancelled yet.** The event is dispatched as `cancelable`, but 0.1.0 navigates
  even if you call `preventDefault()`.
- **`q` (text search).** For a fresh search (`q` of 2+ characters), the API requires a proof-of-work header.
  The 0.1.0 element doesn't send one, so a `q` search surfaces through `onerror`.
- **Origin allowlist.** If your key has an allowlist (Settings → API & developers → Embed keys), the page origin must be on it. That
  covers both the requests and the checkout `returnUrl`, which is always the current page.

## Why `@crossly/embed` is a dependency

It's a regular dependency, not a peer. These components are a typed facade over one exact contract (attribute
names, event names, `detail` shapes), so this package states which embed range it was written against and installs
it with itself. If your page also loads the hosted `embed.js`, nothing breaks.

## Compatibility

| | |
|---|---|
| Svelte | 5 (runes). CI runs the latest 5.x. |
| SvelteKit | any version on Svelte 5 |
| Browsers | anything with Custom Elements v1 and Shadow DOM |

## Links

- [Create a free Crossly account](https://crossly.net/register)
- [Embeds API reference](https://crossly.net/docs/ref-embeds)
- [All Crossly developer tools](https://github.com/crossly-dev)
- Crossly docs: https://crossly.net/docs
- The elements: https://github.com/crossly-dev/crossly-embed
- Other frameworks: [React](https://github.com/crossly-dev/crossly-react) · [Next.js](https://github.com/crossly-dev/crossly-next) ·
  [Vue](https://github.com/crossly-dev/crossly-vue) · [Nuxt](https://github.com/crossly-dev/crossly-nuxt) ·
  [Angular](https://github.com/crossly-dev/crossly-angular) · [React Native](https://github.com/crossly-dev/crossly-react-native)
- Security: see the org [security policy](https://github.com/crossly-dev/.github/blob/main/SECURITY.md). Use
  private vulnerability reporting on this repo.

## License

[MIT](https://github.com/crossly-dev/crossly-svelte/blob/main/LICENSE)

---

<p align="center">
  <a href="https://crossly.net"><img src="https://raw.githubusercontent.com/crossly-dev/.github/main/badges/crossly.svg" alt="Crossly"></a>
</p>
<p align="center">
  <b>Crossly</b>: list once, sell everywhere.<br>
  <a href="https://crossly.net">Website</a> · <a href="https://crossly.net/docs">API docs</a> · <a href="https://github.com/crossly-dev/crossly-sdk">SDK</a> · <a href="https://github.com/crossly-dev/crossly-cli">CLI</a> · <a href="https://github.com/crossly-dev/crossly-mcp">MCP</a> · <a href="https://github.com/crossly-dev">All repos</a>
</p>
