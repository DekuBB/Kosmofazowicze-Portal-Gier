"use client";

import React, { useState } from "react";
import { useGamePlatform } from "../context/GamePlatformContext";
import { Sparkles, Brain, Loader2, RefreshCw } from "lucide-react";

export const AiOracle: React.FC = () => {
  const { user } = useGamePlatform();
  const [loading, setLoading] = useState<boolean>(false);
  const [oracleResponse, setOracleResponse] = useState<string>("");

  const askOracle = async () => {
    setLoading(true);
    setOracleResponse("");
    try {
      const res = await fetch("/app/api/gemini/chat" || "/api/gemini/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: user.username,
          level: user.level,
          balance: user.balance,
          badges: user.badges,
          unlockedAchievements: user.unlockedAchievements
        })
      });

      const data = await res.json();
      setOracleResponse(data.response || "Brak stabilnej prognozy onchain. Wyrocznia odpoczywa.");
    } catch (e: any) {
      setOracleResponse(`Błąd połączenia z siecią Wyroczni: ${e?.message || e}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div id="ai-oracle-container" className="bg-slate-900 border border-indigo-500/20 rounded-3xl p-6 md:p-8 shadow-xl relative overflow-hidden">
      
      {/* Background neon radial glow */}
      <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/5 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-20 -left-20 w-80 h-80 bg-pink-500/5 rounded-full blur-3xl pointer-events-none" />

      <div className="flex flex-col md:flex-row gap-6 items-start justify-between relative z-10">
        <div className="flex-1">
          <h3 className="text-xl font-extrabold tracking-tight text-white flex items-center gap-2">
            <Brain className="text-indigo-400" size={20} /> Kosmiczna Wyrocznia AI (Kosmo Oracle v3)
          </h3>
          <p className="text-xs text-slate-400 mt-1.5 leading-relaxed max-w-xl">
            Wykorzystaj zaawansowaną sztuczną inteligencję Gemini do przeanalizowania swoich statystyk, poziomu doświadczenia, monet $KSM oraz prognozy onchain dla sieci Base!
          </p>
        </div>

        <button
          id="btn-ask-oracle"
          onClick={askOracle}
          disabled={loading}
          className="px-5 py-3 bg-gradient-to-r from-indigo-550 via-indigo-600 to-pink-600 hover:from-indigo-500 hover:to-pink-500 disabled:opacity-50 transition-all text-white font-bold text-xs rounded-xl flex items-center gap-2 shadow-lg shadow-indigo-600/20 cursor-pointer self-center md:self-start shrink-0"
        >
          {loading ? (
            <Loader2 className="w-4.5 h-4.5 animate-spin" />
          ) : (
            <Sparkles className="w-4.5 h-4.5" />
          )}
          {oracleResponse ? "Zapytaj Ponownie" : "Zainicjuj Przepowiednię"}
        </button>
      </div>

      {/* Renders results */}
      {(loading || oracleResponse) && (
        <div className="mt-6 border-t border-slate-800/80 pt-6">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-8 text-center gap-3">
              <Loader2 size={32} className="text-indigo-400 animate-spin" />
              <p className="text-xs font-mono text-slate-400 animate-pulse">
                Skanowanie bloków, przeliczanie gas-fee i dopasowywanie konstelacji...
              </p>
            </div>
          ) : (
            <div className="bg-slate-950/60 border border-slate-800 rounded-2xl p-5 md:p-6 text-xs md:text-sm text-slate-300 leading-relaxed font-sans whitespace-pre-wrap select-text selection:bg-indigo-500 selection:text-white">
              {oracleResponse}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
export default AiOracle;
