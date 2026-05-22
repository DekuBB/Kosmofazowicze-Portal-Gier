'use client';

import React, { useState } from "react";
import { useGamePlatform } from "../context/GamePlatformContext";
import { ShieldCheck, Coins, Award, Sparkles, HelpCircle, FileCheck } from "lucide-react";
import { motion } from "motion/react";

interface BadgetItem {
  id: string;
  title: string;
  desc: string;
  cost: number;
  icon: string;
  color: string;
}

export const BadgeShop: React.FC = () => {
  const { user, buyBadge } = useGamePlatform();
  const [successMsg, setSuccessMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  const badgesList: BadgetItem[] = [
    {
      id: "base_pioneer",
      title: "Base Pioneer Badge",
      desc: "Znak pierwszych kolonizatorów i osadników portalu Kosmofazowicze.",
      cost: 50,
      icon: "🛸",
      color: "from-blue-600 to-cyan-400 border-cyan-500/20 text-cyan-400"
    },
    {
      id: "sb_captain",
      title: "Stone Balloon Captain",
      desc: "Prestiżowy tytuł dla wykwalifikowanych pilotów omijających kosmiczny gruz.",
      cost: 150,
      icon: "🎈",
      color: "from-rose-600 to-amber-500 border-rose-500/20 text-rose-400"
    },
    {
      id: "yield_general",
      title: "Onchain Yield General",
      desc: "Dla graczy, którzy osiągnęli wybitne zdolności wydobywania monet L2.",
      cost: 400,
      icon: "👑",
      color: "from-yellow-600 to-[#f59e0b] border-yellow-500/20 text-yellow-500"
    },
    {
      id: "sentinel_base",
      title: "Cosmic Sentinel L2",
      desc: "Najwyższy odłam obrońców, strzegących bazy danych przed infekcją.",
      cost: 1000,
      icon: "🛡️",
      color: "from-purple-600 to-fuchsia-400 border-purple-500/20 text-purple-400"
    }
  ];

  const handleMint = (badge: BadgetItem) => {
    setSuccessMsg("");
    setErrorMsg("");

    if (user.balance < badge.cost) {
      setErrorMsg(`Brak wystarczających funduszy $KSM. Potrzebujesz ${badge.cost} $KSM, by zakupić tę odznakę! Pograj w gry lub uruchom clickera.`);
      return;
    }

    if (user.badges.includes(badge.id)) {
      setErrorMsg("Posiadasz już tę odznakę w swojej onchainowej kolekcji!");
      return;
    }

    const ok = buyBadge(badge.id, badge.cost);
    if (ok) {
      setSuccessMsg(`Gratulacje mordo! Pomyślnie zamintowano odznakę "${badge.title}". Przyznano +120 XP!`);
    } else {
      setErrorMsg("Coś poszło nie tak przy zatwierdzaniu transakcji blocku.");
    }
  };

  return (
    <section className="bg-[#0a0a0a] p-6 rounded-3xl border border-white/10 shadow-xl max-w-4xl mx-auto w-full select-none text-left">
      
      {/* Title */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-white/10 pb-5 mb-6">
        <div>
          <h2 className="text-2xl font-black italic uppercase tracking-tighter text-white flex items-center gap-2">
            <Sparkles className="h-6 w-6 text-amber-400 animate-spin-slow" />
            KOSMICZNY <span className="text-cyan-400">SKLEP BADGES</span>
          </h2>
          <p className="text-gray-400 text-xs">Wymieniaj zgromadzone KosmoMonety na rzadkie odznaki reputacji onchain w sieci Base</p>
        </div>

        {/* User wallet balance */}
        <div className="bg-[#111111] border border-white/10 p-2.5 px-4 rounded-2xl flex items-center gap-2.5 font-mono text-xs shrink-0">
          <Coins className="h-4.5 w-4.5 text-amber-400" />
          <div>
            <span className="text-gray-500 block text-[9px]">Dostępne Środki</span>
            <span className="text-amber-300 font-extrabold text-[13px]">{user.balance} $KSM</span>
          </div>
        </div>
      </div>

      {/* Warning/Success Notification Alerts */}
      {successMsg && (
        <div className="p-3 bg-emerald-900/30 text-emerald-400 hover:bg-emerald-950/40 rounded-xl border border-emerald-500/20 font-mono text-[11px] mb-5 tracking-wide animate-fade-in flex items-center gap-1.5 leading-relaxed">
          <FileCheck className="h-4 w-4 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {errorMsg && (
        <div className="p-3 bg-rose-900/30 text-rose-400 hover:bg-rose-950/40 rounded-xl border border-rose-500/20 font-mono text-[11px] mb-5 animate-fade-in flex items-start gap-1.5 leading-tight">
          <span className="shrink-0 mt-0.5">⚠️</span>
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Grid mapping of Collectibles */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mb-6">
        {badgesList.map(item => {
          const owned = user.badges.includes(item.id);
          const canAfford = user.balance >= item.cost;

          return (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.25 }}
              whileHover={{ 
                y: -6, 
                scale: 1.01, 
                borderColor: "rgba(6, 182, 212, 0.45)",
                boxShadow: "0 10px 25px -5px rgba(6, 182, 212, 0.15)"
              }}
              className={`p-5 rounded-2xl border transition-all flex flex-col justify-between gap-5 relative group overflow-hidden ${
                owned
                  ? "bg-[#111111] border-emerald-500/20 cursor-default"
                  : canAfford
                    ? "bg-[#111111] border-white/10"
                    : "bg-[#111111]/40 border-white/5 opacity-70"
              }`}
            >
              <div className="flex items-start gap-4">
                {/* Badge Visual Icon Sphere */}
                <div className={`h-16 w-16 rounded-2xl bg-gradient-to-tr ${item.color} flex items-center justify-center text-4xl shadow-inner shrink-0 border border-white/10 animate-pulse`}>
                  {item.icon}
                </div>

                <div className="min-w-0">
                  <h4 className="font-extrabold text-md text-white truncate">{item.title}</h4>
                  <p className="text-xs text-gray-400 leading-snug mt-1 font-sans">{item.desc}</p>
                </div>
              </div>

              {/* Purchase panel */}
              <div className="flex justify-between items-center bg-[#050505] p-2.5 px-4 rounded-xl border border-white/10 mt-1 select-none">
                <div className="font-mono text-xs">
                  <span className="text-gray-500 block text-[9px] uppercase font-bold">Koszt emisji</span>
                  <span className="text-[#fbbf24] font-black tracking-wide flex items-center gap-1">
                    🪙 {item.cost} $KSM
                  </span>
                </div>

                {owned ? (
                  <span className="p-1 px-3 bg-emerald-950 border border-emerald-500/20 text-emerald-400 rounded-lg text-[10px] font-mono font-bold uppercase tracking-wider flex items-center gap-1">
                    <ShieldCheck className="h-3.5 w-3.5" /> Zakupiona
                  </span>
                ) : (
                  <button
                    onClick={() => handleMint(item)}
                    className={`py-1.5 px-4.5 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all cursor-pointer ${
                      canAfford
                        ? "bg-white hover:bg-cyan-400 text-black font-extrabold shadow-md shadow-cyan-500/10 font-bold"
                        : "bg-white/5 text-gray-500 border border-white/5 cursor-not-allowed text-[10px]"
                    }`}
                  >
                    Mintuj Odznakę
                  </button>
                )}
              </div>
            </motion.div>
          );
        })}
      </div>

      <div className="bg-[#111111] border border-white/10 p-3 rounded-2xl flex items-start gap-2.5 text-xs text-slate-400 mt-4 leading-normal animate-fade-in">
        <HelpCircle className="h-5 w-5 text-cyan-400 shrink-0 mt-0.5" />
        <p className="font-sans leading-relaxed">
          <strong>Czym są odznaki Kosmo Badges?</strong> To unikalne trofea reputacji, które reprezentują Twoją historyczną aktywność na naszym gamingowym portalu. Każdy udany zakup na zawsze unieśmiertelni Twój profil jako weterana portalu i odblokuje ogromną porcję XP dająca szybsze awanse poziomów.
        </p>
      </div>

    </section>
  );
};
