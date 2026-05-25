"use client";

import React, { useState } from "react";
import { useGamePlatform } from "../context/GamePlatformContext";
import XpProgressBar from "./XpProgressBar";
import { Volume2, VolumeX, Wallet, LogOut, Loader2, Sparkles, LogIn } from "lucide-react";
import { auth } from "../lib/firebase";

export const Navbar: React.FC = () => {
  const { user, globalSoundEnabled, toggleGlobalSound, loginWeb3, loginGoogle, logout } = useGamePlatform();
  const [connecting, setConnecting] = useState<boolean>(false);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState<boolean>(false);

  const simulateWalletConnect = async () => {
    if (user.walletConnected) return;
    setConnecting(true);
    // Simulate smart contract wallet payload challenge
    await new Promise((resolve) => setTimeout(resolve, 1400));
    const randomAddress = `0x${Array.from({ length: 40 }, () => Math.floor(Math.random() * 16).toString(16)).join("")}`;
    await loginWeb3(randomAddress, "Coinbase Wallet");
    setConnecting(false);
  };

  return (
    <>
      <header id="main-navigation-navbar" className="sticky top-0 z-40 bg-slate-900/80 backdrop-blur-md border-b border-slate-800/80 px-4 md:px-8 py-3.5 flex items-center justify-between shadow-lg">
        
        {/* Brand logo details */}
        <div className="flex items-center gap-2">
          <div className="w-9 h-9 bg-gradient-to-tr from-sky-500 via-indigo-500 to-pink-500 rounded-lg flex items-center justify-center shadow-lg shadow-indigo-500/10">
            <span className="font-black text-slate-950 font-mono tracking-tighter text-base">K3</span>
          </div>
          <div className="flex flex-col">
            <h1 className="font-extrabold text-sm md:text-base tracking-tight leading-tight text-white flex items-center gap-1">
              KOSMO GAMES <span className="text-[10px] bg-sky-500/10 text-sky-400 border border-sky-400/20 px-1 py-0.5 rounded-full font-bold">WEB3</span>
            </h1>
            <span className="text-[9px] text-slate-400 font-mono tracking-wider uppercase md:block hidden">Base Ecosystem Portal</span>
          </div>
        </div>

        {/* User Stats, dynamic states & level progress */}
        <div className="flex items-center gap-3 md:gap-6">
          
          {/* Animated XP Progress */}
          <div className="md:block hidden">
            <XpProgressBar xp={user.xp} level={user.level} />
          </div>

          {/* Currency balance display */}
          <div className="flex items-center gap-2 bg-slate-950/80 border border-slate-800 px-3 py-1.5 rounded-xl">
            <div className="w-5 h-5 bg-gradient-to-r from-yellow-500 to-amber-600 rounded-full flex items-center justify-center text-slate-950 font-bold font-mono text-xs shadow">
              $
            </div>
            <div className="flex flex-col text-left">
              <span className="text-[9px] text-slate-500 font-mono leading-none">Monety</span>
              <span className="text-xs font-black font-mono text-yellow-400 mt-0.5">{user.balance} $KSM</span>
            </div>
          </div>

          {/* Quick mute settings trigger */}
          <button
            id="btn-navbar-mute-toggle"
            onClick={toggleGlobalSound}
            title={globalSoundEnabled ? "Wycisz dźwięki systemu" : "Włącz dźwięki systemu"}
            className={`p-2.5 rounded-xl border transition-all cursor-pointer ${
              globalSoundEnabled 
                ? "bg-slate-800/40 border-slate-700/60 text-slate-200 hover:bg-slate-800" 
                : "bg-rose-950/20 border-rose-900/20 text-rose-400 hover:bg-rose-900/10"
            }`}
          >
            {globalSoundEnabled ? <Volume2 size={16} /> : <VolumeX size={16} />}
          </button>

          {/* Dynamic authentic options */}
          {user.walletConnected ? (
            <div className="flex items-center gap-2">
              <div className="hidden md:flex flex-col text-right">
                <span className="text-[8px] text-emerald-400 font-extrabold bg-emerald-500/10 border border-emerald-500/20 px-1.5 py-0.5 rounded leading-none select-none">
                  WEB3 LIVE
                </span>
                <span className="text-[10px] font-mono text-slate-300 mt-1 font-bold">
                  {user.username}
                </span>
              </div>
              <button
                id="btn-disconnect-wallet"
                onClick={() => setShowLogoutConfirm(true)}
                title="Wyloguj i Odłącz"
                className="p-2.5 bg-slate-800/50 hover:bg-rose-950/35 hover:text-rose-400 border border-slate-700/80 rounded-xl transition-all cursor-pointer"
              >
                <LogOut size={16} />
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              {/* If logged in via Google Cloud */}
              {auth.currentUser && !auth.currentUser.isAnonymous ? (
                <div className="flex items-center gap-2">
                  <div className="hidden md:flex flex-col text-right pr-1">
                    <span className="text-[8px] text-sky-400 font-bold bg-sky-500/10 border border-sky-400/20 px-1.5 py-0.5 rounded leading-none select-none">
                      CHMURA
                    </span>
                    <span className="text-[10px] font-mono text-slate-300 mt-1 font-bold truncate max-w-[120px]">
                      {user.username}
                    </span>
                  </div>
                  <button
                    id="btn-logout-google"
                    onClick={() => setShowLogoutConfirm(true)}
                    title="Wyloguj się z Chmury"
                    className="p-2.5 bg-slate-800/40 hover:bg-rose-950/30 hover:text-rose-400 border border-slate-700/50 rounded-xl transition-all cursor-pointer mr-1"
                  >
                    <LogOut size={15} />
                  </button>
                </div>
              ) : (
                <button
                  id="btn-login-google"
                  onClick={loginGoogle}
                  title="Zaloguj przez Google"
                  className="px-3 py-2 bg-slate-800 hover:bg-slate-700 border border-slate-700/60 transition-all font-bold rounded-xl text-xs flex items-center gap-1.5 text-slate-200 cursor-pointer shadow-sm hover:text-white"
                >
                  <LogIn size={14} className="text-sky-400" />
                  <span className="hidden sm:inline">Google Cloud</span>
                </button>
              )}

              {/* Always provide option to connect Web3 Wallet */}
              <button
                id="btn-connect-wallet"
                onClick={simulateWalletConnect}
                disabled={connecting}
                className="px-4 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 disabled:opacity-50 transition-all font-semibold rounded-xl text-xs flex items-center gap-1.5 text-white shadow shadow-blue-500/10 cursor-pointer"
              >
                {connecting ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Wallet className="w-3.5 h-3.5" />
                )}
                {connecting ? "Łączenie..." : "Podłącz Portfel"}
              </button>
            </div>
          )}
        </div>
      </header>

      {/* CONFIRMATION LOGOUT DIALOG */}
      {showLogoutConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 backdrop-blur-md p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 max-w-sm w-full text-center shadow-2xl relative">
            <div className="w-12 h-12 bg-rose-500/10 border border-rose-500/20 text-rose-400 rounded-full flex items-center justify-center mx-auto mb-4">
              <LogOut size={22} className="animate-pulse" />
            </div>
            <h3 className="text-base font-bold text-slate-100">Potwierdzenie wylogowania</h3>
            <p className="text-xs text-slate-400 mt-2 leading-relaxed">
              Czy na pewno chcesz zakończyć bieżącą sesję Kosmo Games i odłączyć systemy onchain? Twój dotychczasowy postęp został automatycznie zsynchronizowany chmurze.
            </p>
            <div className="flex gap-2.5 mt-6">
              <button
                id="btn-logout-cancel"
                onClick={() => setShowLogoutConfirm(false)}
                className="flex-1 py-2.5 bg-slate-850 hover:bg-slate-800 border border-slate-800 text-slate-300 rounded-xl text-xs font-semibold transition-all cursor-pointer"
              >
                Anuluj
              </button>
              <button
                id="btn-logout-confirm"
                onClick={() => {
                  logout();
                  setShowLogoutConfirm(false);
                }}
                className="flex-1 py-2.5 bg-rose-600 hover:bg-rose-500 text-white rounded-xl text-xs font-semibold transition-all cursor-pointer shadow-lg shadow-rose-600/10 hover:shadow-rose-600/20"
              >
                Wyloguj i Odłącz
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
export default Navbar;
