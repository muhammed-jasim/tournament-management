'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Trophy, Calendar } from 'lucide-react';

export default function TournamentsPage() {
  const [tournaments, setTournaments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('http://localhost:8000/api/tournaments/')
      .then(res => res.json())
      .then(data => {
        setTournaments(data);
        setLoading(false);
      });
  }, []);

  return (
    <div className="min-h-screen bg-neutral-950 text-neutral-50 p-8 font-sans">
      <div className="max-w-4xl mx-auto space-y-8">
        <header className="border-b border-neutral-800 pb-6 flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-white">Tournaments</h1>
            <p className="text-neutral-400 mt-2">Explore active and upcoming local tournaments.</p>
          </div>
          <Link href="/" className="text-sm bg-neutral-800 px-4 py-2 rounded-full hover:bg-neutral-700">
            &larr; Home
          </Link>
        </header>

        {loading ? (
          <div className="text-center py-12 text-neutral-500">Loading tournaments...</div>
        ) : (
          <div className="grid md:grid-cols-2 gap-6">
            {tournaments.map((t) => (
              <Link key={t.id} href={`/tournaments/${t.id}`} className="block group">
                <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-6 hover:border-emerald-500 transition-colors">
                  <div className="w-12 h-12 rounded-xl bg-emerald-500/10 flex items-center justify-center mb-4 group-hover:bg-emerald-500/20 transition-colors">
                    <Trophy className="w-6 h-6 text-emerald-500" />
                  </div>
                  <h2 className="text-xl font-bold mb-2">{t.name}</h2>
                  <div className="flex items-center gap-4 text-sm text-neutral-400">
                    <span className="flex items-center gap-1"><Calendar className="w-4 h-4"/> {t.status}</span>
                    {t.location && <span>📍 {t.location}</span>}
                  </div>
                </div>
              </Link>
            ))}
            {tournaments.length === 0 && (
              <div className="col-span-2 text-center py-12 text-neutral-500 bg-neutral-900/50 rounded-2xl border border-neutral-800">
                <p>No tournaments available right now.</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
