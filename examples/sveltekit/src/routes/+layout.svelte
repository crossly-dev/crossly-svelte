<script lang="ts">
  import type { Snippet } from 'svelte';
  import { CrosslyProvider } from '@crossly/svelte';

  let { children }: { children: Snippet } = $props();

  // A publishable key is public by design: it can read your active listings and start a checkout, nothing else.
  // In SvelteKit, read it from `$env/static/public` (PUBLIC_CROSSLY_PK).
  const pk = 'crossly_pk_live_replace_me';
</script>

<CrosslyProvider {pk}>
  {@render children()}
</CrosslyProvider>
