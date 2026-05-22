'use client';

import React, { useState } from "react";
import { useGamePlatform } from "../context/GamePlatformContext";
import { Coins, LogIn, LogOut, ShieldCheck, Wallet, Orbit, Trophy, MessageSquare, ShoppingBag, Menu, X, Volume2, VolumeX } from "lucide-react";
import { XpProgressBar } from "./XpProgressBar";

interface NavbarProps {
  currentTab: string;
  setCurrentTab: (tab: string) => void;
}

export const Navbar: React.FC<NavbarProps> = ({ currentTab, setCurrentTab }) => {
  const { user, loginClassic, loginWeb3, logout, globalSoundEnabled, toggleGlobalSound } = useGamePlatform();
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Form states
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");

  const handleClassicSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    loginClassic(username, email);
    setShowLoginModal(false);
    setUsername("");
    setEmail("");
  };

  const handleWeb3Connect = (provider: string) => {
    // Generate simulated Coinbase/Metamask hex address on Base chain
    const hex = "0x" + Array.from({ length: 40 }, () => Math.floor(Math.random() * 16).toString(16)).join("");
    loginWeb3(hex, provider);
    setShowLoginModal(false);
  };

  const menuItems = [
    { id: "catalog", label: "Katalog Gier", icon: <Orbit className="h-4 w-4" /> },
    { id: "leaderboards", label: "Tablice Wyników", icon: <Trophy className="h-4 w-4" /> },
    { id: "oracle", label: "Wyrocznia AI", icon: <MessageSquare className="h-4 w-4 text-cyan-400" /> },
    { id: "shop", label: "Kosmo Sklep", icon: <ShoppingBag className="h-4 w-4" /> }
  ];

  return (
    <nav className="bg-[#0a0a0a]/95 backdrop-blur-md border-b border-white/10 text-white sticky top-0 z-50 transition-all select-none">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          
          {/* Logo Brand Brand */}
          <div className="flex items-center gap-2 shrink-0 cursor-pointer" onClick={() => setCurrentTab("catalog")}>
            <div className="h-9 w-9 bg-gradient-to-tr from-cyan-500 through-blue-500 to-purple-600 rounded-xl flex items-center justify-center shadow-lg font-black text-white italic tracking-tighter text-md border border-white/15 animate-spin-slow">
              K
            </div>
            <div>
              <span className="text-xl font-black italic tracking-tighter uppercase text-white">
                KOSMO<span className="text-cyan-400 font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-500">FAZOWICZE</span>
              </span>
              <span className="text-[9px] font-mono block text-gray-500 tracking-widest leading-none">BASE GAME HUB L2</span>
            </div>
          </div>

          {/* Desktop Navigation Links */}
          <div className="hidden md:flex space-x-1">
            {menuItems.map(item => {
              const active = currentTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setCurrentTab(item.id)}
                  className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-bold transition-all ${
                    active
                      ? "bg-white/10 text-cyan-300 border border-white/10"
                      : "text-gray-400 hover:text-white hover:bg-white/5"
                  }`}
                >
                  {item.icon}
                  {item.label}
                </button>
              );
            })}
          </div>

          {/* Right menu options: Coins, Progress, and Auth Connect */}
          <div className="hidden md:flex items-center gap-3">
            {user.isLoggedIn && (
              <div className="flex items-center gap-3 bg-[#111111] border border-white/10 p-1.5 px-3 rounded-2xl">
                
                {/* Coins Counter */}
                <div className="flex items-center gap-1.5 border-r border-white/10 pr-3">
                  <Coins className="h-4.5 w-4.5 text-amber-400 animate-pulse" />
                  <span className="text-sm font-black font-mono text-amber-300" title="KosmoMonety ($KSM) - zdobywane przez granie i clicker!">
                    {user.balance.toLocaleString()} <span className="text-[10px] text-amber-400/80">$KSM</span>
                  </span>
                </div>

                {/* Level Tag with hover details */}
                <div className="w-24">
                  <XpProgressBar currentXp={user.xp} level={user.level} />
                </div>
              </div>
            )}

            {/* Global Volume Button */}
            <button
              onClick={toggleGlobalSound}
              className={`p-2 rounded-xl transition-all border shrink-0 cursor-pointer ${
                globalSoundEnabled
                  ? "bg-cyan-950/20 border-cyan-500/30 text-cyan-400 hover:bg-cyan-950/40"
                  : "bg-slate-900 border-white/5 text-gray-500 hover:text-white hover:bg-slate-800"
              }`}
              title={globalSoundEnabled ? "Wycisz całą platformę" : "Włącz dźwięki platformy"}
            >
              {globalSoundEnabled ? <Volume2 className="h-4.5 w-4.5" /> : <VolumeX className="h-4.5 w-4.5" />}
            </button>

            {/* Auth block */}
            {user.isLoggedIn ? (
              <div className="flex items-center gap-2">
                <div className="text-right">
                  <p className="text-xs font-black truncate max-w-28 text-slate-100 font-mono leading-tight">{user.username}</p>
                  {user.walletConnected ? (
                    <span className="text-[8px] font-mono text-emerald-400 flex items-center gap-0.5 justify-end">
                      <ShieldCheck className="h-2 w-2" /> base onchain
                    </span>
                  ) : (
                    <span className="text-[8px] font-mono text-gray-500">standard gracz</span>
                  )}
                </div>

                <button
                  onClick={logout}
                  className="p-2 bg-slate-900 border border-white/5 hover:bg-rose-950/30 text-gray-400 hover:text-rose-400 rounded-xl transition-colors shrink-0"
                  title="Wyloguj ze statystyk"
                >
                  <LogOut className="h-4 w-4" />
                </button>
              </div>
            ) : (
              <button
                onClick={() => setShowLoginModal(true)}
                className="flex items-center gap-1.5 py-2 px-4.5 bg-cyan-500 hover:bg-cyan-400 text-slate-950 rounded-xl font-black text-xs uppercase tracking-wider transition-all select-none shadow-lg cursor-pointer"
              >
                <LogIn className="h-3.5 w-3.5" /> Połącz Konto
              </button>
            )}
          </div>

          {/* Mobile Hamburguer button */}
          <div className="md:hidden flex items-center">
            {user.isLoggedIn && (
              <div className="flex items-center gap-1.5 bg-slate-900/60 p-1 px-2.5 rounded-full border border-white/5 mr-2">
                <Coins className="h-3.5 w-3.5 text-amber-400" />
                <span className="text-xs font-mono font-bold text-amber-300">{user.balance}</span>
              </div>
            )}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 text-gray-400 hover:text-white"
            >
              {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>

        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-slate-950 border-t border-white/5 p-4 flex flex-col gap-2">
          {menuItems.map(item => (
            <button
              key={item.id}
              onClick={() => {
                setCurrentTab(item.id);
                setMobileMenuOpen(false);
              }}
              className={`flex items-center gap-2 p-3 rounded-xl text-sm font-bold text-left ${
                currentTab === item.id ? "bg-white/10 text-cyan-300" : "text-gray-400 hover:text-white"
              }`}
            >
              {item.icon}
              {item.label}
            </button>
          ))}
          <div className="border-t border-white/5 pt-3 mt-1 flex flex-col gap-3">
            {user.isLoggedIn ? (
              <div className="flex items-center justify-between p-2">
                <div>
                  <p className="text-sm font-bold font-mono text-white">{user.username}</p>
                  <p className="text-[10px] text-gray-500">Lvl {user.level} • {user.xp} XP</p>
                </div>
                <button
                  onClick={() => {
                    logout();
                    setMobileMenuOpen(false);
                  }}
                  className="py-1.5 px-3 bg-rose-950/40 text-rose-400 border border-rose-500/20 rounded-lg text-xs font-bold uppercase tracking-wider"
                >
                  Wyloguj
                </button>
              </div>
            ) : (
              <button
                onClick={() => {
                  setShowLoginModal(true);
                  setMobileMenuOpen(false);
                }}
                className="w-full py-2.5 bg-cyan-500 text-slate-950 font-bold rounded-xl flex items-center justify-center gap-1 text-sm uppercase"
              >
                <LogIn className="h-4 w-4" /> Połącz Konto
              </button>
            )}
          </div>
        </div>
      )}

      {/* Dynamic Pop-Up Login Dialog (Classic + simulated Web3 Base Wallet) */}
      {showLoginModal && (
        <div className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4 backdrop-blur-sm animate-fade-in select-none">
          <div className="bg-[#0a0a0a] border border-white/10 rounded-3xl p-6.5 max-w-md w-full text-left shadow-2xl relative">
            
            <button
              onClick={() => setShowLoginModal(false)}
              className="absolute top-5 right-5 text-gray-500 hover:text-white"
            >
              <X className="h-5 w-5" />
            </button>

            <h3 className="text-xl font-extrabold italic uppercase tracking-tight text-white mb-1">
              POŁĄCZ <span className="text-cyan-400">FAZĘ ONCHAIN</span>
            </h3>
            <p className="text-gray-400 text-xs mb-5 leading-relaxed font-sans">
              Zaloguj się kontem klasycznym lub połącz portfel kryptowalutowy na sieci Base, aby rejestrować swoje wyniki onchain, zdobywać rzadkie osiągnięcia i handlować $KSM.
            </p>

            {/* Simulated Web3 logins */}
            <div className="flex flex-col gap-2.5 mb-5 mb-b border-b border-white/5 pb-5">
              <span className="text-[10px] text-gray-500 font-mono font-bold uppercase tracking-wider block mb-1">
                Zalecane logowanie Web3 (Base Network)
              </span>

              <button
                onClick={() => handleWeb3Connect("Coinbase Wallet")}
                className="w-full p-3 bg-[#0052FF] hover:bg-[#1a66ff] border border-white/10 hover:border-blue-400 rounded-xl font-bold flex items-center justify-between text-white transition-all transform cursor-pointer group"
              >
                <div className="flex items-center gap-2.5">
                  <Wallet className="h-5 w-5 text-white" />
                  <span className="text-sm font-sans">Połącz Coinbase Wallet</span>
                </div>
                <span className="text-[9px] font-mono tracking-wider opacity-60 group-hover:opacity-100 bg-white/10 p-0.5 px-1.5 rounded uppercase">embedded</span>
              </button>

              <button
                onClick={() => handleWeb3Connect("Metamask")}
                className="w-full p-3 bg-[#050505] hover:bg-[#111111] border border-orange-500/20 hover:border-orange-500/50 rounded-xl font-bold flex items-center gap-2.5 text-white transition-colors transform cursor-pointer"
              >
                <span className="text-xl leading-none">🦊</span>
                <span className="text-sm font-sans flex-1 text-left">Połącz Metamask</span>
                <span className="text-[9px] font-mono tracking-wider opacity-60 bg-white/5 p-0.5 px-1.5 rounded uppercase">browser</span>
              </button>
            </div>

            {/* Traditional Email formulation */}
            <form onSubmit={handleClassicSubmit} className="flex flex-col gap-3">
              <span className="text-[10px] text-gray-500 font-mono font-bold uppercase tracking-wider block">
                Lub zaloguj się tradycyjnie (Email / Nick)
              </span>

              <div>
                <input
                  type="text"
                  placeholder="Twój Kosmo-Nick (np. KosmoBolek)"
                  required
                  value={username}
                  onChange={e => setUsername(e.target.value)}
                  className="w-full p-2.5 bg-[#050505] text-white rounded-xl text-sm border border-white/10 focus:border-cyan-400 focus:outline-none font-mono"
                />
              </div>

              <div>
                <input
                  type="email"
                  placeholder="Adres E-mail"
                  required
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  className="w-full p-2.5 bg-[#050505] text-white rounded-xl text-sm border border-white/10 focus:border-cyan-400 focus:outline-none font-mono"
                />
              </div>

              <button
                type="submit"
                className="w-full py-2.5 bg-[#111111] hover:bg-cyan-500 hover:text-slate-950 text-white font-bold rounded-xl transition-all border border-white/10 hover:border-cyan-500/50 font-sans text-xs uppercase tracking-wider shadow-inner cursor-pointer"
              >
                Załóż Kosmo-Konto
              </button>
            </form>
          </div>
        </div>
      )}
    </nav>
  );
};
