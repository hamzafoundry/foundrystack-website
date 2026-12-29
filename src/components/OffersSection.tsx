import React from 'react';
import { Snowflake } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';
import { offerEndLabel, spotsLabel } from '../lib/offer';
import { useOffer } from '../lib/useOffer';
import { siteSettings } from '../site-settings';

type PlanId = 'starter' | 'growth' | 'pro';

interface Price {
  setup: string;
  monthly: string;
}

/** Prices are the same in every language, so they live here and not in the translation files. */
const PLANS: { id: PlanId; standard: Price; newYear?: Price }[] = [
  { id: 'starter', standard: { setup: '$1,200', monthly: '$250' }, newYear: { setup: '$960', monthly: '$200' } },
  { id: 'growth', standard: { setup: '$3,000', monthly: '$450' }, newYear: { setup: '$2,400', monthly: '$360' } },
  { id: 'pro', standard: { setup: '$6,500', monthly: '$900' } },
];

const TOTAL_SPOTS = 10;

/** Puts a price into a sentence; <bdi> keeps "$1,200" in the right order inside Arabic text. */
const WithPrice: React.FC<{ text: string; price: string }> = ({ text, price }) => {
  const [before, after] = text.split('{price}');
  return (
    <>
      {before}
      <bdi dir="ltr">{price}</bdi>
      {after}
    </>
  );
};

interface OffersSectionProps {
  onContact: (e: React.MouseEvent) => void;
}

export const OffersSection: React.FC<OffersSectionProps> = ({ onContact }) => {
  const { t, language } = useLanguage();
  const offerOn = useOffer();
  const o = t.offers;

  return (
    <section id="offers" className="offers">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 lg:py-[88px]">
        <h2 className="type-heading text-[clamp(1.875rem,3.2vw,2.75rem)] max-w-[15em] text-balance">{o.title}</h2>
        <p className="mt-4 text-lg leading-relaxed text-white/80 max-w-[36em]">{o.subtitle}</p>

        {/* Empty in the pre-built HTML; index.css keeps its space while the offer is on. data-nosnippet: not for Google previews */}
        <div className="offer-banner-slot" data-nosnippet="">
          {offerOn && (
            <div className="offer-banner">
              <span className="flex items-center gap-3">
                <Snowflake className="w-5 h-5 flex-none" aria-hidden="true" />
                <span>{o.banner.replace('{date}', offerEndLabel(language))}</span>
              </span>
              <span className="flex items-center gap-3">
                <span className="inline-flex gap-[5px]" aria-hidden="true">
                  {Array.from({ length: TOTAL_SPOTS }, (_, i) => (
                    <span key={i} className={`w-2 h-2 rounded-full bg-white ${i < siteSettings.spotsLeft ? '' : 'opacity-30'}`} />
                  ))}
                </span>
                <span className="whitespace-nowrap">{spotsLabel(language, o.spots)}</span>
              </span>
            </div>
          )}
        </div>

        <div className="offer-grid">
          {PLANS.map(({ id, standard, newYear }) => {
            const plan = o.plans[id];
            const sale = offerOn ? newYear : undefined;
            const recommended = id === 'growth';
            return (
              <article key={id} className={`offer-card ${recommended ? 'offer-card-top' : ''}`}>
                <span className={`offer-tag ${recommended ? '' : 'offer-tag-soft'}`}>{o.labels[id]}</span>
                <h3 className="type-heading text-[1.7rem]">{plan.name}</h3>
                <p className="mt-1.5 text-ink-2 leading-normal">{plan.line}</p>

                <div className="offer-price" data-nosnippet={sale ? '' : undefined}>
                  {sale && (
                    <p className="offer-was">
                      {o.standardSetup}{' '}
                      <s>
                        <bdi dir="ltr">{standard.setup}</bdi>
                      </s>
                    </p>
                  )}
                  {id === 'pro' && <p className="offer-was">{o.from}</p>}
                  <p className="offer-now">
                    <bdi dir="ltr">{(sale ?? standard).setup}</bdi>
                    <small>{sale ? o.newYearSetup : o.oneTimeSetup}</small>
                  </p>
                  {sale ? (
                    <p className="offer-month">
                      + <WithPrice text={o.monthlyFirstYear} price={sale.monthly} />{' '}
                      <span className="font-medium text-ink-2 whitespace-nowrap">
                        <WithPrice text={o.monthlyThen} price={standard.monthly} />
                      </span>
                    </p>
                  ) : (
                    <p className="offer-month">
                      + <WithPrice text={o.monthly} price={standard.monthly} />
                    </p>
                  )}
                </div>

                <ul className="offer-list">
                  {plan.features.map((feature, i) => (
                    <li key={feature} className={i === 0 && id !== 'starter' ? 'font-semibold text-ink' : undefined}>
                      {feature}
                    </li>
                  ))}
                </ul>

                <div className="mt-auto">
                  {id === 'pro' && <p className="mb-3 text-[15px] leading-normal text-ink-2">{o.proNote}</p>}
                  <a href="#contact" onClick={onContact} className={`block text-center ${recommended ? 'svc-cta-primary' : 'svc-cta-secondary'}`}>
                    {o.button}
                  </a>
                </div>
              </article>
            );
          })}
        </div>

        <div className="mt-8 grid gap-2.5 max-w-[62em] text-[15px] leading-relaxed text-white/75">
          <p className="text-base text-white">{o.addOns}</p>
          {offerOn && (
            <div data-nosnippet="">
              <p>{o.offerSmallPrint}</p>
            </div>
          )}
          <p>{o.smallPrint}</p>
        </div>
      </div>
    </section>
  );
};
