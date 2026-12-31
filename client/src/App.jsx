import { motion } from 'framer-motion';
import { CalendarDays, Wine } from 'lucide-react';
import { Link, Route, Routes } from 'react-router-dom';

function HomePage() {
  return (
    <main className="min-h-screen bg-stone-50 px-6 py-20 text-stone-900">
      <div className="mx-auto max-w-5xl">
        <motion.p
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="text-xs font-semibold uppercase tracking-[0.35em] text-red-900"
        >
          Fine Dining · Est. 2026
        </motion.p>
        <motion.h1
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="mt-4 text-6xl font-black tracking-tight sm:text-8xl"
        >
          AMBRA
        </motion.h1>
        <p className="mt-6 max-w-xl text-lg text-stone-600">
          Reservations, tables and evenings composed with quiet precision.
          The digital atelier is being prepared.
        </p>
        <div className="mt-8 flex flex-wrap items-center gap-4">
          <Link
            to="/"
            className="inline-flex items-center gap-2 rounded-full bg-red-900 px-6 py-3 text-sm font-semibold text-white"
          >
            <CalendarDays className="h-4 w-4" />
            Reserve a table
          </Link>
          <span className="inline-flex items-center gap-2 text-sm text-stone-500">
            <Wine className="h-4 w-4" />
            Curated cellar · Seasonal menu
          </span>
        </div>
      </div>
    </main>
  );
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
    </Routes>
  );
}
