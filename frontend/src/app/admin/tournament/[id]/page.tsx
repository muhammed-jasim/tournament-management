'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { Trophy, Shield, Users as UsersIcon, Play, CalendarPlus, Activity, LayoutGrid, Settings, LogOut, ChevronRight, Zap } from 'lucide-react';

export default function PremiumTournamentAdmin() {
  const params = useParams();
  const id = params.id as string;
  
  const [tournament, setTournament] = useState<any>(null);
  const [pointsTable, setPointsTable] = useState<any[]>([]);
  const [activeTab, setActiveTab] = useState('overview');
  
  // Forms state
  const [teamName, setTeamName] = useState('');
  const [teamLogoUrl, setTeamLogoUrl] = useState('');
  const [teamManager, setTeamManager] = useState('');

  const [playerName, setPlayerName] = useState('');
  const [playerTeamId, setPlayerTeamId] = useState('');
  const [playerJersey, setPlayerJersey] = useState('');
  const [playerPosition, setPlayerPosition] = useState('');
  
  const [matchHomeId, setMatchHomeId] = useState('');
  const [matchAwayId, setMatchAwayId] = useState('');
  const [generating, setGenerating] = useState(false);

  const fetchTournament = async () => {
    const res = await fetch(`http://localhost:8000/api/tournaments/${id}/`);
    if (res.ok) setTournament(await res.json());
  };

  const fetchPointsTable = async () => {
    const res = await fetch(`http://localhost:8000/api/tournaments/${id}/points_table/`);
    if (res.ok) setPointsTable(await res.json());
  };

  useEffect(() => {
    fetchTournament();
    fetchPointsTable();
  }, [id]);

  const addTeam = async (e: React.FormEvent) => {
    e.preventDefault();
    await fetch('http://localhost:8000/api/teams/', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: teamName, logo_url: teamLogoUrl, manager_name: teamManager, tournament: id })
    });
    setTeamName(''); setTeamLogoUrl(''); setTeamManager('');
    fetchTournament();
  };

  const addPlayer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!playerTeamId) return alert('Select a team');
    await fetch('http://localhost:8000/api/players/', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: playerName, team: playerTeamId, jersey_number: parseInt(playerJersey) || null, position: playerPosition })
    });
    setPlayerName(''); setPlayerJersey(''); setPlayerPosition('');
    fetchTournament();
  };

  const createMatch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!matchHomeId || !matchAwayId || matchHomeId === matchAwayId) return alert('Invalid teams');
    await fetch('http://localhost:8000/api/matches/', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ tournament: id, home_team_id: matchHomeId, away_team_id: matchAwayId, status: 'scheduled' })
    });
    setMatchHomeId(''); setMatchAwayId('');
    fetchTournament();
  };

  const autoGenerateMatches = async () => {
    setGenerating(true);
    await fetch(`http://localhost:8000/api/tournaments/${id}/generate_fixtures/`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ clear_existing: false })
    });
    await fetchTournament();
    setGenerating(false);
  };

  const finishMatch = async (matchId: string) => {
    const home = prompt("Enter Home Team Score:");
    const away = prompt("Enter Away Team Score:");
    if (home === null || away === null) return;
    
    await fetch(`http://localhost:8000/api/matches/${matchId}/`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: 'finished', home_score: parseInt(home)||0, away_score: parseInt(away)||0 })
    });
    fetchTournament();
    fetchPointsTable();
  };

  if (!tournament) return (
    <div className="min-h-screen bg-[#050505] flex items-center justify-center">
      <div className="w-16 h-16 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin"></div>
    </div>
  );

  const totalPlayers = tournament.teams?.reduce((acc:number, t:any) => acc + (t.players?.length||0), 0);
  const totalGoals = pointsTable.reduce((acc:number, t:any) => acc + (t.gf||0), 0);

  return (
    <div className="min-h-screen bg-[#050505] text-neutral-50 font-sans flex flex-col md:flex-row">
      
      {/* Premium Sidebar */}
      <aside className="w-full md:w-72 bg-neutral-900/50 border-r border-white/5 backdrop-blur-2xl flex flex-col sticky top-0 md:h-screen">
        <div className="p-8">
          <div className="flex items-center gap-3 text-white mb-8">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-emerald-600 to-cyan-500 flex items-center justify-center shadow-lg shadow-emerald-500/20">
              <Trophy className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="font-bold text-lg leading-tight truncate w-40">{tournament.name}</h1>
              <p className="text-xs text-emerald-400 font-medium">Control Center</p>
            </div>
          </div>
          
          <nav className="space-y-2">
            {[
              { id: 'overview', icon: LayoutGrid, label: 'Overview' },
              { id: 'teams', icon: Shield, label: 'Teams & Squads' },
              { id: 'matches', icon: CalendarPlus, label: 'Match Center' },
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-300 font-medium ${
                  activeTab === tab.id 
                    ? 'bg-gradient-to-r from-emerald-500/10 to-transparent text-emerald-400 border border-emerald-500/20' 
                    : 'text-neutral-400 hover:text-white hover:bg-white/5 border border-transparent'
                }`}
              >
                <tab.icon className="w-5 h-5" />
                {tab.label}
                {activeTab === tab.id && <ChevronRight className="w-4 h-4 ml-auto" />}
              </button>
            ))}
          </nav>
        </div>
        
        <div className="mt-auto p-8 space-y-4 border-t border-white/5">
          <Link href={`/tournaments/${id}`} className="w-full flex items-center justify-center gap-2 bg-white/5 hover:bg-white/10 border border-white/10 text-white px-4 py-3 rounded-xl transition-all font-medium">
            <Activity className="w-4 h-4" /> View Public Page
          </Link>
          <Link href="/tournaments" className="w-full flex items-center justify-center gap-2 text-neutral-500 hover:text-neutral-300 transition-colors text-sm font-medium">
            <LogOut className="w-4 h-4" /> Exit to Menu
          </Link>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 p-8 lg:p-12 overflow-y-auto">
        <div className="max-w-6xl mx-auto">
          
          {/* TAB: OVERVIEW */}
          {activeTab === 'overview' && (
            <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 space-y-8">
              <header className="mb-8">
                <h2 className="text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-white to-neutral-500">Dashboard Overview</h2>
                <p className="text-neutral-400 mt-2">A high-level view of your tournament's metrics and standings.</p>
              </header>

              <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
                {[
                  { label: 'Registered Teams', value: tournament.teams?.length || 0, icon: Shield, color: 'text-blue-400', bg: 'bg-blue-400/10' },
                  { label: 'Total Players', value: totalPlayers, icon: UsersIcon, color: 'text-emerald-400', bg: 'bg-emerald-400/10' },
                  { label: 'Total Matches', value: tournament.matches?.length || 0, icon: Play, color: 'text-purple-400', bg: 'bg-purple-400/10' },
                  { label: 'Goals Scored', value: totalGoals, icon: Zap, color: 'text-amber-400', bg: 'bg-amber-400/10' },
                ].map((stat, i) => (
                  <div key={i} className="bg-neutral-900/50 border border-white/5 p-6 rounded-2xl relative overflow-hidden group hover:border-white/10 transition-colors">
                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center mb-4 ${stat.bg}`}>
                      <stat.icon className={`w-6 h-6 ${stat.color}`} />
                    </div>
                    <div className="text-3xl font-black text-white">{stat.value}</div>
                    <div className="text-sm text-neutral-400 font-medium mt-1">{stat.label}</div>
                    <div className="absolute -right-6 -top-6 w-24 h-24 bg-white/5 rounded-full blur-2xl group-hover:bg-white/10 transition-colors"></div>
                  </div>
                ))}
              </div>

              <div className="bg-neutral-900/50 border border-white/5 rounded-3xl p-8 backdrop-blur-sm">
                <h3 className="text-xl font-bold mb-6 flex items-center gap-2"><Activity className="text-emerald-500"/> Live Standings Overview</h3>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead>
                      <tr className="text-neutral-500 border-b border-white/10">
                        <th className="pb-4 font-semibold uppercase tracking-wider">Team</th>
                        <th className="pb-4 font-semibold text-center uppercase tracking-wider">P</th>
                        <th className="pb-4 font-semibold text-center uppercase tracking-wider">W</th>
                        <th className="pb-4 font-semibold text-center uppercase tracking-wider">D</th>
                        <th className="pb-4 font-semibold text-center uppercase tracking-wider">L</th>
                        <th className="pb-4 font-semibold text-center uppercase tracking-wider text-emerald-400">Pts</th>
                      </tr>
                    </thead>
                    <tbody>
                      {pointsTable.slice(0,5).map((row: any, i: number) => (
                        <tr key={row.id} className="border-b border-white/5 last:border-0 hover:bg-white/5 transition-colors">
                          <td className="py-4 font-medium flex items-center gap-3">
                            <span className="w-5 text-center text-neutral-500 font-mono">{i + 1}</span>
                            {row.logo_url ? <img src={row.logo_url} className="w-8 h-8 rounded-full object-cover" alt="" /> : <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center font-bold">{row.name.substring(0,2).toUpperCase()}</div>}
                            {row.name}
                          </td>
                          <td className="py-4 text-center text-neutral-400 font-mono">{row.p}</td>
                          <td className="py-4 text-center text-neutral-400 font-mono">{row.w}</td>
                          <td className="py-4 text-center text-neutral-400 font-mono">{row.d}</td>
                          <td className="py-4 text-center text-neutral-400 font-mono">{row.l}</td>
                          <td className="py-4 text-center font-black text-emerald-400 text-lg font-mono">{row.pts}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* TAB: TEAMS */}
          {activeTab === 'teams' && (
            <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 space-y-8">
              <header className="mb-8 flex justify-between items-end">
                <div>
                  <h2 className="text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-white to-neutral-500">Squad Management</h2>
                  <p className="text-neutral-400 mt-2">Register new teams and build out their player rosters.</p>
                </div>
              </header>

              <div className="grid lg:grid-cols-2 gap-8">
                {/* Team Form */}
                <div className="bg-gradient-to-br from-neutral-900 to-neutral-950 border border-white/10 rounded-3xl p-8 relative overflow-hidden">
                  <div className="absolute top-0 right-0 p-8 opacity-10"><Shield className="w-32 h-32"/></div>
                  <h3 className="text-xl font-bold mb-6 relative z-10">Register Team</h3>
                  <form onSubmit={addTeam} className="space-y-4 relative z-10">
                    <div>
                      <label className="text-xs font-semibold text-neutral-400 uppercase tracking-wider mb-2 block">Team Name *</label>
                      <input type="text" value={teamName} onChange={e => setTeamName(e.target.value)} required className="w-full bg-black/50 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-all" placeholder="e.g. Real Madrid" />
                    </div>
                    <div>
                      <label className="text-xs font-semibold text-neutral-400 uppercase tracking-wider mb-2 block">Manager / Coach</label>
                      <input type="text" value={teamManager} onChange={e => setTeamManager(e.target.value)} className="w-full bg-black/50 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-all" placeholder="e.g. Carlo Ancelotti" />
                    </div>
                    <div>
                      <label className="text-xs font-semibold text-neutral-400 uppercase tracking-wider mb-2 block">Logo Image URL</label>
                      <input type="url" value={teamLogoUrl} onChange={e => setTeamLogoUrl(e.target.value)} className="w-full bg-black/50 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-all" placeholder="https://..." />
                    </div>
                    <button type="submit" className="w-full bg-white text-black font-bold py-3 rounded-xl hover:bg-neutral-200 transition-colors shadow-lg shadow-white/10 mt-2">Create Team</button>
                  </form>
                </div>

                {/* Player Form */}
                <div className="bg-gradient-to-br from-neutral-900 to-neutral-950 border border-white/10 rounded-3xl p-8 relative overflow-hidden">
                  <div className="absolute top-0 right-0 p-8 opacity-10"><UsersIcon className="w-32 h-32"/></div>
                  <h3 className="text-xl font-bold mb-6 relative z-10">Register Player</h3>
                  <form onSubmit={addPlayer} className="space-y-4 relative z-10">
                    <div>
                      <label className="text-xs font-semibold text-neutral-400 uppercase tracking-wider mb-2 block">Player Name *</label>
                      <input type="text" value={playerName} onChange={e => setPlayerName(e.target.value)} required className="w-full bg-black/50 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-emerald-500 transition-all" placeholder="e.g. Vinicius Jr" />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="text-xs font-semibold text-neutral-400 uppercase tracking-wider mb-2 block">Jersey #</label>
                        <input type="number" value={playerJersey} onChange={e => setPlayerJersey(e.target.value)} className="w-full bg-black/50 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-emerald-500 transition-all" placeholder="e.g. 7" />
                      </div>
                      <div>
                        <label className="text-xs font-semibold text-neutral-400 uppercase tracking-wider mb-2 block">Position</label>
                        <select value={playerPosition} onChange={e => setPlayerPosition(e.target.value)} className="w-full bg-black/50 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-emerald-500 transition-all">
                          <option value="">Any</option>
                          <option value="Forward">Forward</option>
                          <option value="Midfielder">Midfielder</option>
                          <option value="Defender">Defender</option>
                          <option value="Goalkeeper">Goalkeeper</option>
                        </select>
                      </div>
                    </div>
                    <div>
                      <label className="text-xs font-semibold text-neutral-400 uppercase tracking-wider mb-2 block">Assign To Team *</label>
                      <select value={playerTeamId} onChange={e => setPlayerTeamId(e.target.value)} required className="w-full bg-black/50 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-emerald-500 transition-all">
                        <option value="">Select Team...</option>
                        {tournament.teams?.map((t:any) => <option key={t.id} value={t.id}>{t.name}</option>)}
                      </select>
                    </div>
                    <button type="submit" className="w-full bg-emerald-500 text-black font-bold py-3 rounded-xl hover:bg-emerald-400 transition-colors shadow-lg shadow-emerald-500/20 mt-2">Add Player</button>
                  </form>
                </div>
              </div>

              {/* Roster Grid */}
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 pt-8">
                {tournament.teams?.map((team: any) => (
                  <div key={team.id} className="bg-neutral-900/40 border border-white/5 rounded-2xl p-6 hover:border-white/10 transition-all group">
                    <div className="flex items-center gap-4 mb-4 pb-4 border-b border-white/5">
                      {team.logo_url ? <img src={team.logo_url} className="w-12 h-12 rounded-xl object-cover bg-black" alt=""/> : <div className="w-12 h-12 rounded-xl bg-white/10 flex items-center justify-center font-bold text-lg">{team.name.substring(0,2).toUpperCase()}</div>}
                      <div>
                        <h4 className="font-bold text-lg text-white group-hover:text-emerald-400 transition-colors">{team.name}</h4>
                        {team.manager_name && <p className="text-xs text-neutral-500">Mgr: {team.manager_name}</p>}
                      </div>
                    </div>
                    <ul className="space-y-2 max-h-48 overflow-y-auto pr-2 custom-scrollbar">
                      {team.players?.map((player: any) => (
                        <li key={player.id} className="flex items-center justify-between p-2 rounded-lg hover:bg-white/5 transition-colors">
                          <div className="flex items-center gap-3">
                            <span className="w-6 h-6 rounded-md bg-emerald-500/10 text-emerald-400 flex items-center justify-center text-xs font-mono font-bold border border-emerald-500/20">{player.jersey_number||'-'}</span>
                            <span className="text-sm font-medium text-neutral-300">{player.name}</span>
                          </div>
                          <span className="text-[10px] uppercase tracking-wider font-semibold text-neutral-600 bg-black/50 px-2 py-1 rounded-md">{player.position||'PLY'}</span>
                        </li>
                      ))}
                      {(!team.players || team.players.length === 0) && <p className="text-sm text-neutral-600 italic">No players added.</p>}
                    </ul>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB: MATCHES */}
          {activeTab === 'matches' && (
            <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 space-y-8">
              <header className="mb-8 flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
                <div>
                  <h2 className="text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-white to-neutral-500">Match Center</h2>
                  <p className="text-neutral-400 mt-2">Schedule fixtures and launch Live Admins.</p>
                </div>
                <button 
                  onClick={autoGenerateMatches} 
                  disabled={generating || tournament.teams?.length < 2}
                  className="flex items-center gap-2 bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-500 hover:to-blue-500 text-white px-6 py-3 rounded-xl font-bold shadow-lg shadow-purple-500/25 transition-all disabled:opacity-50"
                >
                  <Zap className="w-5 h-5"/> {generating ? 'Generating...' : 'Auto-Gen Round Robin'}
                </button>
              </header>

              <div className="bg-neutral-900/50 border border-white/5 rounded-3xl p-6 md:p-8">
                <form onSubmit={createMatch} className="flex flex-col md:flex-row gap-4 items-end max-w-3xl mb-12">
                  <div className="w-full">
                    <label className="text-xs font-semibold text-neutral-400 uppercase tracking-wider mb-2 block">Home Team</label>
                    <select value={matchHomeId} onChange={e => setMatchHomeId(e.target.value)} className="w-full bg-black/50 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-emerald-500 transition-all" required>
                      <option value="">Select...</option>
                      {tournament.teams?.map((t:any) => <option key={t.id} value={t.id}>{t.name}</option>)}
                    </select>
                  </div>
                  <div className="w-full">
                    <label className="text-xs font-semibold text-neutral-400 uppercase tracking-wider mb-2 block">Away Team</label>
                    <select value={matchAwayId} onChange={e => setMatchAwayId(e.target.value)} className="w-full bg-black/50 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-emerald-500 transition-all" required>
                      <option value="">Select...</option>
                      {tournament.teams?.map((t:any) => <option key={t.id} value={t.id}>{t.name}</option>)}
                    </select>
                  </div>
                  <button type="submit" className="w-full md:w-auto px-8 bg-emerald-500 text-black font-bold py-3 rounded-xl hover:bg-emerald-400 transition-colors shrink-0">Schedule</button>
                </form>

                <div className="space-y-4">
                  {tournament.matches?.map((m: any) => (
                    <div key={m.id} className="flex flex-col md:flex-row items-center justify-between bg-black/40 border border-white/5 p-4 md:p-6 rounded-2xl hover:border-white/10 transition-colors group">
                      <div className="flex items-center justify-center md:justify-start w-full md:w-1/3 gap-4 mb-4 md:mb-0">
                        {m.home_team.logo_url ? <img src={m.home_team.logo_url} className="w-10 h-10 rounded-full" alt="" /> : <div className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center font-bold text-xs">{m.home_team.name.substring(0,2)}</div>}
                        <span className="font-bold text-lg text-white">{m.home_team.name}</span>
                      </div>
                      
                      <div className="w-full md:w-1/3 flex flex-col items-center justify-center mb-4 md:mb-0">
                        {m.status === 'scheduled' ? (
                          <span className="text-xs font-bold text-neutral-500 uppercase tracking-widest bg-white/5 px-4 py-1.5 rounded-full">VS</span>
                        ) : m.status === 'finished' ? (
                          <div className="flex items-center gap-4">
                            <span className="text-3xl font-black text-white">{m.home_score}</span>
                            <span className="text-neutral-600">-</span>
                            <span className="text-3xl font-black text-white">{m.away_score}</span>
                          </div>
                        ) : (
                          <div className="flex items-center gap-4">
                            <span className="text-3xl font-black text-emerald-400">{m.home_score}</span>
                            <span className="flex h-3 w-3 relative"><span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span><span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500"></span></span>
                            <span className="text-3xl font-black text-emerald-400">{m.away_score}</span>
                          </div>
                        )}
                        <span className="text-[10px] text-neutral-500 uppercase mt-2 font-semibold tracking-wider">{m.status}</span>
                      </div>

                      <div className="flex items-center justify-center md:justify-end w-full md:w-1/3 gap-4">
                        <span className="font-bold text-lg text-white order-2 md:order-1">{m.away_team.name}</span>
                        {m.away_team.logo_url ? <img src={m.away_team.logo_url} className="w-10 h-10 rounded-full order-1 md:order-2" alt="" /> : <div className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center font-bold text-xs order-1 md:order-2">{m.away_team.name.substring(0,2)}</div>}
                      </div>

                      {/* Admin Actions Overlay */}
                      {m.status !== 'finished' && (
                        <div className="w-full mt-4 md:mt-0 md:absolute md:inset-0 md:bg-black/80 md:backdrop-blur-sm md:opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-4 rounded-2xl z-10">
                          <Link href={`/admin?matchId=${m.id}`} className="bg-emerald-500 text-black px-6 py-2 rounded-xl font-bold hover:bg-emerald-400 shadow-lg shadow-emerald-500/25 transition-transform hover:scale-105 flex items-center gap-2">
                            <Activity className="w-4 h-4"/> Launch Live Admin
                          </Link>
                          <button onClick={() => finishMatch(m.id)} className="bg-white/10 text-white hover:bg-white/20 px-6 py-2 rounded-xl font-bold transition-colors">
                            Manually Set Score
                          </button>
                        </div>
                      )}
                    </div>
                  ))}
                  {(!tournament.matches || tournament.matches.length === 0) && (
                    <div className="text-center py-12 text-neutral-500 border border-dashed border-white/10 rounded-2xl">
                      <CalendarPlus className="w-12 h-12 mx-auto mb-4 opacity-50" />
                      <p>No matches scheduled yet.</p>
                      <p className="text-sm mt-1">Use the Auto-Gen button above to instantly create a round-robin schedule.</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
          
        </div>
      </main>
    </div>
  );
}
