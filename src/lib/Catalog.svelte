<!--
  @component
  `<crossly-catalog>`: the seller's active listings as a responsive grid.

  ```svelte
  <Catalog pk="crossly_pk_live_…" limit={24} onloaded={({ listings }) => …} />
  ```
-->
<script lang="ts">
  import { onMount, type Snippet } from 'svelte';
  import { getCrosslyConfig } from './context.js';
  import { mountCrosslyElement, type CrosslyElementHandle } from './element.js';
  import type { CatalogLoadedDetail, ErrorDetail } from './types.js';

  interface Props {
    /** Publishable key. Falls back to `setCrosslyConfig` / `<CrosslyProvider>`. */
    pk?: string;
    /** Override the API base. For testing. */
    api?: string;
    /** How many listings to show, 1–48. The API defaults to 12. */
    limit?: number;
    /** Free-text filter over title and brand. See the README for the proof-of-work caveat. */
    q?: string;
    /** Set on the custom element. */
    class?: string;
    /** Inline style on the custom element, e.g. `--crossly-accent: #ff5a5f`. */
    style?: string;
    id?: string;
    /** Rendered on the server and until the elements are registered. */
    fallback?: Snippet;
    /** `crossly:loaded`: the listings that were rendered. Not fired for an empty catalog. */
    onloaded?: (detail: CatalogLoadedDetail, event: CustomEvent<CatalogLoadedDetail>) => void;
    /** `crossly:error`. */
    onerror?: (detail: ErrorDetail, event: CustomEvent<ErrorDetail>) => void;
  }

  let { pk, api, limit, q, class: className, style, id, fallback, onloaded, onerror }: Props = $props();

  const config = getCrosslyConfig();
  let host: HTMLElement;
  let handle = $state<CrosslyElementHandle | null>(null);
  const attrs = $derived({ pk: pk ?? config.pk, api: api ?? config.api, limit, q, class: className, style, id });

  onMount(() =>
    mountCrosslyElement({
      host,
      tag: 'crossly-catalog',
      attrs: () => attrs,
      events: {
        'crossly:loaded': (d: CatalogLoadedDetail, e: CustomEvent<CatalogLoadedDetail>) => onloaded?.(d, e),
      },
      onError: (d, e) => onerror?.(d, e),
      onReady: (h) => (handle = h),
    }),
  );

  $effect(() => {
    handle?.update(attrs);
  });
</script>

<div bind:this={host} style="display: contents">{#if !handle}{@render fallback?.()}{/if}</div>
