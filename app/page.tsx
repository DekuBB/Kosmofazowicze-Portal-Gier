"use client";

import React, { useState } from "react";
import { useGamePlatform, DailyMission, BADGE_DEFINITIONS } from "../context/GamePlatformContext";
import { GAMES, Game } from "../lib/gamesData";
import { Navbar } from "../components/Navbar";
import { StoneBalloonGame } from "../components/games/StoneBalloonGame";
import { CosmicArcherGame } from "../components/games/CosmicArcherGame";
import { CosmicSniperGame } from "../components/games/CosmicSniperGame";
import { BaseClickerGame } from "../components/games/BaseClickerGame";
import { LeaderboardsView } from "../components/LeaderboardsView";
import { ReviewSection } from "../components/ReviewSection";
import { BadgeShop } from "../components/BadgeShop";
import { AiOracle } from "../components/AiOracle";
import { InventoryView } from "../components/InventoryView";
import { SwapView } from "../components/SwapView";
import { SettingsView } from "../components/SettingsView";
import { motion, AnimatePresence } from "motion/react";
import { XpProgressBar } from "../components/XpProgressBar";
import { 
  Gamepad2, 
  User, 
  CheckCircle2, 
  CircleDot, 
  Edit3, 
  Flame, 
  Star, 
  Sword, 
  Info,
  CalendarDays,
  Coins,
  Trophy,
  Sparkles,
  Backpack,
  ArrowRightLeft,
  Settings
} from "lucide-react";

