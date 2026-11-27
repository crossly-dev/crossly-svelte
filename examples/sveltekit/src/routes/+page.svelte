<script lang="ts">
  import { BuyButton, Catalog, PriceIndex, type EmbedListing } from '@crossly/svelte';

  let listings = $state<EmbedListing[]>([]);
  let error = $state<string | null>(null);
</script>

<h1>My shop</h1>

<!-- Server-rendered as the fallback; the grid appears once the elements register in the browser. -->
<Catalog
  limit={12}
  class="shop"
  style="--crossly-accent: #ff5a5f"
  onloaded={(d) => (listings = d.listings)}
  onerror={(d) => (error = d.message)}
>
  {#snippet fallback()}<p>Loading listings…</p>{/snippet}
</Catalog>
{#if error}<p role="alert">{error}</p>{/if}

<h2>Buy directly</h2>
<ul>
  {#each listings.filter((l) => l.available).slice(0, 3) as l (l.id)}
    <li>
      {l.title}
      <BuyButton listing={l.id} label="Buy" oncheckout={({ checkoutUrl }) => console.info(checkoutUrl)} />
    </li>
  {/each}
</ul>

<h2>Market</h2>
<PriceIndex slug="crossly-50" range="6m" />
