"use client";

import React, { useState } from "react";
import { useGamePlatform } from "../context/GamePlatformContext";
import { ArrowRightLeft, Coins, Wallet, CheckCircle, Info, ChevronRight, Sparkles } from "lucide-react";
import { motion } from "motion/react";

export const SwapView: React.FC = () => {
  const { user, swapToWallet, language, incrementMissionProgress } = useGamePlatform();
  const [swapInput, setSwapInput] = useState<string>("");
  const [swapFeedback, setSwapFeedback] = useState<string>("");
  const [errorFeedback, setErrorFeedback] = useState<string>("");

  const t = {
    PL: {
      title: "Decentralizowany Most Tokenów $KSM",
      subtitle: "Prześlij zebrane punkty gry $KSM bezpośrednio na swój zabezpieczony, podłączony portfel kryptowalutowy na Base L2.",
      rateLabel: "Autonomiczny kurs wymiany onchain",
      rateValue: "500 Platformy = 1 $KSM na Base",
      balanceTitle: "Twój stan posiadania:",
      platformBal: "Konto platformy:",
      walletBal: "Zasilenie Portfela Base:",
      simulatedAddress: "Adres portfela:",
      notConnected: "Wymagane podłączenie portfela Web3 w menu paska górnego, aby aktywować autonomiczny most transferowy.",
      placeholder: "Wpisz kwotę platformowego $KSM do mostowania",
      minAmount: "Minimalny transfer wynosi 500 monety platformowego $KSM.",
      success: "Sukces!",
      bridgeBtn: "Zrealizuj Most 505 L2 🚀",
      step1: "Podłącz portfel Web3 w prawym górnym rogu strony.",
      step2: "Uzyskaj minimum 500 monet z rozgrywek zręcznościowych lub Base Generatora.",
      step3: "Uruchom most tokenów i odbierz prawdziwe zasilenie portfela onchain."
    },
    EN: {
      title: "Decentralized $KSM Token Bridge",
      subtitle: "Bridge your accumulated platform $KSM points directly to your linked cryptographic wallet address on the Base L2 network.",
      rateLabel: "Autonomous onchain exchange conversion",
      rateValue: "500 Points = 1 $KSM on Base",
      balanceTitle: "Your Liquidity balances:",
      platformBal: "Platform Account:",
      walletBal: "Connected Base Wallet Balance:",
      simulatedAddress: "Wallet address:",
      notConnected: "Please connect your Web3 wallet using the top navigation bar to activate the decentralized token bridge.",
      placeholder: "Enter amount of platform points",
      minAmount: "The minimum bridging amount is 500 platform $KSM.",
      success: "Success!",
      bridgeBtn: "Execute 505 L2 Bridge 🚀",
      step1: "Connect your Web3 Wallet in the top navbar corner.",
      step2: "Earn at least 500 points from arcade challenges or Base Generator.",
      step3: "Trigger the autonomous bridge and verify your simulated L2 onchain balances."
    }
  }[language || "PL"];

  const handleSwapBridge = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorFeedback("");
    setSwapFeedback("");

    const amount = parseFloat(swapInput);
    if (isNaN(amount) || amount < 500) {
      setErrorFeedback(language === "PL" ? "Błąd: Minimalna kwota transferu to 500 $KSM." : "Error: Minimum bridge amount is 500 $KSM.");
      return;
    }

    const success = swapToWallet(amount);
    if (success) {
      setSwapFeedback(language === "PL" 
        ? `Most zatwierdzony pomyślnie! Wysłano +${(amount / 500).toFixed(2)} KSM na Twój portfel Base.`
        : `Bridge executed successfully! Sent +${(amount / 500).toFixed(2)} KSM to your linked Base wallet.`
      );
      setSwapInput("");
      incrementMissionProgress("swap_action", 1);
    } else {
      setErrorFeedback(language === "PL" ? "Błąd: Niewystarczający balans platformowy." : "Error: Insufficient platform balances.");
    }
  };

  return (
    <div id="swap-view-wrapper" className="grid grid-cols-1 lg:grid-cols-3 gap-6 text-left">
      {/* Sidebar: Step instructions */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 flex flex-col justify-between space-y-4">
        <div>
          <h4 className="font-extrabold text-sm text-white uppercase tracking-wider mb-3 flex items-center gap-1.5 border-b border-slate-800 pb-2">
            <Info size={15} className="text-pink-500 animate-pulse" /> Instrukcje Bridge L2
          </h4>
          <div className="space-y-4 text-xs text-slate-400">
            <div className="flex gap-2">
              <span className="w-5 h-5 rounded-full bg-slate-950 border border-slate-800 flex items-center justify-center font-mono font-bold text-indigo-400 shrink-0 select-none">1</span>
              <p>{t.step1}</p>
            </div>
            <div className="flex gap-2">
              <span className="w-5 h-5 rounded-full bg-slate-950 border border-slate-800 flex items-center justify-center font-mono font-bold text-indigo-400 shrink-0 select-none">2</span>
              <p>{t.step2}</p>
            </div>
            <div className="flex gap-2">
              <span className="w-5 h-5 rounded-full bg-slate-950 border border-slate-800 flex items-center justify-center font-mono font-bold text-indigo-400 shrink-0 select-none">3</span>
              <p>{t.step3}</p>
            </div>
          </div>
        </div>

        <div className="bg-slate-950 border border-slate-850 p-3.5 rounded-xl border-l-2 border-l-yellow-500">
          <p className="text-[11px] text-yellow-405 leading-relaxed font-mono">
            ⚠️ <strong>Uwaga:</strong> Mnożniki monet zostały zredukowane, a mostowanie wymaga rzetelnego zaangażowania. Każda transakcja zapisuje dowód kryptograficzny w systemie gry!
          </p>
        </div>
      </div>

      {/* Main Bridge Swap Card */}
      <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-3xl p-6 md:p-8 space-y-6 flex flex-col justify-between">
        <div>
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 bg-slate-950 border border-slate-800 rounded-2xl flex items-center justify-center text-xl shadow">
              💱
            </div>
            <div>
              <h3 className="text-lg font-black tracking-tight text-white">{t.title}</h3>
              <p className="text-xs text-slate-400 mt-0.5 leading-relaxed">{t.subtitle}</p>
            </div>
          </div>

          {/* Connected state & balances info banner */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-slate-950 border border-slate-850 p-4 rounded-2xl">
            <div className="space-y-1">
              <span className="text-[10px] uppercase font-bold tracking-wider text-slate-500 block">{t.platformBal}</span>
              <div className="flex items-center gap-1.5">
                <Coins size={15} className="text-yellow-500" />
                <span className="text-base font-extrabold text-white">{Math.floor(user.balance)} $KSM</span>
              </div>
            </div>

            <div className="space-y-1">
              <span className="text-[10px] uppercase font-bold tracking-wider text-slate-500 block">{t.walletBal}</span>
              <div className="flex items-center gap-1.5">
                <Wallet size={15} className="text-emerald-400" />
                <span className="text-base font-extrabold text-white">{(user.walletKsmBalance || 0.0).toFixed(4)} KSM (Base)</span>
              </div>
            </div>

            {user.walletConnected && (
              <div className="sm:col-span-2 border-t border-slate-800/60 pt-2.5 mt-1 flex flex-wrap items-center justify-between gap-1 text-[10px] font-mono">
                <span className="text-slate-500">{t.simulatedAddress}</span>
                <span className="text-indigo-400 font-bold truncate max-w-[210px] select-all">{user.walletAddress}</span>
              </div>
            )}
          </div>
        </div>

        {/* Dynamic form */}
        {!user.walletConnected ? (
          <div className="bg-slate-950/45 border border-dashed border-slate-800 p-6 rounded-2xl text-center space-y-1 mt-4">
            <p className="text-slate-400 text-xs font-semibold">{t.notConnected}</p>
            <p className="text-[10px] text-slate-500">Podłącz Metamask / Coinbase Wallet klikając w navbarze na samej górze.</p>
          </div>
        ) : (
          <form onSubmit={handleSwapBridge} className="space-y-4 mt-4 text-left">
            <div className="space-y-2">
              <label className="text-[10px] font-mono uppercase tracking-wider text-slate-400 block font-bold">
                {t.rateLabel} : <span className="text-indigo-400 font-extrabold">{t.rateValue}</span>
              </label>
              
              <div className="relative">
                <input
                  type="number"
                  placeholder={t.placeholder}
                  value={swapInput}
                  onChange={(e) => setSwapInput(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 hover:border-slate-705 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 text-slate-100 placeholder-slate-600 px-4 py-3 rounded-2xl text-xs font-mono font-bold"
                  min="500"
                  step="1"
                />
                <div className="absolute right-3 top-3 select-none flex items-center gap-1.5 font-mono text-[9px] font-bold text-slate-500 uppercase">
                  <span>Moc mostu</span>
                  <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                </div>
              </div>
              <p className="text-[10px] text-slate-500">{t.minAmount}</p>
            </div>

            {/* Error Message */}
            {errorFeedback && (
              <div className="p-3 bg-red-950/20 border border-red-500/10 rounded-xl text-center text-xs text-red-400 font-medium">
                {errorFeedback}
              </div>
            )}

            {/* Success Message */}
            {swapFeedback && (
              <div className="p-3.5 bg-emerald-950/30 border border-emerald-500/20 rounded-xl text-center text-xs text-emerald-400 font-bold flex items-center justify-center gap-2">
                <CheckCircle size={14} className="animate-bounce" /> {swapFeedback}
              </div>
            )}

            <button
              type="submit"
              className="w-full bg-gradient-to-r from-pink-600 to-indigo-600 hover:from-pink-500 hover:to-indigo-500 text-white text-xs font-black uppercase tracking-wider py-3.5 px-4 rounded-2xl transition-all cursor-pointer select-none active:scale-[0.99]"
            >
              {t.bridgeBtn}
            </button>
          </form>
        )}
      </div>
    </div>
  );
};

export default SwapView;
