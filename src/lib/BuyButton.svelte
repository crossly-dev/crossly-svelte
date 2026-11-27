<!--
  @component
  `<crossly-buy-button>`: starts a Crossly-hosted checkout. It never takes payment details on your page.

  ```svelte
  <BuyButton pk="crossly_pk_live_…" listing="lst_123" oncheckout={({ checkoutUrl }) => …} />
  ```
-->
<script lang="ts">
  import { onMount, type Snippet } from 'svelte';
  import { getCrosslyConfig } from './context.js';
  import { mountCrosslyElement, type CrosslyElementHandle } from './element.js';
  import type { CheckoutDetail, ErrorDetail } from './types.js';

  interface Props {
    /** Publishable key. Falls back to `setCrosslyConfig` / `<CrosslyProvider>`. */
    pk?: string;
    /** Override the API base. For testing. */
    api?: string;
    /** The listing id. */
    listing: string;
    /** Units to buy. Default 1 (the API accepts 1–10). */
    quantity?: number;
    /** Button text. Default "Buy now". */
    label?: string;
    /** `_self` (default) navigates this tab; anything else is passed to `window.open`. */
    target?: '_self' | '_blank' | (string & {});
    class?: string;
    style?: string;
    id?: string;
    /** Rendered on the server and until the elements are registered. */
    fallback?: Snippet;
    /** `crossly:checkout`: the hosted checkout URL, just before navigation. Not cancellable in @crossly/embed 0.1.0. */
    oncheckout?: (detail: CheckoutDetail, event: CustomEvent<CheckoutDetail>) => void;
    /** `crossly:error`. */
    onerror?: (detail: ErrorDetail, event: CustomEvent<ErrorDetail>) => void;
  }

  let {
    pk,
    api,
    listing,
    quantity,
    label,
    target,
    class: className,
    style,
    id,
    fallback,
    oncheckout,
    onerror,
  }: Props = $props();

  const config = getCrosslyConfig();
  let host: HTMLElement;
  let handle = $state<CrosslyElementHandle | null>(null);
  const attrs = $derived({
    pk: pk ?? config.pk,
    api: api ?? config.api,
    listing,
    quantity,
    label,
    target,
    class: className,
    style,
    id,
  });

  onMount(() =>
    mountCrosslyElement({
      host,
      tag: 'crossly-buy-button',
      attrs: () => attrs,
      events: {
        'crossly:checkout': (d: CheckoutDetail, e: CustomEvent<CheckoutDetail>) => oncheckout?.(d, e),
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
