<script lang="ts">
  import { Catalog, CrosslyProvider, type CatalogLoadedDetail } from '../src/lib/index.js';

  let { pk, api, onloaded }: { pk: string; api: string; onloaded: (d: CatalogLoadedDetail) => void } = $props();
</script>

<CrosslyProvider {pk} {api}>
  <Catalog {onloaded} />
</CrosslyProvider>
