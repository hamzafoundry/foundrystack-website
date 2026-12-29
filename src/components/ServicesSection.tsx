import React from 'react';
import { ArrowRight, Check } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';
import { useCalmMotion } from '../lib/useHydrated';
import { useOffer } from '../lib/useOffer';
import { SectionHeader } from './SectionHeader';
import { AgentGlyph } from './AgentGlyph';

type LinkHandler = (e: React.MouseEvent) => void;

interface ServicesSectionProps {
  onVideoCall: LinkHandler;
  onCustomPlan: LinkHandler;
  onSeeOffers: LinkHandler;
}

export const ServicesSection: React.FC<ServicesSectionProps> = ({ onVideoCall, onCustomPlan, onSeeOffers }) => {
  const { t } = useLanguage();
  const calm = useCalmMotion();
  const offerOn = useOffer();
  const s = t.services;

  return (
    <section id="services" className="py-24 md:py-32">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <SectionHeader title={s.title} description={s.intro} />

        <article id="ai-automation" className="svc-card">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-14">
            <div>
              <p className="svc-badge">
                <span className="w-1.5 h-1.5 rounded-full bg-brand" aria-hidden="true" />
                {s.badge}
              </p>
              <div className="flex items-center gap-4">
                <span className="svc-glyph" aria-hidden="true">
                  <AgentGlyph shape="orbit" active spin={!calm} />
                </span>
                <h3 className="type-heading text-ink min-w-0 text-[clamp(1.7rem,3vw,2.4rem)]">{s.cardTitle}</h3>
              </div>
              <p className="mt-6 text-ink-2 leading-relaxed text-lg">{s.problem}</p>
              <p className="mt-3 text-ink leading-relaxed font-medium text-xl">{s.whatWeDo}</p>
              <div className="mt-5 border-s-2 border-brand ps-4">
                <p className="text-sm font-semibold text-brand-deep">{s.youGet}</p>
                <p className="mt-1 text-ink leading-relaxed">{s.result}</p>
              </div>
            </div>

            <div className="flex flex-col gap-7">
              <ul className="grid grid-cols-1 gap-y-3">
                {s.features.map((feature) => (
                  <li key={feature} className="flex gap-3 text-[15px] text-ink-2 leading-snug">
                    <span className="mt-[7px] w-1.5 h-1.5 bg-brand flex-shrink-0" aria-hidden="true" />
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>

              {/* The hero's story in miniature: one piece of work, before and after */}
              <div className="svc-work" aria-hidden="true">
                <span className="svc-work-before">{s.work.before}</span>
                <ArrowRight className="svc-work-arrow" />
                <span className="svc-work-after">
                  <Check className="w-3.5 h-3.5" strokeWidth={3} />
                  {s.work.after}
                </span>
              </div>

              <div className="svc-custom">
                <h4 className="type-heading text-[19px]">{s.custom.title}</h4>
                <p className="mt-2 text-[15px] leading-relaxed text-white/80">{s.custom.text}</p>
                <a href="#contact" onClick={onCustomPlan}>
                  {s.custom.link}
                </a>
              </div>
            </div>
          </div>

          <div className="svc-how mt-8">
            <h4 className="type-heading text-2xl">{s.how.title}</h4>
            <p className="mt-2 text-ink-2">{s.how.example}</p>
            <ol className="how-steps">
              {s.how.steps.map((step) => (
                <li key={step.title}>
                  <span>
                    <b>{step.title}</b>{' '}
                    {step.text}
                  </span>
                </li>
              ))}
            </ol>
            <p className="mt-6 font-semibold">{s.how.onePlace}</p>
            <div className="how-plans">
              {s.how.plans.map((plan) => (
                <p key={plan.name}>
                  <b>{plan.name}</b> {plan.text}
                </p>
              ))}
            </div>
          </div>

          <div className="svc-how svc-how-start mt-5">
            <h4 className="type-heading text-2xl">{s.start.title}</h4>
            <ol className="start-steps">
              {s.start.steps.map((step) => (
                <li key={step.title}>
                  <b>{step.title}</b>{' '}
                  {step.text}
                </li>
              ))}
            </ol>
          </div>

          <div className="svc-footer">
            <a href="#contact" onClick={onVideoCall} className="svc-cta-primary">
              {s.videoCall}
            </a>
            <a href="#offers" onClick={onSeeOffers} className="svc-link">
              {offerOn ? s.seeNewYearPrices : s.seePrices}
            </a>
          </div>
        </article>
      </div>
    </section>
  );
};
