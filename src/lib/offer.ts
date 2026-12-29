import { siteSettings } from '../site-settings';

/*
  When the New Year offer and the snow are on. No React in here: vite.config.ts
  also uses it, to give the small script in index.html the same end time.
*/

const DAY = 24 * 60 * 60 * 1000;

/** How far New York's clock is from UTC at this moment, in ms (handles daylight saving). */
function newYorkOffset(at: number): number {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: 'America/New_York',
    hourCycle: 'h23',
    year: 'numeric',
    month: 'numeric',
    day: 'numeric',
    hour: 'numeric',
    minute: 'numeric',
    second: 'numeric',
  }).formatToParts(at);
  const n = (type: string) => Number(parts.find((p) => p.type === type)!.value);
  return Date.UTC(n('year'), n('month') - 1, n('day'), n('hour'), n('minute'), n('second')) - at;
}

/** The first moment after 11:59 PM US Eastern time on the end date: the same instant for every visitor. */
function endOfDayInNewYork(date: string): number {
  const midnightUtc = Date.parse(`${date}T00:00:00Z`) + DAY;
  if (Number.isNaN(midnightUtc)) throw new Error(`site-settings.ts: offerEndDate "${date}" must look like 2027-01-31`);
  return midnightUtc - newYorkOffset(midnightUtc);
}

export const OFFER_ENDS_AT = endOfDayInNewYork(siteSettings.offerEndDate);

export const isBeforeEnd = () => Date.now() < OFFER_ENDS_AT;
export const isOfferActive = () => siteSettings.spotsLeft > 0 && isBeforeEnd();
export const isSnowOn = () => siteSettings.snow && isBeforeEnd();

/** Calls back when the offer ends, or when the visitor returns to a tab after it ended. */
export function onOfferEnd(callback: () => void): () => void {
  let timer: ReturnType<typeof setTimeout>;
  const check = () => {
    clearTimeout(timer);
    if (!isBeforeEnd()) return callback();
    // Browsers cannot hold a timer longer than about 24 days, so check at least once a day
    timer = setTimeout(check, Math.min(OFFER_ENDS_AT - Date.now() + 50, DAY));
  };
  check();
  document.addEventListener('visibilitychange', check);
  return () => {
    clearTimeout(timer);
    document.removeEventListener('visibilitychange', check);
  };
}

/** The end date in the visitor's language, e.g. "January 31". */
export function offerEndLabel(language: string): string {
  // Arabic keeps the same digits as the prices
  const locale = language === 'ar' ? 'ar-u-nu-latn' : language;
  return new Intl.DateTimeFormat(locale, { month: 'long', day: 'numeric', timeZone: 'UTC' }).format(
    Date.parse(`${siteSettings.offerEndDate}T00:00:00Z`),
  );
}

export type SpotsText = Partial<Record<Intl.LDMLPluralRule, string>> & { other: string };

/** "10 spots left", "1 spot left": the right plural in every language. */
export function spotsLabel(language: string, text: SpotsText): string {
  const n = siteSettings.spotsLeft;
  return (text[new Intl.PluralRules(language).select(n)] ?? text.other).replace('{n}', String(n));
}
