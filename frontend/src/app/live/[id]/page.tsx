'use client';

import { useEffect, useState } from 'react';
import { Activity, Clock, Users } from 'lucide-react';
import { useParams } from 'next/navigation';

export default function LiveMatch() {
  const params = useParams();
  const matchId = params.id as string;
  const [events, setEvents] = useState<any[]>([]);
  const [score, setScore] = useState({ home: 0, away: 0 });
  const [status, setStatus] = useState('first_half');

  useEffect(() => {
    // Connect to Django Channels WebSocket
    const ws = new WebSocket(`ws://localhost:8000/ws/matches/${matchId}/`);

    ws.onopen = () => {
      console.log('Connected to match stream');
    };

    ws.onmessage = (event) => {
      const data = JSON.parse(event.data);
      if (data.eventType === 'new_event') {
        setEvents((prev) => [data.payload, ...prev]);
        if (data.payload.type === 'goal') {
          setScore((prev) => ({
            ...prev,
            [data.payload.team === 'home' ? 'home' : 'away']: prev[data.payload.team === 'home' ? 'home' : 'away'] + 1,
          }));
        }
      }
    };

    ws.onclose = () => {
      console.log('Disconnected from match stream');
    };

    return () => {
      ws.close();
    };
  }, [matchId]);

  return (
    <div className="min-h-screen bg-neutral-950 text-neutral-50 font-sans p-4 md:p-8">
      <div className="max-w-4xl mx-auto space-y-8">
        
        {/* Match Header */}
        <div className="bg-neutral-900/80 border border-neutral-800 rounded-3xl p-8 backdrop-blur-xl relative overflow-hidden">
          <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-emerald-500 via-cyan-500 to-emerald-500" />
          
          <div className="flex items-center justify-between">
            <div className="flex flex-col items-center gap-4 w-1/3">
              <div className="w-24 h-24 rounded-full bg-neutral-800 flex items-center justify-center">
                <Users className="w-8 h-8 text-neutral-500" />
              </div>
              <h2 className="text-2xl font-bold text-center">Home Team</h2>
            </div>
            
            <div className="flex flex-col items-center gap-2 w-1/3">
              <div className="flex items-center gap-1 px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-400 text-sm font-medium border border-emerald-500/20 mb-2">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                </span>
                LIVE
              </div>
              <div className="text-6xl font-black tracking-tighter">
                {score.home} - {score.away}
              </div>
              <div className="flex items-center gap-2 text-neutral-400">
                <Clock className="w-4 h-4" />
                <span>{status === 'first_half' ? '1st Half' : status === 'second_half' ? '2nd Half' : status}</span>
              </div>
            </div>

            <div className="flex flex-col items-center gap-4 w-1/3">
              <div className="w-24 h-24 rounded-full bg-neutral-800 flex items-center justify-center">
                <Users className="w-8 h-8 text-neutral-500" />
              </div>
              <h2 className="text-2xl font-bold text-center">Away Team</h2>
            </div>
          </div>
        </div>

        {/* Match Timeline */}
        <div className="bg-neutral-900/50 border border-neutral-800 rounded-3xl p-8">
          <div className="flex items-center gap-3 mb-8">
            <Activity className="w-5 h-5 text-emerald-500" />
            <h3 className="text-xl font-semibold">Live Commentary</h3>
          </div>

          <div className="space-y-6">
            {events.length === 0 ? (
              <p className="text-neutral-500 text-center py-8">Waiting for match events...</p>
            ) : (
              events.map((event, idx) => (
                <div key={idx} className="flex gap-4 items-start">
                  <div className="w-12 text-right font-medium text-emerald-500 pt-1">
                    {event.minute}'
                  </div>
                  <div className="w-2 h-2 rounded-full bg-neutral-700 mt-2" />
                  <div className="flex-1 bg-neutral-800/50 rounded-xl p-4 border border-neutral-700/50">
                    <span className="font-semibold text-white capitalize">{event.type}</span>
                    <span className="text-neutral-400 ml-2">by {event.primary_player?.name || 'Unknown'}</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

      </div>
    </div>
  );
}
