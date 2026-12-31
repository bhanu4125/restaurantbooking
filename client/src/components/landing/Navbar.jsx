import { useState } from 'react';
import { Link } from 'react-router-dom';
import { CalendarDays, Menu, ShieldCheck, UserRound } from 'lucide-react';
import Drawer from '../ui/Drawer.jsx';
import { useAuth } from '../../hooks/useAuth.js';
import { useQuickReserve } from '../../hooks/useQuickReserve.js';
import { cn } from '../../utils/cn.js';

const LEFT_LINKS = [
  { label: 'Menu', to: '/menu' },
  { label: 'Our Story', to: '/story' },
];

const RIGHT_LINKS = [
  { label: 'Gallery', to: '/gallery' },
  { label: 'Contact', to: '/contact' },
];

const NAV_LINK_CLASSES =
  'relative inline-flex items-center py-1 text-[11px] font-bold uppercase tracking-[0.22em] text-ink/80 transition-colors duration-200 hover:text-burgundy';

const SUBTLE_LINK_CLASSES =
  'inline-flex items-center gap-1.5 rounded-full px-2 py-1 text-[10px] font-bold uppercase tracking-[0.18em] text-ink-soft transition hover:text-burgundy';

/**
 * Editorial AMBRA navbar:
 * left links (Menu, Our Story) · centered burgundy wordmark · right links
 * (Gallery, Contact) with a quiet My Bookings / Admin trigger. Thin top and
 * bottom hairlines frame the bar; below `md` the links move into a drawer.
 */
