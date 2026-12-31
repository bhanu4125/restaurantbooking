import { ArrowUpRight, BarChart3, CalendarDays, LayoutGrid, UtensilsCrossed } from 'lucide-react';
import { Link } from 'react-router-dom';

const QUICK_LINKS = [
  {
    to: '/admin/floor',
    title: 'Live Floor Manager',
    desc: 'Toggle table statuses and check in arriving guests.',
    icon: LayoutGrid,
  },
  {
    to: '/admin/reservations',
    title: 'Reservations',
    desc: 'Filter seatings, seat parties, or record walk-ins.',
    icon: CalendarDays,
  },
  {
    to: '/admin/menu',
    title: 'Menu CRUD',
    desc: 'Update seasonal dishes, prices, and signature flags.',
    icon: UtensilsCrossed,
  },
  {
    to: '/admin/analytics',
    title: 'Analytics',
    desc: 'Inspect covers, peak hours, and zone occupancy.',
    icon: BarChart3,
  },
];

/**
 * /admin index overview page.
 */
export default function AdminDashboardPage() {
  return (
    <div className="space-y-8">
      <div>
        <p className="ambra-eyebrow">Welcome</p>
        <h1 className="mt-2 font-display text-4xl uppercase text-ink">Evening Overview</h1>
        <p className="mt-2 max-w-2xl text-sm text-ink-muted">
          Monitor live dining room capacity, manage reservations and waitlist queues, and curate
          AMBRA&rsquo;s seasonal menu in real time.
        </p>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        {QUICK_LINKS.map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.to}
              to={item.to}
              className="ambra-card group flex items-start justify-between gap-4 p-6 transition hover:border-burgundy/40"
            >
              <div className="flex items-start gap-4">
                <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-burgundy-soft text-burgundy">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <h2 className="font-display text-2xl text-ink group-hover:text-burgundy">
                    {item.title}
                  </h2>
                  <p className="mt-1 text-sm text-ink-muted">{item.desc}</p>
                </div>
              </div>
              <ArrowUpRight
                className="h-5 w-5 shrink-0 text-ink-soft transition group-hover:text-burgundy"
                aria-hidden="true"
              />
            </Link>
          );
        })}
      </div>
    </div>
  );
}
