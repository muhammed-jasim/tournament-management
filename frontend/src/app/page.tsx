import Link from "next/link";
import { Trophy, Activity, Users, Calendar } from "lucide-react";

export default function Home() {
  return (
    <div className="min-h-screen bg-neutral-950 text-neutral-50 font-sans selection:bg-emerald-500/30">
      {/* Header */}
      <header className="sticky top-0 z-50 border-b border-neutral-800 bg-neutral-950/80 backdrop-blur-md">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-emerald-500 flex items-center justify-center">
              <Trophy className="w-4 h-4 text-neutral-950" />
            </div>
            <span className="font-bold text-xl tracking-tight text-white">Webryxon</span>
          </div>
          <nav className="hidden md:flex gap-6 text-sm font-medium text-neutral-400">
            <Link href="/tournaments" className="hover:text-white transition-colors">Tournaments</Link>
            <Link href="/tournaments" className="hover:text-white transition-colors">Live Matches</Link>
            <a href="#features" className="hover:text-white transition-colors">Features</a>
          </nav>
          <div className="flex items-center gap-4">
            <Link href="/admin" className="text-sm font-medium text-neutral-400 hover:text-white transition-colors">
              Organizer Login
            </Link>
            <Link href="/tournaments" className="text-sm font-medium bg-emerald-500 text-neutral-950 px-4 py-2 rounded-full hover:bg-emerald-400 transition-colors">
              Explore
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <main className="relative overflow-hidden">
        {/* Glow effect */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-emerald-500/10 rounded-full blur-[120px] pointer-events-none" />
        
        <div className="container mx-auto px-4 pt-32 pb-24 relative z-10">
          <div className="max-w-3xl mx-auto text-center space-y-8">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-400 text-sm font-medium border border-emerald-500/20">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
              </span>
              Live Broadcasts Now Available
            </div>
            <h1 className="text-5xl md:text-7xl font-bold tracking-tighter text-white">
              Local Tournaments, <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-cyan-400">
                Global Experience.
              </span>
            </h1>
            <p className="text-lg md:text-xl text-neutral-400 max-w-2xl mx-auto leading-relaxed">
              The ultimate platform for managing and broadcasting local football tournaments. Real-time updates, live commentary, and seamless WhatsApp integration.
            </p>
            <div className="flex items-center justify-center gap-4 pt-4">
              <Link href="/tournaments" className="h-12 px-8 inline-flex items-center justify-center rounded-full bg-white text-neutral-950 font-medium hover:bg-neutral-200 transition-colors">
                View Live Matches
              </Link>
              <Link href="/create" className="h-12 px-8 inline-flex items-center justify-center rounded-full border border-neutral-700 bg-neutral-900/50 text-white font-medium hover:bg-neutral-800 transition-colors">
                Create Tournament
              </Link>
            </div>
          </div>
        </div>

        {/* Feature Grid */}
        <div className="container mx-auto px-4 py-24 border-t border-neutral-800/50" id="features">
          <div className="grid md:grid-cols-3 gap-8">
            <div className="p-6 rounded-2xl bg-neutral-900/50 border border-neutral-800 hover:border-neutral-700 transition-colors">
              <div className="w-12 h-12 rounded-xl bg-blue-500/10 text-blue-400 flex items-center justify-center mb-6">
                <Activity className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Real-Time Tracking</h3>
              <p className="text-neutral-400">Live score updates, match events, and dynamic point tables powered by ultra-fast WebSockets.</p>
            </div>
            <div className="p-6 rounded-2xl bg-neutral-900/50 border border-neutral-800 hover:border-neutral-700 transition-colors">
              <div className="w-12 h-12 rounded-xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center mb-6">
                <Users className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Fan Engagement</h3>
              <p className="text-neutral-400">Shareable match cards, live commentary, and WhatsApp notifications to keep fans in the loop.</p>
            </div>
            <div className="p-6 rounded-2xl bg-neutral-900/50 border border-neutral-800 hover:border-neutral-700 transition-colors">
              <div className="w-12 h-12 rounded-xl bg-purple-500/10 text-purple-400 flex items-center justify-center mb-6">
                <Calendar className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Automated Management</h3>
              <p className="text-neutral-400">Effortless fixture generation, team management, and secure role-based access for organizers.</p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
