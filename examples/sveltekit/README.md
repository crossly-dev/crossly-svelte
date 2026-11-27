# @crossly/svelte + SvelteKit

Drop these two files into a SvelteKit app (`npx sv create`), then `npm install @crossly/svelte`:

- `src/routes/+layout.svelte`: `<CrosslyProvider>` with your publishable key.
- `src/routes/+page.svelte`: the catalog (server-rendered as its fallback), buy buttons for the first three
  available listings (from `onloaded`), and the Crossly 50 index.

No `browser` guards or `ssr = false` are needed.
