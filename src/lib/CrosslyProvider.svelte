<!--
  @component
  Supplies a default `pk` (and `api`) to every Crossly component inside it. A component's own prop wins.

  ```svelte
  <CrosslyProvider pk="crossly_pk_live_…">
    <Catalog />
  </CrosslyProvider>
  ```
-->
<script lang="ts">
  import type { Snippet } from 'svelte';
  import { setCrosslyConfig } from './context.js';

  interface Props {
    pk?: string;
    api?: string;
    children?: Snippet;
  }

  let { pk, api, children }: Props = $props();

  // Getters keep the context live when the props change.
  setCrosslyConfig({
    get pk() {
      return pk;
    },
    get api() {
      return api;
    },
  });
</script>

{@render children?.()}
