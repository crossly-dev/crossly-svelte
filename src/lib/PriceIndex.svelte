<!--
  @component
  `<crossly-index>`: a Crossly Vault Markets index level with its quality, n and as-of date.

  ```svelte
  <PriceIndex pk="crossly_pk_live_…" slug="crossly-50" range="1y" />
  ```
-->
<script lang="ts">
  import { onMount, type Snippet } from 'svelte';
  import { getCrosslyConfig } from './context.js';
  import { mountCrosslyElement, type CrosslyElementHandle } from './element.js';
  import type { CrosslyRange, ErrorDetail, IndexLoadedDetail } from './types.js';

  interface Props {
    /** Publishable key. Falls back to `setCrosslyConfig` / `<CrosslyProvider>`. */
    pk?: string;
    /** Override the API base. For testing. */
    api?: string;
    /** The index slug, e.g. `crossly-50`. */
    slug: string;
    /** Sparkline history. Default `1y`. */
    range?: CrosslyRange;
    class?: string;
    style?: string;
    id?: string;
    /** Rendered on the server and until the elements are registered. */
    fallback?: Snippet;
    /** `crossly:loaded`: the index payload that was rendered. */
    onloaded?: (detail: IndexLoadedDetail, event: CustomEvent<IndexLoadedDetail>) => void;
    /** `crossly:error`. */
    onerror?: (detail: ErrorDetail, event: CustomEvent<ErrorDetail>) => void;
  }

  let { pk, api, slug, range, class: className, style, id, fallback, onloaded, onerror }: Props = $props();

  const config = getCrosslyConfig();
  let host: HTMLElement;
  let handle = $state<CrosslyElementHandle | null>(null);
  const attrs = $derived({ pk: pk ?? config.pk, api: api ?? config.api, slug, range, class: className, style, id });

  onMount(() =>
    mountCrosslyElement({
      host,
      tag: 'crossly-index',
      attrs: () => attrs,
      events: {
        'crossly:loaded': (d: IndexLoadedDetail, e: CustomEvent<IndexLoadedDetail>) => onloaded?.(d, e),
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