export default function Navbar({ className }) {
  const { isAuthenticated, isAdmin, user } = useAuth();
  const { openQuickReserve } = useQuickReserve();
  const [drawerOpen, setDrawerOpen] = useState(false);

  const closeDrawer = () => setDrawerOpen(false);

  return (
    <>
      <header
        className={cn(
          'sticky top-0 z-40 border-y border-hairline bg-cream/95 backdrop-blur-md supports-[backdrop-filter]:bg-cream/85',
          className,
        )}
      >
        {/* Thin editorial top rule */}
        <div className="h-[3px] w-full bg-burgundy" aria-hidden="true" />

        <div className="ambra-shell grid h-16 grid-cols-[1fr_auto_1fr] items-center gap-3 sm:h-[76px]">
          {/* Left: primary links / mobile menu trigger */}
          <div className="flex items-center justify-start">
            <nav className="hidden items-center gap-7 md:flex lg:gap-9" aria-label="Primary left">
              {LEFT_LINKS.map((link) => (
                <Link key={link.label} to={link.to} className={NAV_LINK_CLASSES}>
                  {link.label}
                </Link>
              ))}
            </nav>

            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="Open navigation menu"
              aria-expanded={drawerOpen}
              className="-ml-2 inline-flex h-10 w-10 items-center justify-center rounded-full text-ink transition hover:bg-cream-deep md:hidden"
            >
              <Menu className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>

          {/* Center: burgundy wordmark */}
          <Link
            to="/"
            aria-label="AMBRA — home"
            className="select-none font-display text-[2rem] leading-none tracking-[0.12em] text-burgundy transition-colors hover:text-burgundy-dark sm:text-[2.4rem]"
          >
            AMBRA
          </Link>

          {/* Right: secondary links + quiet account trigger */}
          <div className="flex items-center justify-end gap-4 lg:gap-7">
            <nav className="hidden items-center gap-7 md:flex lg:gap-9" aria-label="Primary right">
              {RIGHT_LINKS.map((link) => (
                <Link key={link.label} to={link.to} className={NAV_LINK_CLASSES}>
                  {link.label}
                </Link>
              ))}
            </nav>

            <span className="hidden h-4 w-px bg-hairline md:block" aria-hidden="true" />

            <div className="hidden items-center gap-1.5 md:flex">
              <button
                type="button"
                onClick={() => openQuickReserve()}
                className="inline-flex items-center gap-1.5 rounded-full bg-burgundy px-3.5 py-1.5 text-[10px] font-bold uppercase tracking-[0.16em] text-cream transition hover:bg-burgundy-dark"
              >
                <CalendarDays className="h-3 w-3" aria-hidden="true" />
                Reserve
              </button>
              {isAuthenticated ? (
                <>
                  <Link to="/account" className={SUBTLE_LINK_CLASSES}>
                    <UserRound className="h-3.5 w-3.5" aria-hidden="true" />
                    <span className="hidden lg:inline">
                      {user?.name?.split(' ')[0] ? `${user.name.split(' ')[0]}'s Bookings` : 'My Bookings'}
                    </span>
                    <span className="lg:hidden">My Bookings</span>
                  </Link>
                  {isAdmin && (
                    <Link to="/admin" className={SUBTLE_LINK_CLASSES}>
                      <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                      Admin
                    </Link>
                  )}
                </>
              ) : (
                <Link to="/login" className={SUBTLE_LINK_CLASSES}>
                  Sign in
                </Link>
              )}
            </div>

            {/* Mobile account shortcut */}
            <Link
              to={isAuthenticated ? '/account' : '/login'}
              aria-label={isAuthenticated ? 'My bookings' : 'Sign in'}
              className="inline-flex h-10 w-10 items-center justify-center rounded-full text-ink transition hover:bg-cream-deep md:hidden"
            >
              <UserRound className="h-[18px] w-[18px]" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </header>

      <Drawer
        isOpen={drawerOpen}
        onClose={closeDrawer}
        side="right"
        size="sm"
        title="AMBRA"
        description="Fine dining · Est. 2026"
      >
        <nav className="flex flex-col" aria-label="Mobile navigation">
          {[...LEFT_LINKS, ...RIGHT_LINKS].map((link) => (
            <Link
              key={link.label}
              to={link.to}
              onClick={closeDrawer}
              className="flex items-center justify-between border-b border-hairline py-4 font-display text-2xl uppercase tracking-[0.06em] text-ink transition-colors hover:text-burgundy"
            >
              {link.label}
              <span className="text-burgundy" aria-hidden="true">
                &rarr;
              </span>
            </Link>
          ))}
        </nav>

        <div className="mt-8 space-y-2">
          <button
            type="button"
            onClick={() => {
              closeDrawer();
              openQuickReserve();
            }}
            className="mb-3 flex w-full items-center justify-center gap-2 rounded-full bg-burgundy px-4 py-3 text-xs font-bold uppercase tracking-[0.16em] text-cream transition hover:bg-burgundy-dark"
          >
            <CalendarDays className="h-4 w-4" aria-hidden="true" />
            Quick Reserve
          </button>
          <p className="text-[10px] font-bold uppercase tracking-[0.24em] text-ink-soft">Your table</p>
          {isAuthenticated ? (
            <>
              <Link
                to="/account"
                onClick={closeDrawer}
                className="flex items-center gap-2 rounded-full border border-hairline px-4 py-2.5 text-xs font-bold uppercase tracking-[0.16em] text-ink transition hover:border-burgundy hover:text-burgundy"
              >
                <UserRound className="h-4 w-4" aria-hidden="true" />
                My Bookings
              </Link>
              {isAdmin && (
                <Link
                  to="/admin"
                  onClick={closeDrawer}
                  className="flex items-center gap-2 rounded-full border border-hairline px-4 py-2.5 text-xs font-bold uppercase tracking-[0.16em] text-ink transition hover:border-burgundy hover:text-burgundy"
                >
                  <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                  Admin
                </Link>
              )}
            </>
          ) : (
            <Link
              to="/login"
              onClick={closeDrawer}
              className="flex items-center gap-2 rounded-full border border-hairline px-4 py-2.5 text-xs font-bold uppercase tracking-[0.16em] text-ink transition hover:border-burgundy hover:text-burgundy"
            >
              <UserRound className="h-4 w-4" aria-hidden="true" />
              Sign in / My Bookings
            </Link>
          )}
        </div>

        <div className="mt-10 rounded-2xl bg-cream-deep/70 p-5">
          <p className="text-[10px] font-bold uppercase tracking-[0.24em] text-burgundy">Reservations</p>
          <p className="mt-2 text-sm leading-relaxed text-ink-muted">
            Open daily from 9:00 AM to 11:00 PM.
            <br />
            12 Via del Sole, Florence
          </p>
        </div>
      </Drawer>
    </>
  );
}
