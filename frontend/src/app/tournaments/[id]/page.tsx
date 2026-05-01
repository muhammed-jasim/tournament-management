'use client';

import { useState, useEffect, useRef } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { Trophy, Activity, Download, Shield } from 'lucide-react';
import * as htmlToImage from 'html-to-image';

export default function PublicTournamentPage() {
  const params = useParams();
  const id = params.id as string;
  
  const [tournament, setTournament] = useState<any>(null);
  const [pointsTable, setPointsTable] = useState<any[]>([]);
  const [topScorers, setTopScorers] = useState<any[]>([]);
  const [bgColor, setBgColor] = useState('#0a0a0a');
  const [selectedTeamId, setSelectedTeamId] = useState<string | null>(null);

  const tableRef = useRef<HTMLDivElement>(null);
  const scorersRef = useRef<HTMLDivElement>(null);

  const downloadAsJpg = async (elementRef: React.RefObject<HTMLDivElement>, filename: string) => {
    if (elementRef.current) {
      try {
        const dataUrl = await htmlToImage.toJpeg(elementRef.current, { quality: 0.95, backgroundColor: bgColor });
        const link = document.createElement('a');
        link.href = dataUrl;
        link.download = `${filename}.jpg`;
        link.click();
      } catch (err) {
        console.error('Failed to capture image', err);
        alert('Failed to generate image. Try another browser or check console.');
      }
    }
  };

  useEffect(() => {
    const fetchData = () => {
      fetch(`http://localhost:8000/api/tournaments/${id}/`)
        .then(res => res.json())
        .then(data => setTournament(data));
        
      fetch(`http://localhost:8000/api/tournaments/${id}/points_table/`)
        .then(res => res.json())
        .then(data => setPointsTable(data));

      fetch(`http://localhost:8000/api/tournaments/${id}/top_scorers/`)
        .then(res => res.json())
        .then(data => setTopScorers(data));
    };

    fetchData(); // initial fetch
    const interval = setInterval(fetchData, 5000); // auto fetch every 5 seconds
    
    return () => clearInterval(interval);
  }, [id]);

  if (!tournament) return <div className="p-8 text-white">Loading...</div>;

  return (
    <div className="min-h-screen bg-neutral-950 text-neutral-50 p-8 font-sans">
      <div className="max-w-5xl mx-auto space-y-8">
        
        {/* Header */}
        <header className="bg-neutral-900/80 border border-neutral-800 rounded-3xl p-8 backdrop-blur-xl relative overflow-hidden">
          <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-emerald-500 via-cyan-500 to-emerald-500" />
          <div className="flex justify-between items-start">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <Trophy className="w-8 h-8 text-emerald-500" />
                <h1 className="text-4xl font-bold text-white">{tournament.name}</h1>
              </div>
              <p className="text-neutral-400 text-lg">{tournament.location || 'Local Tournament'}</p>
            </div>
            <div className="flex gap-2">
              <Link href={`/admin/tournament/${id}`} className="bg-emerald-500/10 text-emerald-400 px-4 py-2 rounded-full text-sm font-medium hover:bg-emerald-500/20">
                Admin Panel
              </Link>
              <Link href="/tournaments" className="bg-neutral-800 px-4 py-2 rounded-full text-sm font-medium hover:bg-neutral-700">
                Back
              </Link>
            </div>
          </div>
        </header>

        <div className="grid lg:grid-cols-3 gap-8">
          
          <div className="lg:col-span-2 space-y-8">
            <div ref={tableRef} className="bg-neutral-900 border border-neutral-800 rounded-2xl p-6 relative">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold flex items-center gap-2">
                  <Activity className="w-6 h-6 text-emerald-500" /> Points Table
                </h2>
                <div className="flex gap-4 items-center">
                  <div className="flex items-center gap-2">
                    <label className="text-xs text-neutral-400">BG Color:</label>
                    <input 
                      type="color" 
                      value={bgColor} 
                      onChange={e => setBgColor(e.target.value)} 
                      className="w-6 h-6 rounded cursor-pointer border-0 p-0"
                    />
                  </div>
                  <button onClick={() => downloadAsJpg(tableRef, 'points_table')} className="text-xs flex items-center gap-1 bg-neutral-800 text-neutral-300 hover:text-white px-3 py-1.5 rounded-lg transition-colors">
                    <Download className="w-3 h-3" /> Save JPG
                  </button>
                </div>
              </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="text-neutral-400 border-b border-neutral-800">
                    <th className="pb-3 font-medium">Team</th>
                    <th className="pb-3 font-medium text-center">P</th>
                    <th className="pb-3 font-medium text-center">W</th>
                    <th className="pb-3 font-medium text-center">D</th>
                    <th className="pb-3 font-medium text-center">L</th>
                    <th className="pb-3 font-medium text-center">GD</th>
                    <th className="pb-3 font-medium text-center text-emerald-400">Pts</th>
                  </tr>
                </thead>
                <tbody>
                  {pointsTable.map((row: any, i: number) => (
                    <tr key={row.id} className="border-b border-neutral-800/50 hover:bg-neutral-800/20 transition-colors">
                      <td className="py-4 font-medium flex items-center gap-3">
                        <div className="w-6 text-center text-neutral-500">{i + 1}</div>
                        {row.logo_url ? (
                          <img src={row.logo_url} alt={row.name} className="w-8 h-8 rounded-full object-cover bg-neutral-800" />
                        ) : (
                          <div className="w-8 h-8 rounded-full bg-neutral-800 flex items-center justify-center text-xs font-bold text-white">
                            {row.name.substring(0,2).toUpperCase()}
                          </div>
                        )}
                        <span className="text-white">{row.name}</span>
                      </td>
                      <td className="py-4 text-center text-neutral-400">{row.p}</td>
                      <td className="py-4 text-center text-neutral-400">{row.w}</td>
                      <td className="py-4 text-center text-neutral-400">{row.d}</td>
                      <td className="py-4 text-center text-neutral-400">{row.l}</td>
                      <td className="py-4 text-center text-neutral-400">{row.gd}</td>
                      <td className="py-4 text-center font-bold text-emerald-400 text-lg">{row.pts}</td>
                    </tr>
                  ))}
                  {pointsTable.length === 0 && (
                    <tr><td colSpan={7} className="py-8 text-center text-neutral-500">No match data available yet.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
            </div>

          {/* Teams & Squads Section */}
          <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-6">
            <h2 className="text-2xl font-bold mb-6">Teams & Squads</h2>
            
            {tournament.teams && tournament.teams.length > 0 ? (
              <div className="flex flex-col lg:flex-row gap-8">
                
                {/* Team Selector List */}
                <div className="lg:w-1/3 flex flex-col gap-2 max-h-96 overflow-y-auto pr-2 custom-scrollbar">
                  {tournament.teams.map((team: any) => (
                    <button
                      key={team.id}
                      onClick={() => setSelectedTeamId(team.id)}
                      className={`flex items-center gap-3 p-3 rounded-xl border text-left transition-all ${
                        (selectedTeamId === team.id || (!selectedTeamId && tournament.teams[0].id === team.id))
                          ? 'bg-emerald-500/10 border-emerald-500/50 text-white'
                          : 'bg-neutral-950 border-neutral-800 text-neutral-400 hover:border-neutral-700'
                      }`}
                    >
                      {team.logo_url ? (
                        <img src={team.logo_url} alt={team.name} className="w-10 h-10 rounded-full object-cover bg-black" />
                      ) : (
                        <div className="w-10 h-10 rounded-full bg-neutral-800 flex items-center justify-center font-bold text-white text-xs">
                          {team.name.substring(0,2).toUpperCase()}
                        </div>
                      )}
                      <span className="font-bold truncate">{team.name}</span>
                    </button>
                  ))}
                </div>

                {/* Selected Team Details */}
                <div className="lg:w-2/3">
                  {(() => {
                    const team = tournament.teams.find((t: any) => t.id === (selectedTeamId || tournament.teams[0].id));
                    if (!team) return null;
                    return (
                      <div className="bg-neutral-950 border border-neutral-800 rounded-xl p-6 relative overflow-hidden">
                        <div className="absolute top-0 right-0 p-8 opacity-5">
                          <Shield className="w-48 h-48" />
                        </div>
                        <div className="flex items-center gap-4 mb-6 border-b border-neutral-800 pb-6 relative z-10">
                          {team.logo_url ? (
                            <img src={team.logo_url} alt={team.name} className="w-16 h-16 rounded-full object-cover bg-neutral-800 shadow-xl" />
                          ) : (
                            <div className="w-16 h-16 rounded-full bg-neutral-800 flex items-center justify-center font-bold text-white text-xl shadow-xl">
                              {team.name.substring(0,2).toUpperCase()}
                            </div>
                          )}
                          <div>
                            <h3 className="text-2xl font-black text-white">{team.name}</h3>
                            {team.manager_name && <p className="text-sm font-medium text-emerald-400 mt-1">Manager: {team.manager_name}</p>}
                          </div>
                        </div>
                        
                        <div className="relative z-10">
                          <h4 className="text-neutral-500 font-bold uppercase tracking-wider text-xs mb-4">Player Roster ({team.players?.length || 0})</h4>
                          <ul className="space-y-2 max-h-72 overflow-y-auto pr-2 custom-scrollbar">
                            {team.players?.map((player: any) => (
                              <li key={player.id} className="text-sm flex justify-between items-center bg-neutral-900/80 p-3 rounded-lg border border-white/5 hover:border-white/10 transition-colors">
                                <div className="flex items-center gap-3">
                                  <span className="w-8 h-8 rounded bg-black/50 flex items-center justify-center font-mono text-emerald-500 font-bold border border-emerald-500/20">{player.jersey_number || '-'}</span>
                                  <span className="text-neutral-200 font-medium">{player.name}</span>
                                </div>
                                <span className="text-[10px] bg-black/50 px-2 py-1 rounded text-neutral-500 uppercase font-bold tracking-wider">{player.position || 'Player'}</span>
                              </li>
                            ))}
                            {(!team.players || team.players.length === 0) && (
                              <li className="text-sm text-neutral-600 italic bg-neutral-900/50 p-4 rounded-lg text-center border border-dashed border-neutral-800">No players registered yet.</li>
                            )}
                          </ul>
                        </div>
                      </div>
                    );
                  })()}
                </div>
              </div>
            ) : (
              <p className="text-neutral-500 text-sm">No teams registered yet.</p>
            )}
        </div>
          </div>

        <div className="space-y-8">
          {/* Match Schedule */}
          <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-6">
            <h2 className="text-xl font-bold mb-6">Matches</h2>
            <div className="space-y-4">
              {tournament.matches?.map((m: any) => (
                <div key={m.id} className="bg-neutral-950 border border-neutral-800 p-4 rounded-xl">
                  <div className="flex justify-between items-center mb-3">
                    <span className="text-xs font-medium text-neutral-500 uppercase tracking-wider">
                      {m.status === 'scheduled' ? 'Upcoming' : m.status === 'finished' ? 'Full Time' : 'Live'}
                    </span>
                    {m.status !== 'scheduled' && m.status !== 'finished' && (
                      <span className="flex h-2 w-2 relative">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                      </span>
                    )}
                  </div>
                  
                  <div className="space-y-2">
                    <div className="flex justify-between items-center">
                      <span className="font-medium text-neutral-200">{m.home_team.name}</span>
                      <span className={`font-bold ${m.status==='scheduled' ? 'text-neutral-600' : 'text-white'}`}>{m.status==='scheduled' ? '-' : m.home_score}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="font-medium text-neutral-200">{m.away_team.name}</span>
                      <span className={`font-bold ${m.status==='scheduled' ? 'text-neutral-600' : 'text-white'}`}>{m.status==='scheduled' ? '-' : m.away_score}</span>
                    </div>
                  </div>

                  {m.status !== 'scheduled' && (
                    <Link href={`/live/${m.id}`} className="mt-4 block w-full text-center py-2 bg-emerald-500/10 text-emerald-400 text-sm font-medium rounded-lg hover:bg-emerald-500/20 transition-colors">
                      {m.status === 'finished' ? 'Match Report' : 'Watch Live'}
                    </Link>
                  )}
                </div>
              ))}
              {tournament.matches?.length === 0 && <p className="text-neutral-500 text-sm text-center">No matches scheduled.</p>}
            </div>
          </div>

            {/* Top Scorers */}
            <div ref={scorersRef} className="bg-neutral-900 border border-neutral-800 rounded-2xl p-6 relative">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold flex items-center gap-2">
                  <Trophy className="w-6 h-6 text-emerald-500" /> Top Scorers
                </h2>
                <button onClick={() => downloadAsJpg(scorersRef, 'top_scorers')} className="text-xs flex items-center gap-1 bg-neutral-800 text-neutral-300 hover:text-white px-3 py-1.5 rounded-lg transition-colors">
                  <Download className="w-3 h-3" /> Save JPG
                </button>
              </div>
              <div className="space-y-4">
              {topScorers.map((scorer: any, i: number) => (
                <div key={scorer.id} className="flex justify-between items-center bg-neutral-950 border border-neutral-800 p-4 rounded-xl">
                  <div className="flex items-center gap-4">
                    <div className="w-8 h-8 rounded-full bg-neutral-800 flex items-center justify-center font-bold text-sm text-neutral-400">
                      {i + 1}
                    </div>
                    <div>
                      <div className="font-semibold text-white">{scorer.name}</div>
                      <div className="text-xs text-neutral-500">{scorer.team}</div>
                    </div>
                  </div>
                  <div className="text-xl font-black text-emerald-400">{scorer.goals}</div>
                </div>
              ))}
              {topScorers.length === 0 && <p className="text-neutral-500 text-sm text-center">No goals recorded yet.</p>}
            </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
