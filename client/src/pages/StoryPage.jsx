import { ArrowUpRight, Flame, Leaf, Wine } from 'lucide-react';
import { Link } from 'react-router-dom';
import Footer from '../components/landing/Footer.jsx';
import Navbar from '../components/landing/Navbar.jsx';
import EditorialImage from '../components/ui/EditorialImage.jsx';
import EditorialReveal from '../components/ui/EditorialReveal.jsx';
import { media } from '../data/media.js';

const PILLARS = [
  {
    icon: Leaf,
    title: 'Seasonal Harvest',
    copy: 'Every morning begins with Tuscan growers, coastal line-caught fish and wild-foraged herbs.',
  },
  {
    icon: Flame,
    title: 'Open-Hearth Craft',
    copy: 'Oak and olive wood embers coax depth from hand-rolled pasta, dry-aged cuts and hearth breads.',
  },
  {
    icon: Wine,
    title: 'The Cellar Archive',
    copy: 'Over 420 biodynamic and reserve vintages curated for unhurried evening pairings.',
  },
];

const TEAM = [
  {
    name: 'Lorenzo Conti',
    role: 'Executive Chef',
    bio: 'Trained in Florence and Modena, Lorenzo leads AMBRA’s hearth kitchen with quiet precision.',
    img: media.story.avatars[1].src,
  },
  {
    name: 'Chiara Ferretti',
    role: 'Head Sommelier',
    bio: 'Curator of our oak-lined cellar, championing small-estate Piedmont and Tuscan producers.',
    img: media.story.avatars[0].src,
  },
  {
    name: 'Amara Bellucci',
    role: 'Maître d’ & Founder',
    bio: 'Shapes the pacing, warmth and quiet theatre of every evening across all four rooms.',
    img: media.story.avatars[2].src,
  },
];

/**
 * Our Story & Culinary Philosophy Page (/story) extending AMBRA's warm
 * editorial typography and chef showcase.
 */
export default function StoryPage() {
  return (
    <div className="min-h-screen bg-cream text-ink">
      <Navbar />

      <main>
        <section className="border-b border-hairline bg-cream-deep/45">
          <div className="ambra-shell py-14 sm:py-20">
            <EditorialReveal>
              <p className="ambra-eyebrow">Our Story &amp; Philosophy</p>
              <h1 className="mt-4 max-w-4xl font-display text-[clamp(2.8rem,6vw,5.6rem)] uppercase leading-[0.88] text-ink">
                Twelve years of fire, soil &amp; unhurried hospitality.
              </h1>
              <p className="mt-5 max-w-2xl text-base leading-relaxed text-ink-muted">
                Founded on Via del Sole, AMBRA was conceived as a private atelier rather than a
                bustling dining hall — sixteen tables, four distinct atmospheres, and a kitchen that
                listens to the season.
              </p>
            </EditorialReveal>
          </div>
        </section>

        <section className="ambra-shell py-14 sm:py-20">
          <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-14">
            <div className="overflow-hidden rounded-[2rem] shadow-card lg:col-span-6">
              <EditorialImage
                src={media.story.dining.src}
                alt={media.story.dining.alt}
                className="aspect-[4/3] w-full object-cover"
              />
            </div>

            <div className="space-y-6 lg:col-span-6">
              <p className="ambra-eyebrow">The Atelier</p>
              <h2 className="font-display text-4xl uppercase leading-[0.94] text-ink sm:text-5xl">
                Cooking with restraint, serving with grace.
              </h2>
              <p className="text-[15px] leading-relaxed text-ink-muted">
                Our menu shifts with the micro-seasons: white truffles from San Miniato in late
                autumn, line-caught sea bass and tender artichokes in spring, and sun-ripened figs
                over warm soufflé in high summer.
              </p>
              <div className="flex flex-wrap gap-3 pt-2">
                <Link
                  to="/reserve"
                  className="inline-flex items-center gap-2 rounded-full bg-burgundy px-6 py-3 text-xs font-bold uppercase tracking-[0.16em] text-cream transition hover:bg-burgundy-dark"
                >
                  Reserve a Table
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <Link
                  to="/menu"
                  className="inline-flex items-center gap-2 rounded-full border border-hairline bg-white px-6 py-3 text-xs font-bold uppercase tracking-[0.16em] text-ink transition hover:border-burgundy hover:text-burgundy"
                >
                  View the Menu
                </Link>
              </div>
            </div>
          </div>

          {/* Three Pillars */}
          <div className="mt-16 grid gap-6 border-t border-hairline pt-14 md:grid-cols-3">
            {PILLARS.map((pillar) => {
              const Icon = pillar.icon;
              return (
                <div key={pillar.title} className="ambra-card p-6 sm:p-7">
                  <span className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-burgundy-soft text-burgundy">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <h3 className="mt-5 font-display text-2xl uppercase text-ink">{pillar.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-ink-muted">{pillar.copy}</p>
                </div>
              );
            })}
          </div>

          {/* Chef & Leadership Showcase */}
          <div className="mt-16 border-t border-hairline pt-14">
            <p className="ambra-eyebrow">The Kitchen &amp; Room</p>
            <h2 className="mt-3 font-display text-4xl uppercase text-ink sm:text-5xl">
              Stewards of the Evening
            </h2>

            <div className="mt-8 grid gap-6 md:grid-cols-3">
              {TEAM.map((person) => (
                <article key={person.name} className="ambra-card flex items-start gap-4 p-6">
                  <EditorialImage
                    src={person.img}
                    alt={person.name}
                    className="h-16 w-16 shrink-0 rounded-full border-2 border-cream object-cover shadow-sm"
                  />
                  <div>
                    <h3 className="font-display text-2xl text-ink">{person.name}</h3>
                    <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-burgundy">
                      {person.role}
                    </p>
                    <p className="mt-2 text-xs leading-relaxed text-ink-muted">{person.bio}</p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
