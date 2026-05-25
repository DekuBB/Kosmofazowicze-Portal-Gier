"use client";

import React, { useState, useEffect } from "react";
import { useGamePlatform, BADGE_DEFINITIONS } from "../context/GamePlatformContext";
import { motion, AnimatePresence } from "motion/react";
import { 
  Shield, 
  Sparkles, 
  Flame, 
  Clock, 
  TrendingUp, 
  Zap, 
  Briefcase, 
  Award, 
  Gem,
  CheckCircle2,
  Lock
} from "lucide-react";

export const InventoryView: React.FC = () => {
  const { 
    user, 
    activateBoost, 
    activateInventoryItem, 
    language,
    incrementMissionProgress
  } = useGamePlatform();

  const [now, setNow] = useState<number>(Date.now());

  // Real-time interval ticker to update durations/cool-downs smoothly
  useEffect(() => {
    const timer = setInterval(() => {
      setNow(Date.now());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Format expiration timestamps beautifully
  const formatTimeLeft = (expiration: number | undefined): string => {
    if (!expiration) return language === "PL" ? "Nieaktywny" : "Inactive";
    const diff = expiration - now;
    if (diff <= 0) return language === "PL" ? "Wygasł" : "Expired";

    const hours = Math.floor(diff / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((diff % (1000 * 60)) / 1000);

    return `${hours.toString().padStart(2, "0")}:${minutes.toString().padStart(2, "0")}:${seconds.toString().padStart(2, "0")}`;
  };

  // Aggregated XP, Coin and Click bonuses calculated dynamically
  let activeXpBoost = 0;
  let activeCoinBoost = 0;
  let activeClickBoost = 0;

  // Badge active boosts logic
  user.badges.forEach((b) => {
    const def = BADGE_DEFINITIONS[b];
    if (def) {
      if (def.cost !== undefined) {
        const expiry = user.activeBoosts?.[b];
        if (expiry && expiry > now) {
          activeXpBoost += def.xpBoost;
          activeCoinBoost += def.coinBoost;
          activeClickBoost += def.clickBoost;
        }
      } else {
        // Permanent highscore achievements (trwale aktywne)
        activeXpBoost += def.xpBoost;
        activeCoinBoost += def.coinBoost;
        activeClickBoost += def.clickBoost;
      }
    }
  });

  // Items active boosts logic
  user.inventoryItems?.forEach((it) => {
    if (it.expiresAt && it.expiresAt > now) {
      if (it.id === "lucky_charm") activeCoinBoost += 0.012; // 1.2%
      if (it.id === "sonda_nano") activeCoinBoost += 0.003;  // +0.3%
      if (it.id === "mini_kondensator") activeCoinBoost += 0.011; // +1.1%
      if (it.id === "krysztal_l2") activeXpBoost += 0.008; // +0.8%
    }
  });

  const hasAnyActiveBoost = activeXpBoost > 0 || activeCoinBoost > 0 || activeClickBoost > 0;

  const t = {
    PL: {
      invTitle: "Osobisty Ekwipunek RPG",
      invSubtitle: "Arsenał odznak, czarów i kosmicznego wyposażenia. Aktywuj wzmocnienia, by ułatwić i zmaksymalizować swoje zyski $KSM onchain.",
      statTitle: "Sumaryczne Globalne Modyfikatory",
      statDesc: "Agregowane wielkości wzmocnień z Twojego aktywnego ekwipunku i odblokowanych odznak:",
      xpStat: "Mnożnik XP (Poziom)",
      coinStat: "Bonus Monet $KSM",
      clickStat: "Siła Kliknięcia",
      noStats: "Brak aktywnych modyfikatorów. Konsumuj przedmioty lub aktywuj odznaki poniżej, by uzyskać kosmiczny bonus!",
      multiplierSection: "1. Aktywowane Wzmocnienia Odznak (Mnożniki 12h)",
      multiplierDesc: "Kupione za $KSM odznaki wymagają manualnego odpalenia na 12 godzin.",
      itemsSection: "2. Zasobnik Magicznych Czarów i Przedmiotów",
      itemsDesc: "Zużyj mikstury lub uaktywnij długofalowe talizmany, by zdobyć unikalne cechy.",
      permSection: "3. Stałe Odznaki Osiągnięć (Trwały Yield)",
      permDesc: "Odblokowane na stałe dzięki wybitnym wynikom w salonie gier. Ich bonusy działają zawsze pasywnie bez ograniczeń czasowych!",
      active: "AKTYWNY",
      expired: "NIEAKTYWNY",
      activateBtn: "Aktywuj na 12h ⚡",
      useBtn: "Użyj przedmiotu 🔋",
      consumeBtn: "Spożyj miksturę 🧪",
      owned: "SZTUK:",
      durationLeft: "Pozostały czas:",
      noItems: "Twój kosmiczny plecak jest pusty! Udaj się do Sklepu Kosmicznego, aby zakupić wyposażenie.",
      soon: "Mniej niż 60 min!"
    },
    EN: {
      invTitle: "Personal RPG Inventory",
      invSubtitle: "Arsenal of badges, spells, and cosmic equipment. Activate boosts to facilitate and maximize your onchain $KSM rewards.",
      statTitle: "Summary of Active Multipliers",
      statDesc: "Aggregated boosts computed dynamically from your active inventory items and unlocked badges:",
      xpStat: "XP Multiplier",
      coinStat: "$KSM Coin Yield Boost",
      clickStat: "Click Power",
      noStats: "No active modifiers. Consume spells or activate badge boosts below to receive space advantage!",
      multiplierSection: "1. Activated Badge Boosts (12h Multipliers)",
      multiplierDesc: "Acquired badges with $KSM must be manually triggered to gain 12-hour attributes.",
      itemsSection: "2. Stash of Spells & Consumable Potion Items",
      itemsDesc: "Drink experience juices or activate planetary micro-charms to modify earnings.",
      permSection: "3. Permanent Achievement Badges (Passive Yield)",
      permDesc: "Unlocked permanently by reaching high milestones in our arcade games. These work forever without renewals!",
      active: "ACTIVE",
      expired: "INACTIVE",
      activateBtn: "Activate for 12h ⚡",
      useBtn: "Equip Item 🔋",
      consumeBtn: "Drink Potion 🧪",
      owned: "QTY:",
      durationLeft: "Duration:",
      noItems: "Your adventure stash is empty! Navigate to the Cosmic Shop to acquire gear.",
      soon: "Under 1 hr remaining!"
    }
  }[language || "PL"];

  const handleActivateItem = (itId: string, name: string) => {
    activateInventoryItem(itId);
    incrementMissionProgress("activate_item", 1);
  };

  return (
    <div id="inventory-view-main" className="space-y-6">
      {/* Visual Header Grid/Bento */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 md:p-8">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-10 h-10 bg-gradient-to-tr from-indigo-500/20 to-pink-500/20 rounded-2xl flex items-center justify-center border border-indigo-500/30 text-xl">
            🎒
          </div>
          <div>
            <h3 className="text-xl font-bold text-white tracking-tight">{t.invTitle}</h3>
            <p className="text-xs text-slate-400 mt-0.5 leading-relaxed">{t.invSubtitle}</p>
          </div>
        </div>
      </div>

      {/* Global Real-Time Modifiers Summary Cards */}
      <div className="bg-slate-950 border border-slate-800/80 rounded-2xl p-5 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-48 h-48 bg-indigo-500/5 rounded-full blur-3xl pointer-events-none" />
        <div className="flex items-center gap-1.5 mb-3">
          <TrendingUp className="text-yellow-500 animate-pulse" size={16} />
          <h4 className="text-xs font-bold tracking-wider text-slate-200 uppercase">{t.statTitle}</h4>
        </div>
        <p className="text-[11px] text-slate-450 leading-relaxed mb-4">{t.statDesc}</p>

        {!hasAnyActiveBoost ? (
          <div className="p-4 bg-slate-900/40 rounded-xl border border-dashed border-slate-800 text-center">
            <p className="text-slate-500 text-xs italic leading-relaxed">{t.noStats}</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="bg-slate-900 border border-slate-800/60 p-3.5 rounded-xl text-left shadow-sm">
              <span className="text-[10px] text-slate-400 block font-mono">{t.xpStat}</span>
              <span className="text-lg font-bold text-pink-400">+{Math.round(activeXpBoost * 1000) / 10}%</span>
            </div>
            <div className="bg-slate-900 border border-slate-800/60 p-3.5 rounded-xl text-left shadow-sm">
              <span className="text-[10px] text-slate-400 block font-mono">{t.coinStat}</span>
              <span className="text-lg font-bold text-emerald-400">+{Math.round(activeCoinBoost * 1000) / 10}%</span>
            </div>
            <div className="bg-slate-900 border border-slate-800/60 p-3.5 rounded-xl text-left shadow-sm">
              <span className="text-[10px] text-slate-400 block font-mono">{t.clickStat}</span>
              <span className="text-lg font-bold text-sky-450">+{activeClickBoost} $KSM / klik</span>
            </div>
          </div>
        )}
      </div>

      {/* Sub-Section 1: Activated Badge Boosts */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 space-y-4">
        <div id="badge-boost-sub-header" className="border-l-2 border-indigo-500 pl-3">
          <h4 className="text-sm font-bold text-white uppercase tracking-wider">{t.multiplierSection}</h4>
          <p className="text-[11px] text-slate-400 mt-0.5">{t.multiplierDesc}</p>
        </div>

        {user.badges.filter(b => BADGE_DEFINITIONS[b]?.cost !== undefined).length === 0 ? (
          <div className="bg-slate-950 border border-slate-850 rounded-2xl p-6 text-center text-xs text-slate-500 italic">
            Nie posiadasz zakupionych boostów odznak do wyboru. Udaj się do Sklepu Kosmicznego, by odblokować pierwsze wzmocnienie!
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {user.badges
              .filter(b => BADGE_DEFINITIONS[b]?.cost !== undefined)
              .map((bName) => {
                const def = BADGE_DEFINITIONS[bName];
                if (!def) return null;

                const expiration = user.activeBoosts?.[bName];
                const isActive = expiration && expiration > now;
                const timeLeft = expiration ? expiration - now : 0;
                const soon = isActive && timeLeft < 60 * 60 * 1000;

                return (
                  <div 
                    key={bName}
                    id={`inv-badge-${bName}`}
                    className={`p-4 rounded-2xl border transition-all ${
                      isActive 
                        ? "bg-slate-950 border-indigo-500 ring-1 ring-indigo-500/20" 
                        : "bg-slate-950/40 border-slate-800 hover:border-slate-700 hover:bg-slate-950/75"
                    }`}
                  >
                    <div className="flex justify-between items-start gap-3">
                      <div className="flex gap-3">
                        <span className="text-3xl select-none">{def.icon}</span>
                        <div className="text-left">
                          <h5 className="font-bold text-xs text-slate-200">{bName}</h5>
                          <span className="text-[10px] text-indigo-400 font-mono font-bold leading-none block mt-0.5">
                            {def.boostText}
                          </span>
                          <p className="text-[10px] text-slate-400 mt-1 max-w-sm leading-normal">
                            {def.description}
                          </p>
                        </div>
                      </div>

                      {/* Expiration and control buttons */}
                      <div className="text-right shrink-0">
                        {isActive ? (
                          <div className="space-y-1">
                            <span className="px-1.5 py-0.5 bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 font-bold font-mono text-[9px] rounded uppercase">
                              {t.active}
                            </span>
                            <div className="flex items-center justify-end gap-1 font-mono text-[10px] text-indigo-300 mt-1">
                              <Clock size={11} className={`${soon ? "animate-spin text-rose-500" : ""}`} />
                              {formatTimeLeft(expiration)}
                            </div>
                            {soon && (
                              <span className="text-[8px] text-rose-500 font-bold block animate-pulse mt-0.5">
                                {t.soon}
                              </span>
                            )}
                          </div>
                        ) : (
                          <button
                            onClick={() => {
                              activateBoost(bName);
                              incrementMissionProgress("activate_item", 1);
                            }}
                            className="bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-[10px] px-3 py-1.5 rounded-xl cursor-pointer transition-all uppercase whitespace-nowrap"
                          >
                            {t.activateBtn}
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
          </div>
        )}
      </div>

      {/* Sub-Section 2: Magic Spells and Consumables */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 space-y-4">
        <div id="magic-spells-sub-header" className="border-l-2 border-pink-500 pl-3">
          <h4 className="text-sm font-bold text-white uppercase tracking-wider">{t.itemsSection}</h4>
          <p className="text-[11px] text-slate-400 mt-0.5">{t.itemsDesc}</p>
        </div>

        {(!user.inventoryItems || user.inventoryItems.reduce((acc, i) => acc + i.count, 0) === 0) ? (
          <div className="bg-slate-950 border border-slate-850 rounded-2xl p-6 text-center text-xs text-slate-500 italic">
            {t.noItems}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {user.inventoryItems
              .filter(it => it.count > 0 || (it.expiresAt && it.expiresAt > now))
              .map((item) => {
                const isActive = item.expiresAt && item.expiresAt > now;
                const isConsumable = item.type === "consumable";
                const isSoon = isActive && (item.expiresAt! - now) < 60 * 60 * 1000;

                return (
                  <div 
                    key={item.id}
                    id={`inv-item-${item.id}`}
                    className={`p-4 rounded-2xl border transition-all ${
                      isActive 
                        ? "bg-slate-950 border-pink-500 ring-1 ring-pink-500/10" 
                        : "bg-slate-950/45 border-slate-800 hover:border-slate-705 hover:bg-slate-950"
                    }`}
                  >
                    <div className="flex justify-between items-start gap-4">
                      <div className="flex gap-3 text-left">
                        {/* Huge aesthetic emoji representing items inside full grid item layout */}
                        <div className="w-12 h-12 bg-slate-900 border border-slate-850/60 rounded-xl flex items-center justify-center text-2xl shrink-0 select-none">
                          {item.icon}
                        </div>
                        <div>
                          <div className="flex flex-wrap items-center gap-1.5">
                            <h5 className="font-bold text-xs text-slate-200">{item.name}</h5>
                            <span className="text-[10px] bg-slate-900 px-1.5 py-0.2 border border-slate-800/80 rounded font-bold font-mono text-slate-500">
                              {t.owned} {item.count}
                            </span>
                          </div>
                          <p className="text-[10px] text-slate-400 leading-relaxed mt-1.5">
                            {item.description}
                          </p>
                        </div>
                      </div>

                      {/* Trigger Actions */}
                      <div className="shrink-0 text-right">
                        {isActive ? (
                          <div className="space-y-1 select-none">
                            <span className="px-1.5 py-0.5 bg-pink-500/10 border border-pink-500/20 text-pink-400 font-bold font-mono text-[9px] rounded uppercase">
                              {t.active}
                            </span>
                            <div className="flex items-center justify-end gap-1 font-mono text-[10px] text-pink-300 mt-1">
                              <Clock size={11} className={`${isSoon ? "animate-pulse md:animate-spin text-rose-500" : ""}`} />
                              {formatTimeLeft(item.expiresAt)}
                            </div>
                          </div>
                        ) : (
                          <button
                            onClick={() => handleActivateItem(item.id, item.name)}
                            disabled={item.count <= 0}
                            className={`font-semibold text-[10px] px-3 py-1.5 rounded-xl cursor-pointer transition-all uppercase whitespace-nowrap ${
                              item.count > 0 
                                ? "bg-pink-600 hover:bg-pink-500 text-white" 
                                : "bg-slate-850 border border-slate-800 text-slate-500 cursor-not-allowed"
                            }`}
                          >
                            {isConsumable ? t.consumeBtn : t.useBtn}
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
          </div>
        )}
      </div>

      {/* Sub-Section 3: Permanent Level Achievement Badges */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 space-y-4">
        <div id="permanent-achievements-sub-header" className="border-l-2 border-yellow-500 pl-3">
          <h4 className="text-sm font-bold text-white uppercase tracking-wider">{t.permSection}</h4>
          <p className="text-[11px] text-slate-400 mt-0.5">{t.permDesc}</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {Object.entries(BADGE_DEFINITIONS)
            .filter(([_, value]) => value.cost === undefined) // Only permanent ones
            .map(([bName, val]) => {
              const unlocked = user.badges.includes(bName);
              return (
                <div 
                  key={bName}
                  className={`p-4 rounded-2xl border transition-all ${
                    unlocked 
                      ? "bg-slate-950 border-yellow-500/30 shadow-md shadow-yellow-500/2 text-left" 
                      : "bg-slate-950/20 border-slate-800 opacity-55 text-left"
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <span className="text-3xl select-none filter group-hover:drop-shadow-[0_2px_8px_rgba(251,191,36,0.3)]">
                      {val.icon}
                    </span>
                    <div className="space-y-1">
                      <div className="flex items-center gap-1.5">
                        <h5 className="font-bold text-xs text-slate-200">{bName}</h5>
                        {unlocked ? (
                          <span className="px-1.5 py-0.2 bg-emerald-500/10 border border-emerald-500/15 text-emerald-400 font-bold font-mono text-[8px] uppercase rounded">
                            {t.unlocked}
                          </span>
                        ) : (
                          <span className="bg-slate-900 text-slate-500 border border-slate-850 p-0.5 rounded">
                            <Lock size={10} />
                          </span>
                        )}
                      </div>
                      <p className="text-[10px] text-amber-400 font-mono font-bold leading-none">
                        {val.boostText}
                      </p>
                      <p className="text-[10px] text-slate-400 leading-normal">
                        {val.description}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
        </div>
      </div>
    </div>
  );
};

export default InventoryView;
