import { createRawSnippet } from 'svelte';
import { render } from 'svelte/server';
import { describe, expect, it } from 'vitest';
import { BuyButton, Catalog, PriceIndex, PriceMark, loadCrosslyElements } from '../src/lib/index.js';

describe('server rendering', () => {
  it('imports and renders without a DOM: only the fallback', () => {
    expect(typeof window).toBe('undefined');
    const fallback = createRawSnippet(() => ({ render: () => '<p>loading</p>' }));
    const { body } = render(Catalog, { props: { pk: 'crossly_pk_test_x', limit: 3, fallback } });
    expect(body).toContain('<p>loading</p>');
    expect(body).not.toContain('crossly-catalog');

    for (const [component, props] of [
      [BuyButton, { pk: 'crossly_pk_test_x', listing: 'lst_1' }],
      [PriceIndex, { pk: 'crossly_pk_test_x', slug: 'crossly-50' }],
      [PriceMark, { pk: 'crossly_pk_test_x', bookKey: 'a:b:c' }],
    ] as const) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const out = render(component as any, { props: props as any });
      expect(out.body).not.toContain('crossly-');
    }
  });

  it('refuses to register elements on a server', async () => {
    await expect(loadCrosslyElements()).rejects.toThrow(/browser/);
  });
});
