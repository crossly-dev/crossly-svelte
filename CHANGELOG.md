# Changelog

All notable changes to `@crossly/svelte` are documented here. This project follows
[Semantic Versioning](https://semver.org/).

## 0.1.0 - 2026-11-27

First release.

- Svelte 5 components `<Catalog>`, `<BuyButton>`, `<PriceIndex>` and `<PriceMark>` wrap the `@crossly/embed`
  ^0.1.0 custom elements, with `$props()` types.
- Callback props `onloaded`, `oncheckout`, `onerror` (`crossly:loaded`, `crossly:checkout`, `crossly:error`),
  called with `(detail, event)`.
- `<CrosslyProvider>` / `setCrosslyConfig()` set a default `pk` / `api` through context.
- SSR-safe: no `window` access at import. The elements are registered in `onMount`. The `fallback` snippet
  renders on the server.
- Each element is created with all its attributes before it is connected, so a mount makes one request.
  `mountCrosslyElement()` is exported for custom wrappers.
