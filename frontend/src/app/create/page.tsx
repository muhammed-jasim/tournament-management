'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

export default function CreateTournamentPage() {
  const router = useRouter();
  const [name, setName] = useState('');
  const [location, setLocation] = useState('');
  const [winPoints, setWinPoints] = useState(3);
  const [drawPoints, setDrawPoints] = useState(1);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch('http://localhost:8000/api/tournaments/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, location, win_points: winPoints, draw_points: drawPoints })
      });
      if (res.ok) {
        const data = await res.json();
        router.push(`/admin/tournament/${data.id}`);
      } else {
        alert('Failed to create tournament');
      }
    } catch (err) {
      alert('Error creating tournament');
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-neutral-950 text-neutral-50 p-8 font-sans">
      <div className="max-w-4xl mx-auto space-y-8">
        <header className="border-b border-neutral-800 pb-6">
          <h1 className="text-3xl font-bold text-white">Create Tournament</h1>
          <p className="text-neutral-400 mt-2">Set up a new tournament to start managing matches.</p>
        </header>

        <form onSubmit={handleSubmit} className="bg-neutral-900 border border-neutral-800 rounded-2xl p-6 space-y-4 max-w-md">
          <div>
            <label className="block text-sm font-medium text-neutral-400 mb-1">Tournament Name</label>
            <input 
              type="text" 
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Summer Cup 2026"
              className="w-full bg-neutral-950 border border-neutral-800 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-emerald-500 transition-colors"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-neutral-400 mb-1">Location</label>
            <input 
              type="text" 
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="e.g. City Stadium"
              className="w-full bg-neutral-950 border border-neutral-800 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-emerald-500 transition-colors"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-neutral-400 mb-1">Points per Win</label>
              <input 
                type="number" 
                value={winPoints}
                onChange={(e) => setWinPoints(Number(e.target.value))}
                className="w-full bg-neutral-950 border border-neutral-800 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-emerald-500 transition-colors"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-neutral-400 mb-1">Points per Draw</label>
              <input 
                type="number" 
                value={drawPoints}
                onChange={(e) => setDrawPoints(Number(e.target.value))}
                className="w-full bg-neutral-950 border border-neutral-800 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-emerald-500 transition-colors"
              />
            </div>
          </div>
          <div className="flex gap-4 pt-4">
            <button 
              type="submit" 
              disabled={loading}
              className="text-sm font-medium bg-emerald-500 text-neutral-950 px-6 py-2 rounded-full hover:bg-emerald-400 transition-colors disabled:opacity-50"
            >
              {loading ? 'Creating...' : 'Create Tournament'}
            </button>
            <Link href="/" className="inline-block text-sm font-medium bg-neutral-800 text-white px-6 py-2 rounded-full hover:bg-neutral-700 transition-colors">
              Cancel
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
}
