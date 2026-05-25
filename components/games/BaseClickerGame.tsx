"use client";

import React, { useState, useEffect, useRef } from "react";
import { useGamePlatform, BADGE_DEFINITIONS } from "../../context/GamePlatformContext";
import { Zap, ShoppingCart, TrendingUp, Sparkles, AlertCircle, Circle, Award } from "lucide-react";
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip } from "recharts";
import { motion, AnimatePresence } from "motion/react";

interface UpgradeItem {
  id: string;
  name: string;
  cost: number;
  passiveRate: number; // KSM per second
  owned: number;
  description: string;
}

export const BaseClickerGame: React.FC = () => {
  const { user, addCoins, unlockAchievement, globalSoundEnabled } = useGamePlatform();

  const [clicksCount, setClicksCount] = useState<number>(0);
  const [totalMined, setTotalMined] = useState<number>(0);
  const [rawBalance, setRawBalance] = useState<number>(0);
  const [swapFeedback, setSwapFeedback] = useState<string>("");
  const [showEvent, setShowEvent] = useState<boolean>(false);
  const [eventX, setEventX] = useState<number>(20);
  const [eventY, setEventY] = useState<number>(20);
  const [showHowToPlay, setShowHowToPlay] = useState<boolean>(false);
  const [copied, setCopied] = useState<boolean>(false);
  const [saveLoaded, setSaveLoaded] = useState<boolean>(false);
  const [floatingSecs, setFloatingSecs] = useState<{ x: number; y: number; text: string; id: number }[]>([]);
  const [miningHistory, setMiningHistory] = useState<{ time: string; mined: number }[]>([]);

  // Keep totalMined updated in a ref for the continuous interval logic
  const totalMinedRef = useRef(totalMined);
  useEffect(() => {
    totalMinedRef.current = totalMined;
  }, [totalMined]);

  // Record mining history every 3 seconds for recharts line rendering
  useEffect(() => {
    let secondCounter = 0;
    const historyTimer = setInterval(() => {
      secondCounter += 3;
      setMiningHistory((prev) => {
        const next = [...prev, { time: `${secondCounter}s`, mined: Math.round(totalMinedRef.current * 10) / 10 }];
        // Keep last 12 points for visual compression
        if (next.length > 12) {
          next.shift();
        }
        return next;
      });
    }, 3000);
    return () => clearInterval(historyTimer);
  }, []);
  const triggerSynthTone = (freq: number, type: OscillatorType, duration: number) => {
    if (!globalSoundEnabled) return;
    try {
      const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
      const ctx = new AudioContext();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      
      osc.type = type;
      osc.frequency.setValueAtTime(freq, ctx.currentTime);
      gain.gain.setValueAtTime(0.08, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + duration);
      
      osc.connect(gain);
      gain.connect(ctx.destination);
      
      osc.start();
      osc.stop(ctx.currentTime + duration);
    } catch {
      // quiet fail
    }
  };

  // Expanded upgrades list to offer significantly more gameplay progression
  const [upgrades, setUpgrades] = useState<UpgradeItem[]>([
    {
      id: "up_l2",
      name: "Optymalizator L2",
      cost: 15,
      passiveRate: 0.15,
      owned: 0,
      description: "Przeprowadza transakcje rollup, dając +0.15 $KSM/sek."
    },
    {
      id: "up_zk",
      name: "Zk-Miner Bot",
      cost: 80,
      passiveRate: 1.0,
      owned: 0,
      description: "Wdraża zero-knowledge dowody, dając +1.0 $KSM/sek."
    },
    {
      id: "up_node",
      name: "Walidator Base",
      cost: 350,
      passiveRate: 5.0,
      owned: 0,
      description: "Uruchamia dedykowany node sieciowy, dając +5.0 $KSM/sek."
    },
    {
      id: "up_quantum",
      name: "Kwantowy Superkomputer",
      cost: 1250,
      passiveRate: 20.0,
      owned: 0,
      description: "Wykorzystuje splątanie kwantowe, dodając +20.0 $KSM/sek."
    },
    {
      id: "up_agent",
      name: "AI Smart Agent",
      cost: 4800,
      passiveRate: 80.0,
      owned: 0,
      description: "Samodzielna sztuczna inteligencja handluje onchain: +80.0 $KSM/sek."
    },
    {
      id: "up_wormhole",
      name: "Tunel Wormhole",
      cost: 15000,
      passiveRate: 300.0,
      owned: 0,
      description: "Przesyła zasoby między wymiarami: +300.0 $KSM/sek."
    },
    {
      id: "up_singularity",
      name: "Singularity AI Core",
      cost: 55000,
      passiveRate: 1200.0,
      owned: 0,
      description: "Katalizator AGI synchronizuje nody wydobywcze: +1200.0 $KSM/sek."
    },
    {
      id: "up_unichain",
      name: "Hipermost Unichain",
      cost: 180000,
      passiveRate: 5000.0,
      owned: 0,
      description: "Koncentruje wielołańcuchową płynność finansową: +5000.0 $KSM/sek."
    },
    {
      id: "up_base_galaxy",
      name: "Galaktyczna Sieć Base",
      cost: 750000,
      passiveRate: 20000.0,
      owned: 0,
      description: "Przenosi procesy cywilizacyjne prosto onchain: +20000.0 $KSM/sek."
    }
  ]);

  // Load progress from localStorage on mount
  useEffect(() => {
    try {
      const saved = localStorage.getItem("kosmo_games_base_generator_v2");
      if (saved) {
        const parsed = JSON.parse(saved);
        if (typeof parsed.totalMined === "number") setTotalMined(parsed.totalMined);
        if (typeof parsed.rawBalance === "number") setRawBalance(parsed.rawBalance);
        if (typeof parsed.clicksCount === "number") setClicksCount(parsed.clicksCount);
        if (Array.isArray(parsed.upgrades)) {
          setUpgrades((current) => current.map((up) => {
            const savedUp = parsed.upgrades.find((su: any) => su.id === up.id);
            if (savedUp) {
              return {
                ...up,
                owned: savedUp.owned ?? up.owned,
                cost: savedUp.cost ?? up.cost
              };
            }
            return up;
          }));
        }
      }
    } catch (e) {
      console.error("Failed to load base clicker progress:", e);
    } finally {
      setSaveLoaded(true);
    }
  }, []);

  // Write progress to localStorage when state updates
  useEffect(() => {
    if (!saveLoaded) return;
    try {
      const dataToSave = {
        totalMined,
        rawBalance,
        clicksCount,
        upgrades: upgrades.map(up => ({ id: up.id, owned: up.owned, cost: up.cost }))
      };
      localStorage.setItem("kosmo_games_base_generator_v2", JSON.stringify(dataToSave));
    } catch (e) {
      console.error("Failed to save base clicker progress:", e);
    }
  }, [totalMined, rawBalance, clicksCount, upgrades, saveLoaded]);

  const handleResetProgress = () => {
    if (!confirm("Czy na pewno chcesz zresetować całkowicie postęp w fabryce Base Generator? Surowce i ulepszenia zostaną wyczyszczone.")) return;
    try {
      localStorage.removeItem("kosmo_games_base_generator_v2");
      setTotalMined(0);
      setRawBalance(0);
      setClicksCount(0);
      setUpgrades(prev => prev.map(up => ({
        ...up,
        owned: 0,
        cost: getInitialUpgradeCost(up.id)
      })));
      triggerSynthTone(200, "sawtooth", 0.4);
    } catch (e) {
      console.error(e);
    }
  };

  const getInitialUpgradeCost = (id: string): number => {
    const initialCosts: Record<string, number> = {
      up_l2: 15,
      up_zk: 80,
      up_node: 350,
      up_quantum: 1250,
      up_agent: 4800,
      up_wormhole: 15000,
      up_singularity: 55000,
      up_unichain: 180000,
      up_base_galaxy: 750000
    };
    return initialCosts[id] ?? 100;
  };

  const handleShareScore = () => {
    const text = `💎 Mój urobek w Base Generator Clicker: ${Math.round(totalMined)} $KSM! Dołącz do mnie, rozbudowuj kopalnię i zgarniaj monety na Kosmo Games: ${window.location.origin}`;
    navigator.clipboard.writeText(text).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 3000);
    });
  };

  const [swappedAmount, setSwappedAmount] = useState<number | null>(null);
  const [showSwapSuccess, setShowSwapSuccess] = useState<boolean>(false);

  const handleSwapCoins = () => {
    if (rawBalance < 5000) return;
    
    const swapAmount = Math.floor(rawBalance / 5000);
    const rawToDeduct = swapAmount * 5000;
    
    addCoins(swapAmount);
    setRawBalance((prev) => prev - rawToDeduct);
    setSwappedAmount(swapAmount);
    setShowSwapSuccess(true);
    
    // Play sci-fi transaction cash/bridge sound tone!
    triggerSynthTone(600, "sine", 0.1);
    setTimeout(() => triggerSynthTone(900, "sine", 0.25), 120);
    
    setSwapFeedback(`BRIDGE_OK! Wymieniono ${rawToDeduct} Raw $KSM na +${swapAmount} $KSM w portfelu!`);
    setTimeout(() => {
      setShowSwapSuccess(false);
    }, 4000);
    
    setTimeout(() => {
      setSwapFeedback("");
      setSwappedAmount(null);
    }, 4500);
  };

  // Calculate dynamic click power utilizing Badge boost modifiers
  let clickPowerModifier = 1;
  user.badges.forEach((b) => {
    const def = BADGE_DEFINITIONS[b];
    if (def && def.clickBoost) {
      if (def.cost !== undefined) {
        const expiry = user.activeBoosts?.[b];
        if (expiry && Date.now() < expiry) {
          clickPowerModifier += def.clickBoost;
        }
      } else {
        clickPowerModifier += def.clickBoost;
      }
    }
  });

  // Apply Nano Drill item boost (+10 click power) if active
  const activeNanoDrill = user.inventoryItems?.find(it => it.id === "nano_drill");
  if (activeNanoDrill && activeNanoDrill.expiresAt && Date.now() < activeNanoDrill.expiresAt) {
    clickPowerModifier += 10;
  }

  // Total passive mining speed limit
  const basePassiveRate = upgrades.reduce((sum, item) => sum + item.passiveRate * item.owned, 0);
  const walletBonusMultiplier = user.walletConnected ? 1.15 : 1.0;
  
  // Dynamic compounding modifiers (Level + Badge boosts)
  let badgePassiveMultiplier = 1.0;
  user.badges.forEach((b) => {
    const def = BADGE_DEFINITIONS[b];
    if (def && def.coinBoost) {
      if (def.cost !== undefined) {
        const expiry = user.activeBoosts?.[b];
        if (expiry && Date.now() < expiry) {
          badgePassiveMultiplier += def.coinBoost;
        }
      } else {
        badgePassiveMultiplier += def.coinBoost;
      }
    }
  });

  // Apply Lucky Charm (+15% score/coin yields) if active
  const luckyCharmBC = user.inventoryItems?.find(it => it.id === "lucky_charm");
  if (luckyCharmBC && luckyCharmBC.expiresAt && Date.now() < luckyCharmBC.expiresAt) {
    badgePassiveMultiplier += 0.15;
  }

  const levelBonusMultiplier = 1.0 + (user.level - 1) * 0.05; // +5% speed per level
  
  const currentPassiveRate = Math.round(basePassiveRate * walletBonusMultiplier * badgePassiveMultiplier * levelBonusMultiplier * 10) / 10;

  // Manual click logic
  const handleBaseClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const nextClicks = clicksCount + 1;
    setClicksCount(nextClicks);
    if (nextClicks === 100) {
      unlockAchievement("base-clicker", "bc_clicker_100");
    }

    setTotalMined((prev) => prev + clickPowerModifier);
    setRawBalance((prev) => prev + clickPowerModifier);
    triggerSynthTone(400 + Math.random() * 200, "sine", 0.08);

    // Create floating popups
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const popupId = Date.now();
    setFloatingSecs((f) => [...f, { x, y, text: `+${clickPowerModifier} Raw`, id: popupId }]);
    setTimeout(() => {
      setFloatingSecs((f) => f.filter((item) => item.id !== popupId));
    }, 800);
  };

  // Passive Mining Ticker of blocks
  useEffect(() => {
    const timer = setInterval(() => {
      if (currentPassiveRate > 0) {
        setTotalMined((total) => total + currentPassiveRate);
        setRawBalance((prev) => prev + currentPassiveRate);
      }
    }, 1000);
    return () => clearInterval(timer);
  }, [currentPassiveRate]);

  // Achievement check for pasywne wydobycie
  useEffect(() => {
    if (currentPassiveRate >= 50) {
      unlockAchievement("base-clicker", "bc_whale");
    }
  }, [currentPassiveRate]);

  // Upgrade buying logic
  const buyUpgrade = (item: UpgradeItem) => {
    if (user.balance < item.cost) {
      triggerSynthTone(150, "triangle", 0.2); // Reject note
      return;
    }

    // Deduct coins and increment upgrading state
    addCoins(-item.cost);
    
    const nextOwned = item.owned + 1;
    if (item.id === "up_zk" && nextOwned === 5) {
      unlockAchievement("base-clicker", "bc_miner");
    }

    setUpgrades((prev) => prev.map((up) => {
      if (up.id === item.id) {
        return {
          ...up,
          owned: nextOwned,
          cost: Math.floor(up.cost * 1.35) // scalable pricing
        };
      }
      return up;
    }));

    triggerSynthTone(550, "sine", 0.15); // Success chime
  };

  // Random floating transactions events triggers
  useEffect(() => {
    const eventTimer = setInterval(() => {
      if (Math.random() < 0.25) {
        setEventX(10 + Math.random() * 80);
        setEventY(10 + Math.random() * 80);
        setShowEvent(true);

        setTimeout(() => setShowEvent(false), 4500); // 4.5s expiry
      }
    }, 9000); // every 9 seconds attempts
    return () => clearInterval(eventTimer);
  }, []);

  const handleGasClick = () => {
    setShowEvent(false);
    const gasBonus = 50;
    setTotalMined((prev) => prev + gasBonus);
    setRawBalance((prev) => prev + gasBonus);
    triggerSynthTone(880, "sine", 0.45);
  };

  // Calculate realtime progress values towards achievements
  const zkMinersItem = upgrades.find((u) => u.id === "up_zk");
  const achievementsProgress = [
    {
      title: "Entuzjasta Gazu (bc_clicker_100)",
      desc: "Manualne kliknięcia w rdzeń",
      current: clicksCount,
      target: 100,
      reward: "10 KSM / +50 XP",
      isUnlocked: user.unlockedAchievements.includes("bc_clicker_100")
    },
    {
      title: "Szybki Rollup (bc_miner)",
      desc: "Aktywuj 5 botów Zk-Miner",
      current: zkMinersItem ? zkMinersItem.owned : 0,
      target: 5,
      reward: "30 KSM & Mistrz Smart Contractów",
      isUnlocked: user.unlockedAchievements.includes("bc_miner")
    },
    {
      title: "Płetwal Portfela (bc_whale)",
      desc: "Wydobywaj pasywnie 50 KSM/s",
      current: currentPassiveRate,
      target: 50,
      reward: "100 KSM / +500 XP",
      isUnlocked: user.unlockedAchievements.includes("bc_whale")
    }
  ];

  return (
    <div id="base-clicker-game-container" className="flex flex-col gap-6 p-4 md:p-6 bg-slate-900 border border-slate-800 rounded-3xl max-w-5xl mx-auto text-slate-100 shadow-2xl overflow-hidden font-sans">
      
      {/* Top statistics overview bar */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 border-b border-slate-800 pb-4">
        <div>
          <span className="px-2.5 py-1 bg-sky-500/10 border border-sky-400/20 text-sky-400 font-bold text-[10px] uppercase tracking-wider rounded-md">
            Wydobycie Base Blockchain L2
          </span>
          <h3 className="text-lg font-black text-white mt-1">Base Generator</h3>
        </div>

        <div className="flex items-center gap-6 font-mono text-right sm:self-end">
          <div>
            <span className="text-[10px] text-slate-500 block">DODATEK KLIKNIĘĆ (ODZNAKI):</span>
            <span className="text-xs font-bold text-pink-400">+{clickPowerModifier - 1} KSM / klik</span>
          </div>
          <div>
            <span className="text-[10px] text-slate-500 block">PASYWNA PRĘDKOŚĆ:</span>
            <span className="text-sm font-bold text-sky-400 flex items-center gap-1 justify-end">
              <TrendingUp size={14} /> {currentPassiveRate} KSM/sek
            </span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left column: Visual Game Core Board & Recharget Trend Chart */}
        <div className="lg:col-span-7 flex flex-col gap-6">
          
          {/* Active Miner Core Card */}
          <div className="bg-slate-950/60 border border-slate-800/80 rounded-2xl p-6 flex flex-col items-center relative overflow-hidden group">
            <div className="absolute top-4 left-4 flex items-center gap-1.5 text-[11px] font-semibold text-slate-400 bg-slate-900 border border-slate-800/60 px-2 py-0.5 rounded-full">
              <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-ping" />
              Sesja online KSM
            </div>

            <div className="absolute top-4 right-4 flex gap-2 z-20">
              <button
                onClick={() => setShowHowToPlay(true)}
                className="px-2.5 py-1 bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 rounded-lg text-[9px] font-bold cursor-pointer transition-all uppercase tracking-wider"
              >
                Jak grać?
              </button>
              <button
                onClick={handleShareScore}
                className="px-2.5 py-1 bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 rounded-lg text-[9px] font-bold cursor-pointer transition-all uppercase tracking-wider"
              >
                {copied ? "Zapisano!" : "Udostępnij"}
              </button>
              <button
                onClick={handleResetProgress}
                className="px-2.5 py-1 bg-red-950/60 hover:bg-red-900/60 border border-red-900/40 text-red-300 rounded-lg text-[9px] font-bold cursor-pointer transition-all uppercase tracking-wider"
                title="Resetuje cały lokalny zapis kopalni Base"
              >
                Reset
              </button>
            </div>

            {/* Base Clicker Circle interactive */}
            <div className="relative w-64 h-64 sm:w-72 sm:h-72 flex items-center justify-center select-none my-2">
              
              {/* Pulsing light rings around block */}
              <div className="absolute inset-0 bg-sky-500/5 rounded-full blur-3xl" />
              <div className="absolute w-60 h-60 border border-sky-500/10 rounded-full animate-[spin_20s_linear_infinite]" />
              <div className="absolute w-52 h-52 border-2 border-dashed border-sky-400/15 rounded-full animate-[spin_35s_linear_infinite]" />

              <div
                id="clicker-orb"
                onClick={handleBaseClick}
                className="w-40 h-40 bg-gradient-to-tr from-sky-600 to-blue-800 hover:from-sky-500 hover:to-blue-700 active:scale-95 border-4 border-sky-400/40 rounded-full flex flex-col items-center justify-center cursor-pointer transition-all shadow-xl shadow-sky-500/10 relative group z-10"
              >
                <Circle className="w-16 h-16 text-white animate-pulse" />
                <div className="absolute font-black text-slate-200 font-mono text-lg tracking-wider pointer-events-none mt-2">
                  BASE
                </div>
                
                {/* Visual shine overlay */}
                <div className="absolute inset-0 bg-white/5 rounded-full pointer-events-none group-hover:bg-white/10" />
              </div>

              {/* Random Gas Sparkle Event */}
              {showEvent && (
                <button
                  id="floating-event-gas"
                  onClick={handleGasClick}
                  className="absolute px-3 py-1.5 bg-yellow-500 hover:bg-yellow-400 text-slate-950 font-bold border border-yellow-300 rounded-xl text-[10px] flex items-center gap-1 cursor-pointer shadow-lg animate-bounce transition-all z-20"
                  style={{ top: `${eventY}%`, left: `${eventX}%` }}
                >
                  <Sparkles className="w-3.5 h-3.5" /> Fast Gas! +50 KSM
                </button>
              )}

              {/* Floating score alerts */}
              {floatingSecs.map((f) => (
                <div
                  key={f.id}
                  className="absolute font-black text-sm text-sky-400 font-mono animate-ping pointer-events-none z-30"
                  style={{ left: f.x, top: f.y }}
                >
                  {f.text}
                </div>
              ))}
            </div>

            <div className="w-full flex flex-col items-center gap-4 mt-2 border-t border-slate-800/40 pt-4">
              <div className="grid grid-cols-2 gap-4 w-full max-w-sm text-center font-mono">
                <div className="bg-slate-900/60 border border-slate-800 p-2.5 rounded-xl">
                  <span className="text-[9px] text-slate-400 block uppercase pt-0.5">Łączny urobek</span>
                  <span className="text-xs font-bold text-slate-300">{Math.round(totalMined)} Surowy $KSM</span>
                </div>
                <div className="bg-sky-950/20 border border-sky-800/40 p-2.5 rounded-xl">
                  <span className="text-[9px] text-sky-400 block uppercase pt-0.5">Surowiec do Swapu</span>
                  <span className="text-sm font-black text-sky-400">{Math.round(rawBalance)} Raw</span>
                </div>
              </div>

              {/* Exact visual calculator representation box */}
              <div className="w-full max-w-sm bg-slate-950/70 border border-slate-800/80 p-3.5 rounded-2xl flex flex-col gap-2 relative overflow-hidden">
                <div className="flex justify-between items-center text-[10px] font-mono select-none">
                  <span className="text-slate-400">Kurs wymiany:</span>
                  <span className="font-bold text-yellow-500">5000 Raw : 1 $KSM</span>
                </div>

                <div className="bg-slate-900/80 border border-slate-800/60 rounded-xl p-3 flex flex-col text-center font-mono relative overflow-hidden">
                  <span className="text-[10px] text-slate-400 uppercase tracking-widest">Kalkulator Wymiany L2</span>
                  <div className="text-yellow-400 font-extrabold text-lg mt-1 flex items-center justify-center gap-1.5 animate-pulse">
                    Otrzymasz: {Math.floor(rawBalance / 5000)} $KSM
                  </div>
                  <span className="text-[9px] text-slate-500 mt-1">
                    Pozostanie w maszynie: {Math.floor(rawBalance % 5000)} surowych punktów
                  </span>
                </div>

                <div className="flex items-center justify-between gap-1 bg-slate-900 border border-slate-800/60 p-2 rounded-xl">
                  <div className="text-left font-mono">
                    <span className="text-[9px] text-slate-500 block">Bridge Status:</span>
                    <span className="text-[10px] font-bold text-emerald-400">GOTOWY</span>
                  </div>

                  <button
                    id="swap-l2-raw-btn"
                    onClick={handleSwapCoins}
                    disabled={rawBalance < 5000}
                    className={`px-4 py-2 rounded-lg font-mono text-[10px] sm:text-xs font-bold uppercase transition-all flex items-center gap-1 cursor-pointer select-none ${
                      rawBalance >= 5000
                        ? "bg-gradient-to-r from-yellow-500 to-amber-600 hover:from-yellow-400 hover:to-amber-500 text-slate-950 shadow-md shadow-yellow-500/10 active:scale-95"
                        : "bg-slate-900 text-slate-600 border border-slate-800 cursor-not-allowed"
                    }`}
                  >
                    <Zap size={11.5} className="fill-current" />
                    Wykonaj Swap
                  </button>
                </div>

                {/* ANIMATED TRANSITION OVERLAY FOR SWAP SUCCESS */}
                <AnimatePresence>
                  {showSwapSuccess && (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.9, y: 15 }}
                      animate={{ opacity: 1, scale: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.95, y: -10 }}
                      transition={{ type: "spring", stiffness: 300, damping: 22 }}
                      className="absolute inset-0 bg-slate-950/95 flex flex-col items-center justify-center p-3 text-center border border-indigo-500/30 rounded-2xl z-25"
                    >
                      <motion.div
                        initial={{ rotate: -90, scale: 0.5 }}
                        animate={{ rotate: 0, scale: 1 }}
                        transition={{ delay: 0.1, type: "spring" }}
                        className="w-10 h-10 bg-gradient-to-tr from-yellow-500 to-amber-500 text-slate-950 font-black rounded-full flex items-center justify-center shadow-lg"
                      >
                        <Zap size={18} className="fill-current" />
                      </motion.div>
                      <p className="text-xs font-black text-white font-mono mt-2 tracking-tight">
                        SUKCES WYMIANY SWAP!
                      </p>
                      <p className="text-[11px] font-semibold text-yellow-400 font-mono mt-1">
                        Otrzymano +{swappedAmount} $KSM onchain!
                      </p>
                      <p className="text-[9px] text-slate-400 font-mono mt-0.5">
                        Zaktualizowano stan portfela gracza w sieci Base v2.
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>

                {rawBalance < 500 && (
                  <span className="text-[8px] font-mono text-slate-500 text-center uppercase tracking-wide">
                    Wymagane min. 500 Raw $KSM do autoryzacji L2 bridge
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* HOW TO PLAY DIALOG OVERLAY */}
          {showHowToPlay && (
            <div className="absolute inset-0 z-30 flex items-center justify-center bg-slate-950/95 backdrop-blur p-4 select-none rounded-2xl">
              <div className="max-w-md w-full bg-slate-900 border border-slate-800 rounded-3xl p-6 text-left shadow-2xl relative">
                <h4 className="text-base font-extrabold text-sky-400 flex items-center gap-2 mb-3">
                  ⛏️ Przewodnik: Jak grać w Base clicker?
                </h4>
                <div className="space-y-3.5 text-xs text-slate-300">
                  <div className="flex gap-3">
                    <span className="w-5 h-5 bg-sky-500/10 text-sky-400 rounded-full flex items-center justify-center font-bold text-[10px] shrink-0 border border-sky-500/20">1</span>
                    <p><strong>Klikaj w rdzeń:</strong> Każde kliknięcie w niebieską kulę denerwuje minerów L2 i generuje monety $KSM na podstawie poziomu Twojej siły kliku.</p>
                  </div>
                  <div className="flex gap-3">
                    <span className="w-5 h-5 bg-sky-500/10 text-sky-400 rounded-full flex items-center justify-center font-bold text-[10px] shrink-0 border border-sky-500/20">2</span>
                    <p><strong>Kupuj ulepszenia robotów:</strong> Wypełniaj kontrakty, aby zatrudnić boty i serwery walidacyjne, generujące setki $KSM pasywnie co sekundę (nawet bez klikania!).</p>
                  </div>
                  <div className="flex gap-3">
                    <span className="w-5 h-5 bg-sky-500/10 text-sky-400 rounded-full flex items-center justify-center font-bold text-[10px] shrink-0 border border-sky-500/20">3</span>
                    <p><strong>Łap bonusy gazowe:</strong> Co pewien czas w luźnej przestrzeni miga żółty przycisk "Fast Gas!". Kliknij go szybko, aby natychmiastowo uzyskać premię +50 KSM!</p>
                  </div>
                </div>
                <button
                  onClick={() => setShowHowToPlay(false)}
                  className="mt-6 w-full py-2.5 bg-sky-600 hover:bg-sky-500 transition-all font-semibold rounded-xl text-xs text-white cursor-pointer shadow-lg shadow-sky-600/15"
                >
                  Uruchom generator kopalni
                </button>
              </div>
            </div>
          )}

          {/* Recharts dynamic area chart mapping the trend */}
          <div className="bg-slate-950/60 border border-slate-800/80 rounded-2xl p-5">
            <h4 className="font-bold text-xs text-slate-300 flex items-center gap-1.5 mb-4 uppercase tracking-wider">
              <TrendingUp className="text-emerald-400" size={14} /> Wykres Trendu Minerów (KSM w Czasie)
            </h4>

            <div className="h-44 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={miningHistory} margin={{ top: 5, right: 5, left: -25, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorMined" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#0ea5e9" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#0ea5e9" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="time" stroke="#475569" fontSize={9} tickLine={false} />
                  <YAxis stroke="#475569" fontSize={9} tickLine={false} />
                  <Tooltip
                    contentStyle={{ background: "#0f172a", border: "1px solid #1e293b", borderRadius: "10px", fontSize: "11px" }}
                    labelStyle={{ color: "#94a3b8" }}
                    itemStyle={{ color: "#0ea5e9" }}
                  />
                  <Area type="monotone" dataKey="mined" name="Mined ($KSM)" stroke="#0ea5e9" strokeWidth={2} fillOpacity={1} fill="url(#colorMined)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
            <p className="text-[10px] text-slate-500 font-mono text-center mt-2.5">
              Wizualizacja rejestruje trend inkrementalnego wydobywania w block-bazy co 3 sekundy.
            </p>
          </div>

        </div>

        {/* Right column: Shop Contracts & Challenges Overlap progress */}
        <div className="lg:col-span-5 flex flex-col gap-6">
          
          {/* Contracts / Upgrades List */}
          <div className="bg-slate-950/40 border border-slate-800/80 rounded-2xl p-5">
            <h4 className="font-bold text-xs text-slate-300 mb-4 flex items-center gap-2 uppercase tracking-wider">
              <ShoppingCart className="text-sky-400" size={14} /> Zintegrowane ulepszenia L2:
            </h4>

            <div className="space-y-2.5 max-h-[300px] overflow-y-auto pr-1">
              {upgrades.map((item) => {
                const isAffordable = user.balance >= item.cost;
                return (
                  <button
                    key={item.id}
                    onClick={() => buyUpgrade(item)}
                    disabled={user.balance < item.cost}
                    className={`w-full text-left p-3 border rounded-xl flex flex-col justify-between transition-all ${
                      isAffordable 
                        ? "bg-slate-900 border-slate-800 hover:border-slate-700 cursor-pointer" 
                        : "bg-slate-950 border-slate-900 opacity-60 cursor-not-allowed"
                    }`}
                  >
                    <div className="w-full flex justify-between items-center mb-1">
                      <span className="text-xs font-bold text-slate-200">{item.name}</span>
                      <span className="text-[10px] font-mono bg-sky-500/10 border border-sky-500/25 px-1.5 py-0.5 rounded text-sky-400 font-bold">
                        {item.owned} posiadanych
                      </span>
                    </div>
                    <p className="text-[10px] text-slate-400 mb-2 leading-relaxed">
                      {item.description}
                    </p>
                    <div className="w-full flex justify-between items-center text-xs font-mono">
                      <span className="text-[10px] text-emerald-400">+{item.passiveRate} KSM/s</span>
                      <span className={`font-bold ${isAffordable ? "text-yellow-400" : "text-slate-500"}`}>
                        Koszt: {item.cost} $KSM
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Real-time Challenge/Achievements Progress Overlay */}
          <div className="bg-slate-950/40 border border-slate-800/80 rounded-2xl p-5">
            <h4 className="font-bold text-xs text-slate-300 mb-3.5 flex items-center gap-1.5 uppercase tracking-wider">
              <Award className="text-pink-400" size={14} /> 🏆 Postęp Wyzwań & Milestones:
            </h4>

            <div className="space-y-3 font-mono">
              {achievementsProgress.map((ach) => {
                const percentage = Math.min(100, Math.floor((ach.current / ach.target) * 100));
                
                return (
                  <div key={ach.title} className="p-2.5 bg-slate-900/60 rounded-xl border border-slate-800/60 flex flex-col gap-1.5 text-left">
                    <div className="flex justify-between items-start">
                      <div>
                        <span className="text-[11px] font-bold text-slate-200 block">{ach.title}</span>
                        <span className="text-[9px] text-slate-400">{ach.desc}</span>
                      </div>
                      
                      {ach.isUnlocked ? (
                        <span className="text-[9px] font-bold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 px-1.5 py-0.5 rounded">
                          ZDANE
                        </span>
                      ) : (
                        <span className="text-[9px] font-bold bg-slate-950 text-slate-500 border border-slate-800 px-1.5 py-0.5 rounded">
                          W TOKU
                        </span>
                      )}
                    </div>

                    {/* Progress slider bar representation */}
                    <div className="w-full bg-slate-950 h-2 rounded-full overflow-hidden border border-slate-800 relative">
                      <div 
                        className={`h-full rounded-full transition-all duration-500 ${
                          ach.isUnlocked ? "bg-emerald-500" : "bg-gradient-to-r from-sky-500 to-indigo-500"
                        }`}
                        style={{ width: `${percentage}%` }}
                      />
                    </div>

                    <div className="flex justify-between items-center text-[9px] text-slate-400">
                      <span>Nagroda: {ach.reward}</span>
                      <span className="font-bold text-slate-300">{ach.current} / {ach.target} ({percentage}%)</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Wallet multiplier notice card */}
          <div className="p-3.5 bg-sky-950/15 border border-sky-900/30 rounded-2xl flex gap-3 items-start">
            <AlertCircle size={16} className="text-sky-400 shrink-0 mt-0.5" />
            <div className="text-[10px] leading-relaxed text-slate-400 text-left">
              <span className="font-bold text-slate-300 block">Autentyczna Integracja Onchain:</span> 
              Posiadanie podłączonego portfela Web3 w sieci Base daje automatyczny boost deweloperski <span className="text-emerald-400 font-bold">+15% copy-speed</span>. Odznaki zakupione w sklepie gwarantują ponadto modyfikator XP i dodatkowych KSM we wszystkich minigrach platformy!
            </div>
          </div>

        </div>

      </div>

    </div>
  );
};

export default BaseClickerGame;
