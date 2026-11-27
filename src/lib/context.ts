import { getContext, setContext } from 'svelte';

export interface CrosslyConfig {
  /** Publishable key (`crossly_pk_live_…` / `crossly_pk_test_…`). Public by design. */
  readonly pk?: string;
  /** Override the API base (the embed's `api` attribute). Defaults to `https://crossly.net/api`. For testing. */
  readonly api?: string;
}

const KEY = Symbol.for('@crossly/svelte:config');

/**
 * Provide a default `pk` / `api` to every Crossly component below the calling
 * component. Call during component initialisation. Pass an object with getters
 * (or `$state`) for values that change.
 */
export function setCrosslyConfig(config: CrosslyConfig): CrosslyConfig {
  return setContext(KEY, config);
}

/** The nearest provided config, or `{}`. */
export function getCrosslyConfig(): CrosslyConfig {
  return getContext<CrosslyConfig | undefined>(KEY) ?? {};
}
