import { render } from '@testing-library/svelte';
import { createRawSnippet } from 'svelte';
import { describe, expect, it, vi } from 'vitest';
import { BuyButton, Catalog, PriceIndex, PriceMark, isCrosslyDefined } from '../src/lib/index.js';
import ProviderHarness from './ProviderHarness.svelte';
import { API, LISTING, PK, headersOf, mockFetch } from './helpers.js';

const loading = createRawSnippet(() => ({ render: () => '<p>loading</p>' }));

describe('<Catalog>', () => {
  it('renders the fallback, then <crossly-catalog> with attributes, and makes exactly one request', async () => {
    const fetch = mockFetch(() => ({ body: { data: [LISTING] } }));
    const onloaded = vi.fn();
    const { container } = render(Catalog, {
      props: {
        pk: PK,
        api: API,
        limit: 3,
        class: 'shop',
        style: '--crossly-accent: #ff5a5f',
        fallback: loading,
        onloaded,
      },
    });
    expect(container.textContent).toContain('loading');

    await vi.waitFor(() => expect(onloaded).toHaveBeenCalledTimes(1));
    expect(isCrosslyDefined()).toBe(true);

    const el = container.querySelector('crossly-catalog')!;
    expect(el).not.toBeNull();
    expect(el.getAttribute('pk')).toBe(PK);
    expect(el.getAttribute('limit')).toBe('3');
    expect(el.getAttribute('q')).toBeNull();
    expect(el.getAttribute('class')).toBe('shop');
    expect((el as HTMLElement).style.getPropertyValue('--crossly-accent')).toBe('#ff5a5f');
    expect(container.textContent).not.toContain('loading');

    const [detail, event] = onloaded.mock.calls[0]!;
    expect(detail).toEqual({ listings: [LISTING] });
    expect((event as CustomEvent).type).toBe('crossly:loaded');

    expect(fetch).toHaveBeenCalledTimes(1);
    const [url, init] = fetch.mock.calls[0]!;
    expect(url).toBe(`${API}/embed/v1/catalog?limit=3`);
    expect(headersOf(init)['x-crossly-key']).toBe(PK);
    expect(init?.credentials).toBe('omit');
    expect(el.shadowRoot!.textContent).toContain("Levi's 501");
  });

  it('takes pk and api from <CrosslyProvider>', async () => {
    const fetch = mockFetch(() => ({ body: { data: [LISTING] } }));
    const onloaded = vi.fn();
    const { container } = render(ProviderHarness, { props: { pk: PK, api: API, onloaded } });
    await vi.waitFor(() => expect(onloaded).toHaveBeenCalledTimes(1));
    const el = container.querySelector('crossly-catalog')!;
    expect(el.getAttribute('pk')).toBe(PK);
    expect(el.getAttribute('api')).toBe(API);
    expect(fetch).toHaveBeenCalledTimes(1);
    expect(fetch.mock.calls[0]![0]).toBe(`${API}/embed/v1/catalog`);
  });

  it('reloads when a prop changes', async () => {
    const fetch = mockFetch(() => ({ body: { data: [LISTING] } }));
    const onloaded = vi.fn();
    const { rerender } = render(Catalog, { props: { pk: PK, api: API, limit: 3, onloaded } });
    await vi.waitFor(() => expect(onloaded).toHaveBeenCalledTimes(1));
    await rerender({ limit: 5 });
    await vi.waitFor(() => expect(onloaded).toHaveBeenCalledTimes(2));
    expect(fetch.mock.calls.at(-1)![0]).toBe(`${API}/embed/v1/catalog?limit=5`);
  });

  it('calls onerror with the API message', async () => {
    mockFetch(() => ({
      status: 401,
      body: { error: { code: 'unauthorized', message: 'A valid Crossly publishable key is required.' } },
    }));
    const onerror = vi.fn();
    const onloaded = vi.fn();
    render(Catalog, { props: { pk: PK, api: API, onerror, onloaded } });
    await vi.waitFor(() => expect(onerror).toHaveBeenCalledTimes(1));
    expect(onerror.mock.calls[0]![0]).toEqual({ message: 'A valid Crossly publishable key is required.' });
    expect(onloaded).not.toHaveBeenCalled();
  });

  it('removes the element on unmount', async () => {
    mockFetch(() => ({ body: { data: [LISTING] } }));
    const onloaded = vi.fn();
    const { container, unmount } = render(Catalog, { props: { pk: PK, api: API, onloaded } });
    await vi.waitFor(() => expect(onloaded).toHaveBeenCalledTimes(1));
    unmount();
    expect(container.querySelector('crossly-catalog')).toBeNull();
  });
});

