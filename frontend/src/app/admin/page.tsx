'use client';

import { useState, Suspense, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import { Settings, Plus, Activity, Goal, FileWarning, Users } from 'lucide-react';

function AdminDashboard() {
  const searchParams = useSearchParams();
  const defaultMatchId = searchParams.get('matchId') || '';
  const [matchId, setMatchId] = useState(defaultMatchId);
  const [team, setTeam] = useState<'home' | 'away'>('home');
  const [minute, setMinute] = useState('');
  const [status, setStatus] = useState('');

  const [playerId, setPlayerId] = useState('');
  const [matchData, setMatchData] = useState<any>(null);

  // Fetch match details to get players
  useEffect(() => {
    if (matchId && matchId.length > 20) {
      fetch(`http://localhost:8000/api/matches/${matchId}/`)
        .then(res => res.ok ? res.json() : null)
        .then(data => setMatchData(data))
        .catch(() => setMatchData(null));
    } else {
      setMatchData(null);
    }
  }, [matchId]);

  const sendEvent = async (type: string) => {
    if (!matchId) {
      alert("Enter a match ID first");
      return;
    }

    try {
      const payload: any = {
        type,
        team,
        minute: parseInt(minute) || 0,
      };
      if (playerId) payload.primary_player_id = playerId;

      const res = await fetch(`http://localhost:8000/api/matches/${matchId}/events/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (res.ok) {
        setStatus(`Successfully sent ${type} event!`);
        setTimeout(() => setStatus(''), 3000);
      } else {
        setStatus(`Failed to send event.`);
      }
    } catch (err) {
      setStatus(`Error: ${err}`);
    }
  };

  return (
    <div className="min-h-screen bg-neutral-950 text-neutral-50 p-8 font-sans">
      <div className="max-w-4xl mx-auto space-y-8">
        <header className="flex items-center gap-4 border-b border-neutral-800 pb-6">
          <div className="w-12 h-12 rounded-xl bg-emerald-500/10 flex items-center justify-center border border-emerald-500/20">
            <Settings className="w-6 h-6 text-emerald-500" />
          </div>
          <div>
            <h1 className="text-3xl font-bold">Organizer Dashboard</h1>
            <p className="text-neutral-400">Manage matches, events, and broadcast to fans.</p>
          </div>
        </header>

        <div className="grid md:grid-cols-2 gap-8">
          
          {/* Match Context Panel */}
          <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-6 space-y-6">
            <h2 className="text-xl font-semibold flex items-center gap-2">
              <Activity className="w-5 h-5 text-emerald-500" />
              Active Match Context
            </h2>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-neutral-400 mb-2">Match ID</label>
                <input 
                  type="text" 
                  value={matchId}
                  onChange={(e) => setMatchId(e.target.value)}
                  placeholder="e.g., a1b2c3d4..."
                  className="w-full bg-neutral-950 border border-neutral-800 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-emerald-500 transition-colors"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <button
                  onClick={() => setTeam('home')}
                  className={`py-3 rounded-xl border font-medium transition-colors ${team === 'home' ? 'bg-emerald-500/10 border-emerald-500 text-emerald-400' : 'bg-neutral-950 border-neutral-800 text-neutral-400 hover:border-neutral-700'}`}
                >
                  Home Team
                </button>
                <button
                  onClick={() => setTeam('away')}
                  className={`py-3 rounded-xl border font-medium transition-colors ${team === 'away' ? 'bg-cyan-500/10 border-cyan-500 text-cyan-400' : 'bg-neutral-950 border-neutral-800 text-neutral-400 hover:border-neutral-700'}`}
                >
                  Away Team
                </button>
              </div>

              <div>
                <label className="block text-sm font-medium text-neutral-400 mb-2">Match Minute</label>
                <input 
                  type="number" 
                  value={minute}
                  onChange={(e) => setMinute(e.target.value)}
                  placeholder="45"
                  className="w-full bg-neutral-950 border border-neutral-800 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-emerald-500 transition-colors"
                />
              </div>

              {matchData && (
                <div>
                  <label className="block text-sm font-medium text-neutral-400 mb-2">Select Player (for events)</label>
                  <select 
                    value={playerId}
                    onChange={(e) => setPlayerId(e.target.value)}
                    className="w-full bg-neutral-950 border border-neutral-800 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-emerald-500 transition-colors"
                  >
                    <option value="">Unknown / None</option>
                    {matchData[team === 'home' ? 'home_team' : 'away_team']?.players?.map((p: any) => (
                      <option key={p.id} value={p.id}>{p.name}</option>
                    ))}
                  </select>
                </div>
              )}
            </div>
          </div>

          {/* Actions Panel */}
          <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-6 space-y-6">
            <h2 className="text-xl font-semibold flex items-center gap-2">
              <Plus className="w-5 h-5 text-emerald-500" />
              Trigger Event
            </h2>
            
            <div className="grid grid-cols-2 gap-4">
              <button 
                onClick={() => sendEvent('goal')}
                className="flex flex-col items-center justify-center gap-3 p-6 rounded-xl border border-neutral-800 bg-neutral-950 hover:border-emerald-500 hover:bg-emerald-500/5 transition-all group"
              >
                <Goal className="w-8 h-8 text-neutral-400 group-hover:text-emerald-500 transition-colors" />
                <span className="font-medium">Goal</span>
              </button>
              
              <button 
                onClick={() => sendEvent('yellow_card')}
                className="flex flex-col items-center justify-center gap-3 p-6 rounded-xl border border-neutral-800 bg-neutral-950 hover:border-yellow-500 hover:bg-yellow-500/5 transition-all group"
              >
                <FileWarning className="w-8 h-8 text-neutral-400 group-hover:text-yellow-500 transition-colors" />
                <span className="font-medium">Yellow Card</span>
              </button>

              <button 
                onClick={() => sendEvent('red_card')}
                className="flex flex-col items-center justify-center gap-3 p-6 rounded-xl border border-neutral-800 bg-neutral-950 hover:border-red-500 hover:bg-red-500/5 transition-all group"
              >
                <FileWarning className="w-8 h-8 text-neutral-400 group-hover:text-red-500 transition-colors" />
                <span className="font-medium">Red Card</span>
              </button>

              <button 
                onClick={() => sendEvent('substitution')}
                className="flex flex-col items-center justify-center gap-3 p-6 rounded-xl border border-neutral-800 bg-neutral-950 hover:border-blue-500 hover:bg-blue-500/5 transition-all group"
              >
                <Users className="w-8 h-8 text-neutral-400 group-hover:text-blue-500 transition-colors" />
                <span className="font-medium">Substitution</span>
              </button>
            </div>

            {status && (
              <div className="p-4 rounded-lg bg-neutral-800 border border-neutral-700 text-sm text-emerald-400">
                {status}
              </div>
            )}
            
            <p className="text-xs text-neutral-500 mt-4 text-center">
              Triggering an event automatically broadcasts via WebSockets and sends WhatsApp notifications.
            </p>
          </div>

        </div>
      </div>
    </div>
  );
}

export default function AdminPage() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <AdminDashboard />
    </Suspense>
  )
}
