'use client';

import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { useGamePlatform } from "../context/GamePlatformContext";
import { Navbar } from "../components/Navbar";
import { StoneBalloonGame } from "../components/games/StoneBalloonGame";
import { CosmicArcherGame } from "../components/games/CosmicArcherGame";
import { CosmicSniperGame } from "../components/games/CosmicSniperGame";
import { BaseClickerGame } from "../components/games/BaseClickerGame";
import { LeaderboardsView } from "../components/LeaderboardsView";
import { BadgeShop } from "../components/BadgeShop";
import { AiOracle } from "../components/AiOracle";
import { ReviewSection } from "../components/ReviewSection";
import { 
  Gamepad2, 
  HelpCircle, 
  Search, 
  ShieldCheck, 
  Orbit, 
  Tv, 
  ArrowLeft, 
  Lock, 
  Unlock, 
  Compass, 
  Hexagon,
  RotateCcw
} from "lucide-react";

export default function Page() {
  const { user, games, loginClassic, dailyMissions, refreshMissions } = useGamePlatform();
  const [currentTab, setCurrentTab] = useState("catalog"); // catalog, leaderboards, oracle, shop, or play-stone-balloon, etc
  const [selectedCategory, setSelectedCategory] = useState("Wszystkie");
  const [searchQuery, setSearchQuery] = useState("");

  // Categories mapping
  const categories = ["Wszystkie", "Arcade", "Akcja", "Clicker", "Web3"];

  // Filter games list
  const filteredGames = games.filter(g => {
    const matchesCategory = selectedCategory === "Wszystkie" || 
      g.category === selectedCategory || 
      (selectedCategory === "Web3" && g.isWeb3);
    const matchesSearch = g.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      g.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  // Calculate global statistics
  const totalPlayableScores = user.unlockedAchievements.length;
  const badgesEarned = user.badges.length;

  return (
    <div className="min-h-screen bg-[#050505] text-gray-200 font-sans overflow-x-hidden flex flex-col justify-between">
      
      {/* Visual neon light backgrounds */}
      <div className="absolute top-[-20%] left-[-10%] w-[50vw] h-[50vw] rounded-full bg-cyan-500/5 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[45vw] h-[45vw] rounded-full bg-blue-500/5 blur-[120px] pointer-events-none" />

      {/* Shared Platform Header Navbar */}
      <Navbar currentTab={currentTab.startsWith("play-") ? "catalog" : currentTab} setCurrentTab={setCurrentTab} />

      {/* CORE CONTROLLER LAYOUT SCENE CONTAINER */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 relative">
        <AnimatePresence mode="wait">
          
          {/* CATALOG MAIN ENTRY TAB */}
          {currentTab === "catalog" && (
            <motion.div
              key="catalog"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.3 }}
              className="flex flex-col lg:flex-row gap-8"
            >
              <div className="flex-1">
                {/* Visual Premium Branded Hero block */}
                <div className="mb-10 text-left py-12 px-6 sm:px-10 bg-gradient-to-r from-blue-950/40 via-[#0a0a0a]/90 to-[#050505] rounded-3xl border border-white/10 shadow-2xl relative overflow-hidden flex flex-col justify-center select-none">
                  {/* Grid visual matrix overlay */}
                  <div className="absolute inset-0 bg-grid-pattern opacity-10" />
                  <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-cyan-500/5 rounded-full blur-3xl pointer-events-none" />

                  <span className="p-1 px-3 mb-3 bg-[#111111] border border-white/10 text-xs text-cyan-400 rounded-full font-mono font-bold uppercase tracking-wider block w-max leading-none">
                    🚀 Orbitalna sieć gamingowa L2
                  </span>
                  
                  <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black italic mb-3 tracking-tighter text-transparent bg-clip-text bg-gradient-to-r from-white via-gray-200 to-cyan-400">
                    KOSMO<span className="text-cyan-400">FAZOWICZE</span>
                  </h1>
                  <p className="text-sm sm:text-base text-gray-400 max-w-xl leading-relaxed mb-6">
                    Witaj w kosmicznym centrum rozrywki onchain. Graj w nasze oryginalne i wciągające gry retro na sieci Base, zdobywaj wirtualne KosmoMonety ($KSM) i claimuj rzadkie odznaki.
                  </p>

                  <div className="flex flex-wrap gap-3">
                    <button
                      onClick={() => setCurrentTab("play-stone-balloon")}
                      className="bg-white text-black text-xs font-bold px-6 py-2.5 rounded-full hover:bg-cyan-400 transition-colors cursor-pointer shadow-md uppercase tracking-wider scale-100 active:scale-95 duration-200"
                    >
                      Zagraj w Stone Balloon PRO
                    </button>
                    <button
                      onClick={() => setCurrentTab("oracle")}
                      className="py-2.5 px-6 bg-white/5 hover:bg-white/10 border border-white/10 text-gray-200 hover:text-white rounded-full font-bold font-sans text-xs uppercase tracking-wider transition-colors cursor-pointer"
                    >
                      Zapytaj Wyrocznię AI
                    </button>
                  </div>
                </div>

                {/* Filters Row: Categories & Search */}
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
                  {/* Category Pill selections */}
                  <div className="flex gap-1.5 overflow-x-auto pb-1 max-w-full select-none shrink-0">
                    {categories.map(cat => (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => setSelectedCategory(cat)}
                        className={`px-4.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer uppercase tracking-wide whitespace-nowrap leading-none ${
                          selectedCategory === cat
                            ? "bg-cyan-400/10 border border-cyan-400 text-cyan-400"
                            : "bg-[#0a0a0a] border border-white/10 text-gray-400 hover:text-white"
                        }`}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>

                  {/* Search query input */}
                  <div className="relative w-full sm:w-64">
                    <input
                      type="text"
                      placeholder="Wyszukaj kosmo-gierkę..."
                      value={searchQuery}
                      onChange={e => setSearchQuery(e.target.value)}
                      className="w-full bg-[#0a0a0a] border border-white/10 rounded-full py-2 pl-9 pr-4 text-xs focus:border-cyan-400 focus:outline-none text-gray-200 focus:ring-1 focus:ring-cyan-400/50"
                    />
                    <Search className="h-4 w-4 text-gray-500 absolute left-3 top-2.5" />
                  </div>
                </div>

                {/* Catalog grid listings */}
                {filteredGames.length === 0 ? (
                  <div className="p-16 border border-dashed border-white/10 bg-[#0a0a0a] rounded-3xl text-center text-gray-500 flex flex-col items-center justify-center font-mono text-xs gap-2 select-none">
                    <Tv className="h-8 w-8 text-rose-400" />
                    <span>BRAK SPEŁNIAJĄCYCH KOSMO-GIEREK</span>
                    <span>Zmień filtry lub wpisz inną nazwę.</span>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6 text-left">
                    {filteredGames.map(game => (
                      <motion.div
                        key={game.id}
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ duration: 0.25 }}
                        whileHover={{ 
                          y: -6, 
                          scale: 1.01, 
                          borderColor: "rgba(34, 211, 238, 0.45)", 
                          boxShadow: "0 10px 25px -5px rgba(34, 211, 238, 0.15)"
                        }}
                        onClick={() => setCurrentTab(`play-${game.slug}`)}
                        className="bg-[#111111] border border-white/5 rounded-2xl p-5 cursor-pointer flex flex-col justify-between aspect-[1.12/1] relative group overflow-hidden shadow-lg select-none"
                      >
                        {/* Highlights decorative aura */}
                        <div className="absolute top-0 right-0 w-24 h-24 bg-cyan-500/5 group-hover:bg-cyan-500/10 rounded-full blur-2xl transition-all" />

                        <div>
                          <div className="flex justify-between items-baseline mb-3">
                            <span className="p-0.5 px-2 bg-[#0a0a0a] border border-white/10 rounded text-[9px] font-mono text-cyan-400 font-bold leading-none uppercase">
                              {game.category}
                            </span>
                            {game.isWeb3 && (
                              <span className="p-0.5 px-2 bg-emerald-950/40 border border-emerald-500/20 rounded text-[9px] font-mono text-emerald-400 font-bold leading-none uppercase shrink-0">
                                L2 Base
                              </span>
                            )}
                          </div>

                          <h3 className="text-xl font-black text-white italic tracking-tight group-hover:text-cyan-400 transition-colors uppercase">
                            {game.title}
                          </h3>
                          <p className="text-gray-400 text-xs leading-relaxed mt-2 font-sans line-clamp-3">
                            {game.description}
                          </p>
                        </div>

                        {/* Interactive Footer element */}
                        <div className="flex justify-between items-center border-t border-white/5 pt-3.5 mt-4 text-xs text-gray-400 font-mono">
                          <span className="text-gray-500">Ocena: <strong className="text-yellow-500">{game.stats.rating} ⭐</strong></span>
                          <span className="p-1 px-3 bg-[#0a0a0a] border border-white/10 group-hover:border-cyan-400/50 group-hover:text-cyan-400 rounded-lg text-[10px] uppercase font-bold transition-all leading-none">Graj Teraz</span>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                )}
              </div>

              {/* RIGHT SIDEBAR: Gamers profile achievements */}
              <div className="w-full lg:w-72 shrink-0 flex flex-col gap-6 text-left select-none">
                
                {/* Profile Stats Widget card */}
                <div className="bg-[#0a0a0a] border border-white/10 rounded-2xl p-5 relative overflow-hidden">
                  <h4 className="font-extrabold text-xs text-cyan-400 uppercase tracking-wider mb-4 border-b border-white/5 pb-2 font-mono flex items-center justify-between">
                    <span>PANEL_STEROWANIA</span>
                    {user.isLoggedIn && <span className="p-0.5 bg-cyan-950 text-[8px] rounded border border-cyan-400/20 text-cyan-400 px-1 font-black">LIVE</span>}
                  </h4>

                  {user.isLoggedIn ? (
                    <div className="space-y-4 font-mono text-xs text-gray-400">
                      <div>
                        <span className="text-gray-500 text-[9px] uppercase">Rola Gracz</span>
                        <p className="text-white font-black text-md truncate">{user.username}</p>
                      </div>

                      <div className="grid grid-cols-2 gap-3 bg-[#111111] p-3 rounded-xl border border-white/10">
                        <div>
                          <span className="text-gray-500 text-[8px] block uppercase leading-none">Poziom</span>
                          <span className="text-white font-black font-semibold text-lg">{user.level}</span>
                        </div>
                        <div>
                          <span className="text-gray-500 text-[8px] block uppercase leading-none">Odznaki</span>
                          <span className="text-cyan-400 font-black font-semibold text-lg">{badgesEarned}</span>
                        </div>
                      </div>

                      {/* Display Badges */}
                      {user.badges.length > 0 && (
                        <div>
                          <span className="text-gray-500 text-[9px] uppercase block mb-1.5">Posiadane Odznaki ({user.badges.length}):</span>
                          <div className="flex gap-1.5 flex-wrap">
                            {user.badges.map(bId => {
                              const icon = bId === "base_pioneer" ? "🛸" : bId === "sb_captain" ? "🎈" : bId === "yield_general" ? "👑" : "🛡️";
                              const name = bId.replace("_", " ");
                              return (
                                <span
                                  key={bId}
                                  className="h-9 w-9 bg-[#111111] border border-white/10 rounded-lg flex items-center justify-center text-xl shadow cursor-help group"
                                  title={`Odznaka: ${name}`}
                                >
                                  {icon}
                                </span>
                              );
                            })}
                          </div>
                        </div>
                      )}

                      {/* achievements tracker */}
                      <div>
                        <span className="text-gray-500 text-[9px] uppercase block mb-2">Trofea Osiągnięć ({totalPlayableScores}):</span>
                        <div className="space-y-1.5 max-h-36 overflow-y-auto pr-1">
                          {games.flatMap(g => g.achievements).map(ach => {
                            const unlocked = user.unlockedAchievements.includes(ach.id);
                            return (
                              <div
                                key={ach.id}
                                className={`flex justify-between items-center p-2 rounded-xl text-[10px] leading-tight border transition-colors ${
                                  unlocked
                                    ? "bg-cyan-950/20 border-cyan-500/20 text-cyan-100"
                                    : "bg-[#111111]/40 border-white/5 opacity-50"
                                }`}
                              >
                                <div className="flex items-center gap-1.5 min-w-0">
                                  <span className="text-sm shrink-0">{ach.icon}</span>
                                  <div className="truncate">
                                    <p className="font-bold font-mono truncate text-[10px] leading-tight text-white">{ach.title}</p>
                                    <p className="text-[8px] text-gray-500 leading-none truncate mt-0.5">{ach.description}</p>
                                  </div>
                                </div>
                                {unlocked ? (
                                  <Unlock className="h-3.5 w-3.5 text-cyan-400 shrink-0 ml-1" />
                                ) : (
                                  <Lock className="h-3.5 w-3.5 text-gray-600 shrink-0 ml-1" />
                                )}
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="text-center py-6 px-2">
                      <span className="text-3xl block mb-2">💫</span>
                      <p className="text-gray-400 text-xs leading-normal mb-4 font-mono">Brak aktywnego połączenia profilu.</p>
                      <button
                        onClick={() => {
                          const customN = "Gracz_" + Math.floor(Math.random()*900+100);
                          loginClassic(customN, `${customN}@base.onchain`);
                        }}
                        className="w-full py-2 bg-white/5 border border-white/10 hover:border-cyan-400 text-white rounded-xl text-xs font-mono font-bold leading-none cursor-pointer hover:bg-white/10"
                      >
                        Szybkie logowanie Demo
                      </button>
                    </div>
                  )}

                </div>

                {/* Daily Missions Panel */}
                <div className="bg-[#0a0a0a] border border-white/10 rounded-2xl p-5 relative overflow-hidden flex flex-col justify-between">
                  <div className="absolute top-0 right-0 w-16 h-16 bg-gradient-to-tr from-cyan-400/5 to-transparent rounded-bl-3xl blur-md" />
                  
                  <div className="flex justify-between items-center mb-4 border-b border-white/5 pb-2 select-none">
                    <h4 className="font-extrabold text-xs text-cyan-400 uppercase tracking-wider font-mono flex items-center gap-1.5">
                      <Gamepad2 className="h-4 w-4 text-cyan-400 shrink-0 animate-pulse" />
                      <span>MISJE_CODZIENNE</span>
                    </h4>
                    <button
                      onClick={refreshMissions}
                      className="p-1 text-gray-500 hover:text-cyan-400 transition-colors cursor-pointer"
                      title="Losuj nowe wyzwania (Refresh)"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  {dailyMissions && dailyMissions.length > 0 ? (
                    <div className="space-y-4">
                      {dailyMissions.map(m => {
                        const progressPercent = Math.min(100, (m.currentCount / m.targetCount) * 100);
                        return (
                          <div
                            key={m.id}
                            className={`p-3 rounded-xl border transition-colors relative ${
                              m.completed
                                ? "bg-cyan-950/20 border-cyan-500/30 text-cyan-100"
                                : "bg-[#111111]/60 border-white/5 text-gray-400"
                            }`}
                          >
                            <div className="flex justify-between items-start gap-1">
                              <div>
                                <h5 className="font-bold text-xs text-white leading-snug">{m.title}</h5>
                                <p className="text-[10px] text-gray-400 leading-normal mt-0.5">{m.description}</p>
                              </div>
                              <span className="shrink-0 text-[10px] font-mono font-bold text-cyan-400 bg-cyan-950/50 border border-cyan-500/20 px-1 rounded">
                                {m.currentCount}/{m.targetCount}
                              </span>
                            </div>

                            {/* Mini bar z Framer Motion */}
                            <div className="w-full h-1.5 bg-[#050505] rounded-full overflow-hidden mt-2 relative border border-white/5">
                              <motion.div
                                initial={{ width: 0 }}
                                animate={{ width: `${progressPercent}%` }}
                                transition={{ duration: 0.5 }}
                                className={`absolute left-0 top-0 bottom-0 rounded-full ${
                                  m.completed ? "bg-emerald-500" : "bg-cyan-400"
                                }`}
                              />
                            </div>

                            {/* Rewards */}
                            <div className="flex justify-between items-center mt-2.5 text-[9px] font-mono">
                              <div className="flex gap-2">
                                <span className="text-amber-400 font-bold">+{m.rewardCoins} $KSM</span>
                                <span className="text-cyan-400">+{m.rewardXp} XP</span>
                              </div>
                              {m.completed ? (
                                <span className="text-emerald-400 font-bold uppercase text-[8px] tracking-wide flex items-center gap-0.5">
                                  ✓ UKOŃCZONE
                                </span>
                              ) : (
                                <span className="text-gray-500 text-[8px] uppercase">W TOKU</span>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <p className="text-xs text-gray-500 font-mono text-center py-4">Ładowanie kosmicznych wyzwań...</p>
                  )}
                </div>

                {/* Banner promo Kosmo Oracle */}
                <div
                  onClick={() => setCurrentTab("oracle")}
                  className="bg-[#111111] hover:bg-[#111111]/80 border border-white/10 hover:border-cyan-400/50 p-4.5 rounded-2xl cursor-pointer transition-all duration-300 relative group overflow-hidden"
                >
                  <Compass className="h-10 w-10 text-cyan-400 mb-2" />
                  <h4 className="font-extrabold text-sm text-white uppercase italic tracking-tight flex items-center gap-1">
                    WYROCZNIA AI <strong className="text-cyan-400 leading-none antialiased animate-pulse">■</strong>
                  </h4>
                  <p className="text-[11px] text-gray-400 leading-relaxed font-sans mt-1">
                    Zapytaj inteligentną kosmiczną wyrocznię o strategię gier, blockchain Base lub po prostu pofilozofuj onchain. Wyrocznia czeka!
                  </p>
                </div>
              </div>
            </motion.div>
          )}

          {/* PLAY DEDICATED INLINE GAME LAYOUT SCREEN SWITCH */}
          {currentTab.startsWith("play-") && (
            <motion.div
              key="play-game"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.3 }}
              className="flex flex-col gap-6"
            >
              {/* Back button and title */}
              <div className="flex items-center justify-between py-2 border-b border-white/10">
                <button
                  onClick={() => setCurrentTab("catalog")}
                  className="flex items-center gap-1.5 py-1.5 px-3 bg-[#0a0a0a] hover:bg-[#111111] text-gray-400 hover:text-white rounded-xl text-xs font-mono font-bold transition-all border border-white/10 cursor-pointer leading-none"
                >
                  <ArrowLeft className="h-4 w-4 shrink-0" /> Powrót do katalogu
                </button>

                <div className="flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                  <span className="text-gray-500 font-mono text-[9px] uppercase tracking-wider">ACTIVE_CABINET_ROOM_L2</span>
                </div>
              </div>

              {/* Game active canvas and detailed specifications */}
              <div className="flex flex-col lg:flex-row gap-6 items-start text-left">
                {/* Active component picker */}
                <div className="flex-1 w-full shrink-0">
                  {currentTab === "play-stone-balloon" && <StoneBalloonGame />}
                  {currentTab === "play-cosmic-archer" && <CosmicArcherGame />}
                  {currentTab === "play-cosmic-sniper" && <CosmicSniperGame />}
                  {currentTab === "play-base-clicker" && <BaseClickerGame />}
                </div>

                {/* Right side instruction sheets + achievements check list */}
                <div className="w-full lg:w-80 shrink-0">
                  <div className="bg-[#0a0a0a] border border-white/10 rounded-2xl p-5 mb-5 font-sans">
                    
                    {/* Fetch detail list info */}
                    {(() => {
                      const slug = currentTab.replace("play-", "");
                      const activeG = games.find(g => g.slug === slug);
                      if (!activeG) return null;

                      return (
                        <>
                          <div className="flex justify-between items-start mb-3">
                            <h3 className="text-lg font-black text-white italic truncate uppercase">{activeG.title}</h3>
                            <span className="p-0.5 px-2 bg-cyan-950 text-[9px] font-mono text-cyan-300 rounded leading-none font-bold uppercase shrink-0">
                              {activeG.category}
                            </span>
                          </div>

                          <p className="text-gray-400 text-xs leading-relaxed font-sans mb-4">
                            {activeG.description}
                          </p>

                          {/* How to play instruction specs */}
                          <div className="bg-[#111111] border border-white/10 p-3 rounded-xl mb-4 text-xs font-mono text-cyan-100/95 leading-relaxed">
                            <span className="text-[10px] text-gray-500 block uppercase font-bold tracking-wider mb-1 font-mono">Panel instrukcji:</span>
                            {activeG.howToPlay}
                          </div>

                          {/* Mini metrics cards */}
                          <div className="grid grid-cols-2 gap-2 mb-4">
                            <div className="bg-white/5 p-2 rounded-lg border border-white/10 text-center">
                              <span className="text-[9px] text-gray-500 font-mono block uppercase">Odtworzeń</span>
                              <span className="text-white font-black font-semibold font-mono text-xs">{activeG.stats.plays.toLocaleString()}</span>
                            </div>
                            <div className="bg-white/5 p-2 rounded-lg border border-white/10 text-center">
                              <span className="text-[9px] text-gray-500 font-mono block uppercase">Status</span>
                              <span className="text-cyan-400 font-black font-mono text-[10px] uppercase">grywalna L2</span>
                            </div>
                          </div>

                          {/* Dedicated achievements listing for the game */}
                          <div className="border-t border-white/10 pt-4">
                            <span className="text-[9px] font-mono text-gray-500 uppercase font-black block mb-2">DOSTĘPNE OSIĄGNIĘCIA GRY:</span>
                            <div className="space-y-2">
                              {activeG.achievements.map(ach => {
                                const unlocked = user.unlockedAchievements.includes(ach.id);
                                return (
                                  <div
                                    key={ach.id}
                                    className={`p-2 rounded-xl text-[10px] flex items-center justify-between gap-2 border leading-normal ${
                                      unlocked
                                        ? "bg-cyan-950/20 border-cyan-500/15 text-cyan-300"
                                        : "bg-[#111111] border-white/5 opacity-55"
                                    }`}
                                  >
                                    <div className="flex items-center gap-1.5 min-w-0">
                                      <span className="text-md shrink-0">{ach.icon}</span>
                                      <div className="truncate">
                                        <p className="font-bold text-white font-mono truncate text-[10px] leading-tight">{ach.title}</p>
                                        <p className="text-[8px] text-gray-400 block truncate leading-none mt-0.5">{ach.description}</p>
                                      </div>
                                    </div>
                                    {unlocked ? (
                                      <span className="p-0.5 bg-emerald-990/40 border border-emerald-500/20 text-[8px] text-emerald-400 rounded-md font-bold shrink-0 uppercase">+{ach.points} KSM</span>
                                    ) : (
                                      <span className="p-0.5 bg-gray-800 text-[8px] text-gray-500 rounded-md shrink-0 uppercase">+{ach.points} KSM</span>
                                    )}
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        </>
                      );
                    })()}

                  </div>
                </div>
              </div>

              {/* Renders bottom reviews forum comments box */}
              <div className="w-full max-w-xl text-left font-sans">
                <ReviewSection gameSlug={currentTab.replace("play-", "")} />
              </div>
            </motion.div>
          )}

          {/* LEADERBOARDS SCENE SWITCH */}
          {currentTab === "leaderboards" && (
            <motion.div
              key="leaderboards"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.3 }}
            >
              <LeaderboardsView />
            </motion.div>
          )}

          {/* AI ORACLE CHAT TERMINAL */}
          {currentTab === "oracle" && (
            <motion.div
              key="oracle"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.3 }}
            >
              <AiOracle />
            </motion.div>
          )}

          {/* MOCK BADGE Claim / REWARDS STORE */}
          {currentTab === "shop" && (
            <motion.div
              key="shop"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.3 }}
            >
              <BadgeShop />
            </motion.div>
          )}

        </AnimatePresence>
      </main>

      {/* Shared high-definition Footer block */}
      <footer className="bg-[#0a0a0a] border-t border-white/10 font-mono text-[10px] py-8 text-gray-500 text-center select-none shrink-0 mt-12">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row justify-between items-center gap-4">
          <div>
            <p className="font-bold text-gray-400 uppercase tracking-tight text-[11px] mb-0.5">KOSMOFAZOWICZE.PL © 2026</p>
            <p className="leading-none text-[8px]">EMISSION_NODE_BASE_SECTOR_L2_ACTIVE</p>
          </div>

          <div className="flex gap-4">
            <span className="hover:text-white transition-colors cursor-help">Regulamin</span>
            <span className="hover:text-white transition-colors cursor-help">Polityka Bezpieczeństwa</span>
            <span className="hover:text-white transition-colors cursor-help">Dev Smart Contracts</span>
          </div>

          <p className="flex items-center gap-1.5">
            <Hexagon className="h-3.5 w-3.5 text-cyan-400 animate-spin-slow" />
            <span>Built for Base Hackathon Pro</span>
          </p>
        </div>
      </footer>

    </div>
  );
}
