<!--
  @component
  `<crossly-mark>`: one Vault Markets market's mark, with its quality, 30-day trades and as-of date.

  ```svelte
  <PriceMark pk="crossly_pk_live_…" bookKey="var_1:nm:psa10" range="3m" />
  ```
-->
<script lang="ts">
  import { onMount, type Snippet } from 'svelte';
  import { getCrosslyConfig } from './context.js';
  import { mountCrosslyElement, type CrosslyElementHandle } from './element.js';
  import type { CrosslyRange, ErrorDetail, MarkLoadedDetail } from './types.js';

  interface Props {
    /** Publishable key. Falls back to `setCrosslyConfig` / `<CrosslyProvider>`. */
    pk?: string;
    /** Override the API base. For testing. */
    api?: string;
    /** The market's book key, `<variantId>:<condition>:<grade>`. Set as the element's `key` attribute. */
    bookKey: string;
    /** Sparkline history. Default `1y`. */
    range?: CrosslyRange;
    class?: string;
    style?: string;
    id?: string;
    /** Rendered on the server and until the elements are registered. */
    fallback?: Snippet;
    /** `crossly:loaded`: the mark payload that was rendered. */
    onloaded?: (detail: MarkLoadedDetail, event: CustomEvent<MarkLoadedDetail>) => void;
    /** `crossly:error`. */
    onerror?: (detail: ErrorDetail, event: CustomEvent<ErrorDetail>) => void;
  }

  let { pk, api, bookKey, range, class: className, style, id, fallback, onloaded, onerror }: Props = $props();

  const config = getCrosslyConfig();
  let host: HTMLElement;
  let handle = $state<CrosslyElementHandle | null>(null);
  const attrs = $derived({
    pk: pk ?? config.pk,
    api: api ?? config.api,
    key: bookKey,
    range,
    class: className,
    style,
    id,
  });

  onMount(() =>
    mountCrosslyElement({
      host,
      tag: 'crossly-mark',
      attrs: () => attrs,
      events: {
        'crossly:loaded': (d: MarkLoadedDetail, e: CustomEvent<MarkLoadedDetail>) => onloaded?.(d, e),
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