export default function HomePage() {
  const { user, loginClassic, dailyMissions, mounted, activeTab, setActiveTab, language } = useGamePlatform();
  const [activeGameSlug, setActiveGameSlug] = useState<string>("stone-balloon");
  
  // Custom Username Changer form
  const [editUsernameMode, setEditUsernameMode] = useState<boolean>(false);
  const [newUsername, setNewUsername] = useState<string>("");

  if (!mounted) {
    // Elegant loading screen with an orbiting rocket around a planet
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-6 text-center select-none overflow-hidden relative">
        {/* Ambient star points in background */}
        <div className="absolute top-1/4 left-1/3 w-1 h-1 bg-white/20 rounded-full animate-ping" />
        <div className="absolute bottom-1/3 right-1/4 w-1 h-1 bg-white/30 rounded-full animate-pulse" />
        <div className="absolute top-1/3 right-1/3 w-0.5 h-0.5 bg-white/15 rounded-full" />

        <div className="relative w-36 h-36 mb-6 flex items-center justify-center">
          {/* Subtle orbital trajectory path */}
          <div className="absolute w-28 h-28 border border-dashed border-slate-800/80 rounded-full pointer-events-none" />
          
          {/* Planet's diagonal space ring - background half */}
          <div className="absolute w-24 h-5 border border-indigo-400/20 rounded-full rotate-[-15deg] blur-[0.5px] pointer-events-none z-10" />

          {/* Centered Planet with 3D gradient, shadows and ambient glow */}
          <div className="relative w-12 h-12 rounded-full bg-gradient-to-tr from-indigo-700 via-purple-600 to-pink-500 flex items-center justify-center shadow-[0_0_30px_rgba(99,102,241,0.4)] overflow-hidden z-20">
            {/* Planet texture detailing */}
            <div className="absolute inset-0 bg-gradient-to-b from-white/15 to-transparent rounded-full" />
            <div className="absolute top-1 left-2 w-3.5 h-3.5 bg-white/20 rounded-full blur-[1px]" />
            <div className="absolute bottom-1 right-2.5 w-5 h-1.5 bg-black/25 rounded-full blur-[1px]" />
          </div>

          {/* Planet's diagonal space ring - foreground half for depth overlap */}
          <div className="absolute w-24 h-5 border-l-2 border-r-2 border-indigo-400/40 rounded-full rotate-[-15deg] pointer-events-none z-30" />

          {/* Orbiting Rocket Rotation Wrapper using motion.div */}
          <motion.div
            className="absolute w-28 h-28 flex items-center justify-center pointer-events-none z-40"
            animate={{ rotate: 360 }}
            transition={{
              repeat: Infinity,
              duration: 3.5,
              ease: "linear"
            }}
          >
            {/* Rocket emoji positioned at the edge of the orbiting circle, angled in direction of travel */}
            <div className="absolute top-0 flex flex-col items-center">
              <span className="text-xl rotate-[45deg] drop-shadow-[0_0_8px_rgba(244,63,94,0.7)] select-none">
                🚀
              </span>
              {/* Animated exhaust flare tail */}
              <div className="w-1 h-3 bg-gradient-to-b from-orange-500 to-transparent rounded-full opacity-80 mt-[-2px] rotate-[-45deg] origin-top animate-pulse" />
            </div>
          </motion.div>
        </div>

        <h2 className="text-xs font-semibold text-slate-400 font-mono tracking-widest animate-pulse uppercase">
          Wczytywanie kosmicznych struktur...
        </h2>
      </div>
    );
  }

  // Multilingual labels mapping
  const l = {
    PL: {
      gogame: "Wybierz swoją konsolę gier Base Arcade:",
      badgesTitle: "Odznaki i Globalne Boosty",
      badgesEmpty: "Chcesz odznaczać się w grze? Zakup rzadkie odznaki w Sklepie poniżej za monety $KSM!",
      usernamePopup: "Zmień pseudonim",
      saveBtn: "Zapisz",
      levelLabel: "POZIOM",
      dailyTitle: "Wyzwania Codzienne (Daily Missions)",
      dailyDesc: "Wykonuj losowe wyzwania każdego dnia, aby pomnażać stawkę $KSM onchain! Postęp resetuje się o północy.",
      today: "DZIŚ",
      gameplayPlay: "Rozegraj",
      gameplayPlaySuf: "gry na platformie.",
      gameplayCoins: "Zbierz min.",
      gameplayCoinsSuf: "monet $KSM.",
      gameplayReview: "Dodaj swoją recenzję lub opinię.",
      activeSystem: "URUCHOMIONY SYSTEM DEWELOPERSKI",
      lockedTitle: "Konsola Arcade Zablokowana",
      lockedDesc: "Aby uzyskać dostęp do bazy gier i móc zarabiać surowce $KSM, musisz najpierw zalogować się klasycznie lub podłączyć swój portfel Web3 (np. Coinbase Wallet).",
      gatedTip: "Podłącz portfel na górze strony",
      tabArcade: "Salon Gier Arcade",
      tabLeaderboard: "Wyniki Onchain",
      tabShop: "Sklep Kosmiczny",
      tabInventory: "Ekwipunek RPG",
      tabSwaps: "Swap & Most",
      tabReviews: "Opinie Graczy",
      tabOracle: "Wyrocznia Gemini",
      tabSettings: "Ustawienia",
      activePurchasedText: "Aktywny zakupiony boost! Wygasa za:",
      expiredPurchasedText: "Ten zakupiony boost wygasł. Aktywuj go ponownie w Ekwipunku!",
      permanentBoostText: "Trwały boost za osiągnięcia - zawsze aktywny!",
      activatePrompt: "Aktywuj!"
    },
    EN: {
      gogame: "Choose your game console on Base Arcade:",
      badgesTitle: "Badges & Global Boosts",
      badgesEmpty: "Want to customize your profile? Purchase rare badges in the Store below with $KSM coins!",
      usernamePopup: "Change nickname",
      saveBtn: "Save",
      levelLabel: "LEVEL",
      dailyTitle: "Daily Achievements (Daily Missions)",
      dailyDesc: "Complete daily active missions to yield high $KSM multiplier stakes! Progress resets at midnight.",
      today: "TODAY",
      gameplayPlay: "Play",
      gameplayPlaySuf: "rounds of arcade games.",
      gameplayCoins: "Farming min.",
      gameplayCoinsSuf: "$KSM dynamic coins.",
      gameplayReview: "Post your feedback or review entry.",
      activeSystem: "EMBEDDED GAME DEV ENGINE EMULATOR",
      lockedTitle: "Arcade Console Gated",
      lockedDesc: "To unlock full-scale arcade matches and farm $KSM crypto multipliers, you must first log in or connect your Web3 wallet (e.g. Coinbase Wallet).",
      gatedTip: "Link your wallet in the navigation bar",
      tabArcade: "Arcade Games Salon",
      tabLeaderboard: "Onchain Scores",
      tabShop: "Inventory & Shop",
      tabReviews: "Player Feedback",
      tabOracle: "Gemini Oracle",
      activePurchasedText: "Active booster loaded! Expires in:",
      expiredPurchasedText: "This active booster has expired. Renew it in your Inventory!",
      permanentBoostText: "Permanent achievement boost - always active!",
      activatePrompt: "Activate!"
    }
  }[language || "PL"];

  const handleUsernameSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newUsername.trim()) return;
    loginClassic(newUsername, user.email);
    setEditUsernameMode(false);
  };

  const activeGame = GAMES.find((g) => g.slug === activeGameSlug);

  return (
    <div id="landing-page-root" className="min-h-screen bg-slate-950 flex flex-col text-slate-100 selection:bg-indigo-505 selection:text-white pb-16">
      
      {/* Platform Navigation navbar */}
      <Navbar />

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 md:px-8 py-6 space-y-8">
        
        {/* Profile Stats & Daily Missions top layout - Permanent Panel */}
        <section id="profile-dashboard-panel" className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* 1. Account summary cards */}
          <div className="lg:col-span-1 bg-slate-900 border border-slate-800 rounded-3xl p-6 flex flex-col justify-between relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/5 rounded-full blur-2xl pointer-events-none" />
            
            <div className="w-full flex justify-between items-start mb-4">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 bg-slate-950 rounded-2xl flex items-center justify-center text-xl border border-slate-800 select-none">
                  {user.walletConnected ? "🤖" : "👨‍🚀"}
                </div>
                <div className="flex flex-col text-left">
                  {editUsernameMode ? (
                    <form onSubmit={handleUsernameSubmit} className="flex gap-1.5 items-center mt-1">
                      <input
                        type="text"
                        value={newUsername}
                        onChange={(e) => setNewUsername(e.target.value)}
                        maxLength={18}
                        className="bg-slate-950 text-xs text-white p-1 rounded border border-slate-700 focus:outline-none focus:border-indigo-500"
                        placeholder={user.username}
                      />
                      <button type="submit" className="text-[10px] bg-indigo-600 hover:bg-indigo-500 px-2 py-1 rounded font-bold cursor-pointer">
                        {l.saveBtn}
                      </button>
                    </form>
                  ) : (
                    <div className="flex items-center gap-1.5">
                      <span className="font-extrabold text-sm md:text-base tracking-tight text-white truncate max-w-[150px]">
                        {user.username}
                      </span>
                      <button
                        onClick={() => {
                          setNewUsername(user.username);
                          setEditUsernameMode(true);
                        }}
                        className="p-1 hover:bg-slate-800 text-slate-400 hover:text-white rounded transition-all cursor-pointer"
                        title={l.usernamePopup}
                      >
                        <Edit3 size={11.5} />
                      </button>
                    </div>
                  )}
                  <span className="text-[10px] font-mono text-slate-400 mt-0.5 truncate max-w-[180px]">
                    {user.email}
                  </span>
                </div>
              </div>

              <span className="text-[10px] font-mono bg-indigo-500/10 border border-indigo-400/20 px-2.5 py-1 rounded text-indigo-400 font-semibold uppercase">
                {l.levelLabel} {user.level}
              </span>
            </div>

            {/* Levelling stats indicator */}
            <div className="my-3 space-y-1 bg-slate-950/40 p-3 rounded-2xl border border-slate-800/40">
              <XpProgressBar xp={user.xp} level={user.level} />
            </div>

            {/* Collected Badges badges indicators */}
            <div className="mt-4 text-left">
              <span className="text-[10px] font-mono text-slate-500 block mb-2 uppercase select-none">
                {l.badgesTitle} ({user.badges.length}):
              </span>
              {user.badges.length === 0 ? (
                <div className="text-[10px] italic text-slate-500 bg-slate-950 rounded-xl p-3 border border-slate-900 leading-normal">
                  {l.badgesEmpty}
                </div>
              ) : (
                <div className="flex flex-wrap gap-1.5">
                  {user.badges.map((bName) => {
                    const def = BADGE_DEFINITIONS[bName];
                    const isPurchased = def && def.cost !== undefined;
                    const expiry = user.activeBoosts?.[bName] || 0;
                    const isCurrentlyActive = !isPurchased || (expiry > Date.now());

                    return (
                      <span
                        key={bName}
                        className={`text-[10px] font-bold px-2.5 py-1 rounded-xl flex items-center gap-1 cursor-help transition-all ${
                          isCurrentlyActive
                            ? "bg-pink-500/10 border border-pink-500/20 text-pink-400"
                            : "bg-slate-950/80 border border-slate-800 text-slate-500 line-through decoration-slate-600"
                        }`}
                        title={
                          isPurchased
                            ? isCurrentlyActive
                              ? `${l.activePurchasedText} ${Math.max(0, Math.round((expiry - Date.now()) / (1000 * 60 * 60)))}h`
                              : l.expiredPurchasedText
                            : l.permanentBoostText
                        }
                      >
                        {isCurrentlyActive ? (
                          <Star size={11} className="fill-pink-400 text-pink-400 shrink-0" />
                        ) : (
                          <span className="text-[9px] shrink-0">⏳</span>
                        )}
                        {bName} {isPurchased && !isCurrentlyActive && <span className="text-[8px] text-indigo-400 font-normal normal-case ml-0.5">({l.activatePrompt})</span>}
                      </span>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {/* 2. Daily Challenges / Daily Missions section */}
          <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-3xl p-6 flex flex-col justify-between">
            <div className="flex justify-between items-center mb-4 text-left">
              <div>
                <h3 className="text-base font-extrabold tracking-tight text-white flex items-center gap-2">
                  <CalendarDays className="text-sky-400" size={18} /> {l.dailyTitle}
                </h3>
                <p className="text-[11px] text-slate-400 mt-0.5 leading-relaxed">
                  {l.dailyDesc}
                </p>
              </div>

              <span className="text-[9px] font-mono text-slate-500 bg-slate-950 px-2 py-1 rounded-lg border border-slate-800 flex items-center gap-1 select-none">
                <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-ping" />
                {l.today}
              </span>
            </div>

            {/* Daily tasks grid list */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-left">
              {dailyMissions.map((m) => {
                const percent = Math.min((m.current / m.target) * 100, 100);
                return (
                  <div
                    key={m.id}
                    className={`p-4 rounded-2xl border flex flex-col justify-between relative overflow-hidden transition-all ${
                      m.completed 
                        ? "bg-emerald-950/25 border-emerald-500/25" 
                        : "bg-slate-950/70 border-slate-800/80 hover:border-slate-800"
                    }`}
                  >
                    <div>
                      <div className="w-full flex justify-between items-start gap-2 mb-2">
                        <span className="font-bold text-xs text-slate-200 leading-snug">
                          {m.title}
                        </span>
                        {m.completed ? (
                          <CheckCircle2 size={15} className="text-emerald-400 shrink-0" />
                        ) : (
                          <CircleDot size={15} className="text-slate-600 shrink-0 animate-pulse" />
                        )}
                      </div>
                      
                      <p className="text-[10px] text-slate-400 leading-snug">
                        {m.type === "play_balloon" && (language === "PL" ? `Rozegraj ${m.target} gry w Stone Balloon` : `Play ${m.target} Stone Balloon games`)}
                        {m.type === "play_archer" && (language === "PL" ? `Rozegraj ${m.target} gry w Cosmic Archer` : `Play ${m.target} Cosmic Archer games`)}
                        {m.type === "play_sniper" && (language === "PL" ? `Rozegraj ${m.target} gry w Cosmic Sniper` : `Play ${m.target} Cosmic Sniper games`)}
                        {m.type === "play_clicker" && (language === "PL" ? `Zasil generator w Base Generator` : `Power up Base Generator`)}
                        {m.type === "earn_coins" && (language === "PL" ? `Wydobądź ${m.target} coins $KSM` : `Mine ${m.target} coins $KSM`)}
                        {m.type === "post_review" && (language === "PL" ? "Dodaj recenzję gier w Opiniach" : "Post your player game feedback")}
                        {m.type === "ask_oracle" && (language === "PL" ? "Zadaj kosmiczne pytanie Wyroczni AI" : "Submit AI Gemini prompt query")}
                        {m.type === "high_score_achieved" && (language === "PL" ? `Zdobądź wynik ${m.target} pkt w grach` : `Score over ${m.target} inside a game`)}
                        {m.type === "activate_item" && (language === "PL" ? "Aktywuj bonus/przedmiot w Plecaku" : "Activate boost inside Inventory")}
                        {m.type === "swap_action" && (language === "PL" ? "Zrób transfer mostu nad 500 $KSM" : "Execute 500+ $KSM L2 Bridge")}
                        {m.type === "gain_xp" && (language === "PL" ? `Zdobądź +${m.target} XP punktów` : `Earn +${m.target} experience XP`)}
                      </p>
                    </div>

                    <div className="mt-4 space-y-2">
                      <div className="w-full h-1.5 bg-slate-900 rounded-full overflow-hidden border border-slate-800">
                        <div
                          className={`h-full rounded-full transition-all duration-500 ${
                            m.completed 
                              ? "bg-gradient-to-r from-emerald-500 to-teal-500" 
                              : "bg-indigo-500"
                          }`}
                          style={{ width: `${percent}%` }}
                        />
                      </div>

                      <div className="w-full flex justify-between items-center text-[10px] font-mono">
                        <span className="text-slate-500 font-semibold">{m.current} / {m.target}</span>
                        <span className="text-yellow-400 font-extrabold flex items-center gap-0.5">
                          <Coins size={11} className="text-yellow-400" />
                          +{m.rewardCoins} $KSM
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Hub / Menu Tab Navigation (Aesthetic control layout bar) */}
        <section id="hub-menu-tab-controls" className="bg-slate-900 border border-slate-800 p-2 rounded-2xl md:rounded-3xl shadow-xl">
          <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-8 gap-1.5">
            {[
              { id: "arcade", label: l.tabArcade, icon: Gamepad2, color: "text-sky-400" },
              { id: "leaderboards", label: l.tabLeaderboard, icon: Trophy, color: "text-yellow-400" },
              { id: "shop", label: l.tabShop, icon: Coins, color: "text-pink-400" },
              { id: "inventory", label: l.tabInventory, icon: Backpack, color: "text-purple-400" },
              { id: "swaps", label: l.tabSwaps, icon: ArrowRightLeft, color: "text-orange-400" },
              { id: "reviews", label: l.tabReviews, icon: Edit3, color: "text-emerald-400" },
              { id: "oracle", label: l.tabOracle, icon: Sparkles, color: "text-purple-450" },
              { id: "settings", label: l.tabSettings, icon: Settings, color: "text-slate-400" }
            ].map((tab) => {
              const active = activeTab === tab.id;
              const IconComponent = tab.icon;
              return (
                <button
                  key={tab.id}
                  id={`tab-btn-${tab.id}`}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-1.5 px-2.5 py-4 rounded-xl transition-all cursor-pointer select-none text-center flex-col justify-center border ${
                    active 
                      ? "bg-slate-950 border-indigo-500 shadow-md text-slate-100 font-bold scale-[1.01]" 
                      : "bg-transparent border-transparent text-slate-400 hover:text-slate-200 hover:bg-slate-950/20"
                  }`}
                >
                  <IconComponent className={`${tab.color} ${active ? "animate-pulse" : ""}`} size={16} />
                  <span className="text-[9px] md:text-[10px] tracking-wider uppercase font-black truncate max-w-[85px]">{tab.label}</span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Gated visual states content windows based on the active tab hook */}
        <section id="active-hub-subview-gating" className="relative">
          <AnimatePresence mode="wait">
            {activeTab === "arcade" && (
              <motion.div
                key="arcade-view"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.25 }}
                className="space-y-8"
              >
                {/* Game selection board */}
                <div id="games-selection-shelf" className="space-y-4">
                  <div className="flex items-center gap-2">
                    <Gamepad2 className="text-sky-400 animate-bounce" size={18} />
                    <h2 className="font-block text-xs md:text-sm tracking-widest text-slate-400 uppercase select-none text-left">
                      {l.gogame}
                    </h2>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    {GAMES.map((game, idx) => {
                      const active = activeGameSlug === game.slug;
                      
                      return (
                        <div
                          key={game.slug}
                          id={`game-card-${game.slug}`}
                          onClick={() => setActiveGameSlug(game.slug)}
                          className={`p-5 rounded-2xl border transition-all cursor-pointer flex flex-col justify-between text-left relative overflow-hidden ${
                            active 
                              ? "bg-slate-900 border-indigo-500 shadow-lg shadow-indigo-500/5 ring-1 ring-indigo-500/30" 
                              : "bg-slate-900/40 border-slate-800/80 hover:border-slate-700/60 hover:bg-slate-900"
                          }`}
                        >
                          <div>
                            {/* Game Header */}
                            <div className="w-full flex justify-between items-start gap-2 mb-3">
                              <span className="px-2 py-0.5 bg-slate-950 border border-slate-800 text-[10px] font-mono text-slate-400 rounded">
                                {game.category}
                              </span>
                              {active && (
                                <div className="absolute right-3 top-3 w-2 h-2 bg-indigo-400 rounded-full animate-ping" />
                              )}
                            </div>

                            <h3 className="font-bold text-sm md:text-base text-slate-100 flex items-center gap-1">
                              {game.name}
                            </h3>
                            <p className="text-[11px] text-slate-400 mt-1.5 leading-relaxed min-h-[34px]">
                              {game.description}
                            </p>
                          </div>

                          {/* Foot rates */}
                          <div className="mt-5 pt-3 border-t border-slate-800/80 flex justify-between items-center text-[11px] font-mono">
                            <span className="text-[10px] text-slate-500">Mnożnik $KSM:</span>
                            <span className="font-bold text-emerald-400">x{game.coinYieldRate}</span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Active interactive gaming platform frame with Gating enforcement */}
                <div id="game-active-stage-frame" className="space-y-4">
                  {activeGame && (
                    <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 relative overflow-hidden">
                      
                      {/* GATING: Requiring user to be logged in or wallet linked before playing games! */}
                      {!(user.isLoggedIn || user.walletConnected) ? (
                        <div className="flex flex-col items-center justify-center py-12 px-6 text-center select-none">
                          <div className="w-16 h-16 bg-gradient-to-tr from-rose-500/20 to-pink-500/10 border border-rose-500/30 rounded-full flex items-center justify-center text-3xl mb-4 animate-pulse">
                            🔒
                          </div>
                          <h3 className="text-base font-black tracking-tight text-white uppercase">
                            {l.lockedTitle}
                          </h3>
                          <p className="text-xs text-slate-400 mt-2 max-w-sm leading-relaxed font-normal">
                            {l.lockedDesc}
                          </p>
                          <div className="mt-6 flex flex-wrap gap-3 justify-center">
                            <span className="text-[11px] font-mono text-pink-400 bg-pink-500/10 border border-pink-500/15 px-3 py-1.5 rounded-xl uppercase tracking-wider font-extrabold animate-pulse">
                              {l.gatedTip}
                            </span>
                          </div>
                        </div>
                      ) : (
                        <>
                          <div className="max-w-4xl mx-auto flex flex-col gap-2 mb-6 text-center lg:text-left">
                            <span className="text-[9px] font-mono text-indigo-400 uppercase tracking-widest block">{l.activeSystem}</span>
                            <h2 className="text-xl md:text-2xl font-black tracking-tight text-white flex items-center justify-center lg:justify-start gap-2">
                              <Sword size={22} className="text-pink-500" /> {activeGame.name}
                            </h2>
                            <p className="text-xs md:text-sm text-slate-400 max-w-3xl leading-relaxed">
                              {activeGame.longDescription}
                            </p>
                          </div>

                          {/* Renders active core game components */}
                          <div id="munted-game-engine-wrapper" className="w-full">
                            {activeGameSlug === "stone-balloon" && <StoneBalloonGame />}
                            {activeGameSlug === "cosmic-archer" && <CosmicArcherGame />}
                            {activeGameSlug === "cosmic-sniper" && <CosmicSniperGame />}
                            {activeGameSlug === "base-clicker" && <BaseClickerGame />}
                          </div>
                        </>
                      )}

                    </div>
                  )}
                </div>
              </motion.div>
            )}

            {activeTab === "leaderboards" && (
              <motion.div
                key="leaderboards-view"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.25 }}
                className="w-full"
              >
                <LeaderboardsView />
              </motion.div>
            )}

            {activeTab === "shop" && (
              <motion.div
                key="shop-view"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.25 }}
                className="w-full"
              >
                <BadgeShop />
              </motion.div>
            )}

            {activeTab === "inventory" && (
              <motion.div
                key="inventory-view"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.25 }}
                className="w-full"
              >
                <InventoryView />
              </motion.div>
            )}

            {activeTab === "swaps" && (
              <motion.div
                key="swaps-view"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.25 }}
                className="w-full"
              >
                <SwapView />
              </motion.div>
            )}

            {activeTab === "settings" && (
              <motion.div
                key="settings-view"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.25 }}
                className="w-full"
              >
                <SettingsView />
              </motion.div>
            )}

            {activeTab === "reviews" && (
              <motion.div
                key="reviews-view"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.25 }}
                className="w-full"
              >
                <ReviewSection />
              </motion.div>
            )}

            {activeTab === "oracle" && (
              <motion.div
                key="oracle-view"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.25 }}
                className="w-full"
              >
                <AiOracle />
              </motion.div>
            )}
          </AnimatePresence>
        </section>

      </main>
    </div>
  );
}
