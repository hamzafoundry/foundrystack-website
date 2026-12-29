import { useSyncExternalStore } from 'react';
import { isOfferActive, onOfferEnd } from './offer';

/**
 * Is the New Year offer on right now?
 * Always false in the pre-built HTML, so that file only ever holds the standard prices.
 */
export function useOffer(): boolean {
  return useSyncExternalStore(onOfferEnd, isOfferActive, () => false);
}
