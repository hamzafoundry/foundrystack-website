import React, { useEffect, useState } from 'react';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { ServicesSection } from './components/ServicesSection';
import { OffersSection } from './components/OffersSection';
import { ExamplesSection } from './components/ExamplesSection';
import { ApproachSection } from './components/ApproachSection';
import { AboutSection } from './components/AboutSection';
import { CtaBanner } from './components/CtaBanner';
import { ContactSection, ProjectTypePreselect } from './components/ContactSection';
import { Footer } from './components/Footer';
import { Snow } from './components/Snow';
import { useOffer } from './lib/useOffer';

/** Positions in t.contact.fields.projectTypeOptions */
const ANSWERING_LEADS = 0;
const SOMETHING_ELSE = 3;

export default function App() {
  const [preselect, setPreselect] = useState<ProjectTypePreselect>({ index: 0, tick: 0 });

  const offerOn = useOffer();
  // index.html sets this class before the first paint; keep it right if the offer ends while the page is open
  useEffect(() => {
    document.documentElement.classList.toggle('offer-on', offerOn);
  }, [offerOn]);

  const scrollTo = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });

  const scrollToContact = (projectTypeIndex?: number) => {
    if (projectTypeIndex !== undefined) {
      setPreselect((p) => ({ index: projectTypeIndex, tick: p.tick + 1 }));
    }
    scrollTo('contact');
  };

  const contactLink = (projectTypeIndex: number) => (e: React.MouseEvent) => {
    e.preventDefault();
    scrollToContact(projectTypeIndex);
  };

  const seeOffers = (e: React.MouseEvent) => {
    e.preventDefault();
    scrollTo('offers');
  };

  return (
    <div className="min-h-screen bg-ground text-ink flex flex-col">
      <a
        href="#contact"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:start-3 focus:z-[70] focus:bg-surface focus:px-4 focus:py-2 focus:rounded-[3px]"
      >
        Skip to contact
      </a>

      <Navbar onOpenContact={() => scrollToContact()} />

      <main className="flex-grow">
        <Hero onDiscussProject={() => scrollToContact()} onSeeOffers={seeOffers} />
        <ServicesSection onVideoCall={contactLink(ANSWERING_LEADS)} onCustomPlan={contactLink(SOMETHING_ELSE)} onSeeOffers={seeOffers} />
        <OffersSection onContact={contactLink(ANSWERING_LEADS)} />
        <ExamplesSection />
        <ApproachSection />
        <AboutSection />
        <CtaBanner onDiscussProject={() => scrollToContact()} />
        <ContactSection preselect={preselect} />
      </main>

      <Footer />
      <Snow />
    </div>
  );
}