describe('<BuyButton>', () => {
  it('posts the checkout and reports the hosted checkout URL', async () => {
    const checkoutUrl = 'https://crossly.net/checkout?item=lst_1%3A2&src=embed';
    const fetch = mockFetch(() => ({ body: { data: { checkoutUrl, mode: 'redirect' } } }));
    const open = vi.spyOn(window, 'open').mockReturnValue(null);
    const oncheckout = vi.fn();
    const { container } = render(BuyButton, {
      props: { pk: PK, api: API, listing: 'lst_1', quantity: 2, label: 'Get it', target: '_blank', oncheckout },
    });

    await vi.waitFor(() =>
      expect(container.querySelector('crossly-buy-button')?.shadowRoot?.querySelector('button')).toBeTruthy(),
    );
    const button = container.querySelector('crossly-buy-button')!.shadowRoot!.querySelector('button')!;
    expect(button.textContent).toBe('Get it');
    expect(button.disabled).toBe(false);
    expect(fetch).not.toHaveBeenCalled();

    button.click();
    await vi.waitFor(() => expect(oncheckout).toHaveBeenCalledTimes(1));
    expect(oncheckout.mock.calls[0]![0]).toEqual({ checkoutUrl });
    expect(open).toHaveBeenCalledWith(checkoutUrl, '_blank', 'noopener,noreferrer');

    const [url, init] = fetch.mock.calls[0]!;
    expect(url).toBe(`${API}/embed/v1/checkout`);
    expect(init?.method).toBe('POST');
    expect(JSON.parse(String(init?.body))).toEqual({
      items: [{ listingId: 'lst_1', quantity: 2 }],
      returnUrl: window.location.href,
    });
  });
});

describe('<PriceIndex> and <PriceMark>', () => {
  it('loads an index by slug with the default range', async () => {
    const index = {
      slug: 'crossly-50',
      name: 'Crossly 50',
      level: 104.2,
      changeBps: 431,
      points: [],
      quality: 'A',
      n: 50,
      asOf: '2026-11-26',
      insufficient: false,
      href: 'https://crossly.net/vault/index/crossly-50',
    };
    const fetch = mockFetch(() => ({ body: { data: index } }));
    const onloaded = vi.fn();
    render(PriceIndex, { props: { pk: PK, api: API, slug: 'crossly-50', onloaded } });
    await vi.waitFor(() => expect(onloaded).toHaveBeenCalledTimes(1));
    expect(onloaded.mock.calls[0]![0]).toEqual({ index });
    expect(fetch).toHaveBeenCalledTimes(1);
    expect(fetch.mock.calls[0]![0]).toBe(`${API}/embed/v1/vault/index/crossly-50?range=1y`);
  });

  it('sets the `key` attribute from bookKey and makes one request', async () => {
    const mark = {
      bookKey: 'var_1:nm:psa10',
      name: 'Charizard',
      label: 'PSA 10',
      imageUrl: null,
      mark: { cents: 125000, quality: 'B', asOf: '2026-11-26T00:00:00Z' },
      trades30d: 4,
      insufficient: false,
      points: [],
      href: 'https://crossly.net/vault/m/var_1',
    };
    const fetch = mockFetch(() => ({ body: { data: mark } }));
    const onloaded = vi.fn();
    const { container } = render(PriceMark, {
      props: { pk: PK, api: API, bookKey: 'var_1:nm:psa10', range: '3m', onloaded },
    });
    await vi.waitFor(() => expect(onloaded).toHaveBeenCalledTimes(1));
    expect(container.querySelector('crossly-mark')!.getAttribute('key')).toBe('var_1:nm:psa10');
    expect(onloaded.mock.calls[0]![0]).toEqual({ mark });
    expect(fetch).toHaveBeenCalledTimes(1);
    expect(fetch.mock.calls[0]![0]).toBe(`${API}/embed/v1/vault/mark?bookKey=var_1%3Anm%3Apsa10&range=3m`);
  });
});
