'use client';

import React, { useState } from "react";
import { useGamePlatform } from "../context/GamePlatformContext";
import { Trophy, Star, ShieldAlert, Award, Calendar, Search } from "lucide-react";

export const LeaderboardsView: React.FC = () => {
  const { games, leaderboards } = useGamePlatform();
  const [activeGameTab, setActiveGameTab] = useState(games[0].slug);
  const [searchQuery, setSearchQuery] = useState("");

  const activeLeaderboardEntries = leaderboards[activeGameTab] || [];
  
  // Filter search entries
  const filteredEntries = activeLeaderboardEntries.filter(entry => 
    entry.username.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <section className="bg-[#0a0a0a] p-6 rounded-3xl border border-white/10 shadow-xl max-w-4xl mx-auto w-full select-none">
      
      {/* Title section */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-white/10 pb-5 mb-6 text-left">
        <div>
          <h2 className="text-2xl font-black italic uppercase tracking-tighter text-white flex items-center gap-2">
            <Trophy className="h-6 w-6 text-yellow-400 animate-pulse" />
            TABLICE <span className="text-cyan-400">WYNIKÓW</span>
          </h2>
          <p className="text-gray-400 text-xs">Aktualny ranking najlepszych graczy i węzłów na sieci Base</p>
        </div>
 
        {/* Local Search Scoreboard query input */}
        <div className="relative w-full md:w-64">
          <input
            type="text"
            placeholder="Szukaj gracz (np. BaseGiga...)"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            className="w-full bg-[#050505] border border-white/10 rounded-full py-1.5 pl-9 pr-4 text-xs focus:border-cyan-400 focus:outline-none focus:ring-1 focus:ring-cyan-400 text-gray-200"
          />
          <Search className="h-4 w-4 text-gray-500 absolute left-3 top-2" />
        </div>
      </div>

      {/* Game choices Swapper Tabs */}
      <div className="flex gap-2 overflow-x-auto pb-3 mb-6 border-b border-white/10">
        {games.map(g => (
          <button
            key={g.id}
            onClick={() => {
              setActiveGameTab(g.slug);
              setSearchQuery("");
            }}
            className={`px-4 py-2.5 rounded-xl font-bold text-xs uppercase tracking-wider transition-all cursor-pointer whitespace-nowrap shrink-0 ${
              activeGameTab === g.slug
                ? "bg-cyan-400/10 border border-cyan-400 text-cyan-400"
                : "bg-white/5 border border-white/10 text-gray-400 hover:text-white hover:bg-white/10"
            }`}
          >
            {g.title}
          </button>
        ))}
      </div>

      {/* Main Leaderboard Rankings Table */}
      <div className="bg-[#111111] border border-white/10 rounded-2xl overflow-hidden shadow-inner">
        {filteredEntries.length === 0 ? (
          <div className="p-12 text-center text-gray-500 flex flex-col items-center justify-center gap-2 font-mono text-xs">
            <ShieldAlert className="h-8 w-8 text-rose-400" />
            <span>BRAK ZAPISANYCH REKORDÓW L2</span>
            <span>Bądź pierwszym, który zagra i opublikuje swój wysoki score!</span>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-white/10 bg-[#050505] font-mono text-[10px] text-gray-500 uppercase tracking-widest text-left">
                  <th className="py-3 px-4 text-center w-16">Pozycja</th>
                  <th className="py-3 px-4">Nazwa Gracza</th>
                  <th className="py-3 px-4 text-center">Profil Sieci</th>
                  <th className="py-3 px-4 text-right">Rekord Wyniku</th>
                  <th className="py-3 px-4 text-right w-32">Dzień Zapisu</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5 font-sans text-sm">
                {filteredEntries.map((entry, index) => {
                  const place = index + 1;
                  
                  // Row accents for top 3
                  let rowBg = "hover:bg-white/5 transition-colors";
                  let placeColor = "text-gray-400 font-mono font-bold";
                  let medal = null;

                  if (place === 1) {
                    rowBg = "bg-yellow-500/5 hover:bg-yellow-500/10 transition-colors";
                    placeColor = "text-yellow-400 font-extrabold";
                    medal = "🥇";
                  } else if (place === 2) {
                    rowBg = "bg-[#ffffff]/5 hover:bg-slate-300/10 transition-colors";
                    placeColor = "text-slate-300 font-bold";
                    medal = "🥈";
                  } else if (place === 3) {
                    rowBg = "bg-amber-700/5 hover:bg-amber-700/10 transition-colors";
                    placeColor = "text-amber-500 font-bold";
                    medal = "🥉";
                  }

                  return (
                    <tr key={index} className={rowBg}>
                      {/* Rank Position */}
                      <td className="py-3 px-4 text-center font-mono">
                        {medal ? (
                          <span className="text-md">{medal}</span>
                        ) : (
                          <span className={placeColor}>#{place}</span>
                        )}
                      </td>

                      {/* Username */}
                      <td className="py-3 px-4 font-bold text-white max-w-44 truncate">
                        <span className="flex items-center gap-1.5 font-mono">
                          {entry.username}
                          {place === 1 && (
                            <Star className="h-3.5 w-3.5 fill-yellow-400 text-yellow-500 inline shrink-0" />
                          )}
                        </span>
                      </td>

                      {/* Network status */}
                      <td className="py-3 px-4 text-center">
                        {entry.isWeb3 ? (
                          <span className="p-0.5 px-2 bg-emerald-950/40 text-emerald-400 border border-emerald-500/20 rounded-md text-[10px] font-mono font-bold inline-block leading-none uppercase tracking-wide shadow-sm">
                            Base Onchain
                          </span>
                        ) : (
                          <span className="p-0.5 px-2 bg-gray-800 text-gray-400 rounded-md text-[10px] font-mono inline-block leading-none">
                            Web Client
                          </span>
                        )}
                      </td>

                      {/* Big Score */}
                      <td className="py-3 px-4 text-right">
                        <span className="font-mono text-cyan-400 font-extrabold text-sm truncate">
                          {entry.score.toLocaleString()}
                        </span>
                      </td>

                      {/* Date today */}
                      <td className="py-3 px-4 text-right text-xs text-gray-500 font-mono">
                        <span className="flex items-center gap-1 justify-end">
                          <Calendar className="h-3 w-3 shrink-0" />
                          {entry.date}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Bonus highscores warning rules */}
      <div className="p-3 bg-[#111111] border border-white/10 rounded-2xl mt-4 text-left flex items-start gap-2">
        <Award className="h-4 w-4 text-yellow-400 shrink-0 mt-0.5" />
        <p className="text-[11px] text-gray-500 leading-tight">
          *Ranking synchronizuje się w czasie rzeczywistym z lokalnym pasażem danych. Pobij rekord innego użytkownika, a otrzymasz bonusowe punkty doświadczenia XP i podbijesz reputację na osiedlu!*
        </p>
      </div>

    </section>
  );
};
