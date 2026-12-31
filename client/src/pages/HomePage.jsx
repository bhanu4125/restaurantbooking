import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import EnvironmentSection from '../components/landing/EnvironmentSection.jsx';
import Footer from '../components/landing/Footer.jsx';
import HeroMedia from '../components/landing/HeroMedia.jsx';
import HeroTop from '../components/landing/HeroTop.jsx';
import Navbar from '../components/landing/Navbar.jsx';
import OccasionsCarousel from '../components/landing/OccasionsCarousel.jsx';
import QuickBookDrawer from '../components/landing/QuickBookDrawer.jsx';
import SignatureMenu from '../components/landing/SignatureMenu.jsx';
import StorySocialProof from '../components/landing/StorySocialProof.jsx';
import StoryStatement from '../components/landing/StoryStatement.jsx';
import TestimonialsSection from '../components/landing/TestimonialsSection.jsx';
import EditorialReveal from '../components/ui/EditorialReveal.jsx';

/**
 * AMBRA Landing Page — warm editorial composition wired with live API
 * hydration, scroll reveals, and the QuickBookDrawer reservation flow.
 */
export default function HomePage() {
  const { hash } = useLocation();
  const [quickBookOpen, setQuickBookOpen] = useState(false);
  const [quickBookZone, setQuickBookZone] = useState('All Rooms');

  useEffect(() => {
    if (!hash) return;
    const target = document.getElementById(hash.slice(1));
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, [hash]);

  const openQuickBook = (zoneName = 'All Rooms') => {
    setQuickBookZone(typeof zoneName === 'string' ? zoneName : 'All Rooms');
    setQuickBookOpen(true);
  };

  return (
    <div className="min-h-screen overflow-x-clip bg-cream text-ink">
      <Navbar />

      <main>
        {/* Hero top row */}
        <EditorialReveal distance={16} duration={0.55} amount={0.05}>
          <HeroTop onReserve={() => openQuickBook()} />
        </EditorialReveal>

        {/* Hero media + floating reservation card */}
        <EditorialReveal delay={0.08} distance={20} amount={0.08}>
          <HeroMedia onReserve={() => openQuickBook()} />
        </EditorialReveal>

        {/* Story — social proof + metrics statement */}
        <section id="our-story" className="scroll-mt-20 bg-cream pb-16 pt-2 sm:pb-20 lg:pb-24">
          <div className="ambra-shell">
            <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-14 xl:gap-20">
              <EditorialReveal distance={22}>
                <StorySocialProof />
              </EditorialReveal>
              <EditorialReveal delay={0.1} distance={22}>
                <StoryStatement />
              </EditorialReveal>
            </div>
          </div>
        </section>

        {/* Signature menu preview — live from /api/menu?signature=true */}
        <EditorialReveal>
          <SignatureMenu />
        </EditorialReveal>

        {/* Interactive rooms bento */}
        <EditorialReveal>
          <EnvironmentSection onReserveZone={(zoneName) => openQuickBook(zoneName)} />
        </EditorialReveal>

        {/* Category carousel → filtered /menu */}
        <EditorialReveal>
          <OccasionsCarousel />
        </EditorialReveal>

        {/* Guest testimonials — live from /api/reviews */}
        <EditorialReveal>
          <TestimonialsSection />
        </EditorialReveal>
      </main>

      <EditorialReveal distance={16}>
        <Footer />
      </EditorialReveal>

      <QuickBookDrawer
        isOpen={quickBookOpen}
        onClose={() => setQuickBookOpen(false)}
        initialZone={quickBookZone}
      />
    </div>
  );
}
