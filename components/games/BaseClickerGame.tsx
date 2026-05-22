'use client';

import React, { useState, useEffect, useRef } from "react";
import { useGamePlatform } from "../../context/GamePlatformContext";
import { Coins, Flame, UserCheck, Computer, Database, Sparkles, HelpCircle } from "lucide-react";

interface ClickerUpgrade {
  id: string;
  name: string;
  cost: number;
  kps: number; // Coins generated per second
  count: number;
  icon: React.ReactNode;
  desc: string;
}

// Helper to get React icons for upgrades safely since React elements cannot be serialized to JSON (triggers circular structure errors)
const getUpgradeIcon = (id: string): React.ReactNode => {
  switch (id) {
    case "automation":
      return <Computer className="h-5 w-5 text-cyan-400" />;
    case "memecoins":
      return <Flame className="h-5 w-5 text-amber-500 animate-pulse" />;
    case "developer":
      return <UserCheck className="h-5 w-5 text-emerald-400" />;
    case "node":
      return <Database className="h-5 w-5 text-indigo-400" />;
    case "studio":
      return <Sparkles className="h-5 w-5 text-fuchsia-400 animate-bounce" />;
    default:
      return null;
  }
};

export const BaseClickerGame: React.FC = () => {
  const { user, addCoins, unlockAchievement } = useGamePlatform();

  // State
  const [clickerCoins, setClickerCoins] = useState(0);
  const [totalClicks, setTotalClicks] = useState(0);
  const [soundEnabled, setSoundEnabled] = useState(true);

  // Floating text labels queue
  const [floatTexts, setFloatTexts] = useState<Array<{ id: number; x: number; y: number; text: string }>>([]);
  const floatIdCounter = useRef(0);

  // State of Shop Upgrades
  const [upgrades, setUpgrades] = useState<ClickerUpgrade[]>([
    {
      id: "automation",
      name: "Bash Airdrop Script",
      cost: 15,
      kps: 0.2,
      count: 0,
      icon: <Computer className="h-5 w-5 text-cyan-400" />,
      desc: "Zautomatyzowany skrypt CLI zbierający darmowe zrzuty $KSM."
    },
    {
      id: "memecoins",
      name: "Górnik Memecoinów",
      cost: 85,
      kps: 1.2,
      count: 0,
      icon: <Flame className="h-5 w-5 text-amber-500 animate-pulse" />,
      desc: "Skaner kontraktów wyłapujący najświeższe sygnały rynkowe L2."
    },
    {
      id: "developer",
      name: "Budowniczy Solidity",
      cost: 450,
      kps: 8.0,
      count: 0,
      icon: <UserCheck className="h-5 w-5 text-emerald-400" />,
      desc: "Programista piszący zoptymalizowane pod gas smart kontrakty."
    },
    {
      id: "node",
      name: "Węzeł Walidatora Base",
      cost: 2200,
      kps: 45.0,
      count: 0,
      icon: <Database className="h-5 w-5 text-indigo-400" />,
      desc: "Zabezpieczaj bloki transakcyjne i ciesz się stałym onchain yieldem."
    },
    {
      id: "studio",
      name: "Kosmo AAA Dev Studio",
      cost: 12000,
      kps: 280.0,
      count: 0,
      icon: <Sparkles className="h-5 w-5 text-fuchsia-400 animate-bounce" />,
      desc: "Dedykowane studio gier tworzące nowe hity na kosmofazowicze.pl!"
    }
  ]);

  // Derive total KPS rate on every render to satisfy eslint
  const kpsRate = parseFloat(upgrades.reduce((sum, up) => sum + up.count * up.kps, 0).toFixed(1));

  // Load state from local storage on mount
  useEffect(() => {
    const savedClickerCoins = localStorage.getItem("clicker_coins");
    const savedUpgrades = localStorage.getItem("clicker_upgrades");
    const savedClicksCount = localStorage.getItem("clicker_clicks_total");

    // Defer state updates to avoid synchronous cascading renders
    setTimeout(() => {
      if (savedClickerCoins) {
        setClickerCoins(parseFloat(savedClickerCoins));
      }
      if (savedClicksCount) {
        setTotalClicks(parseInt(savedClicksCount));
      }
      if (savedUpgrades) {
        try {
          const parsed = JSON.parse(savedUpgrades) as ClickerUpgrade[];
          const upgradedWithIcons = parsed.map(up => ({
            ...up,
            icon: getUpgradeIcon(up.id)
          }));
          setUpgrades(upgradedWithIcons);
        } catch (e) {
          console.error("Failed load clicker upgrades:", e);
        }
      }
    }, 0);
  }, []);

  // Active passive generation ticking loop
  useEffect(() => {
    const interval = setInterval(() => {
      if (kpsRate > 0) {
        setClickerCoins(prev => {
          const nextCoins = prev + kpsRate / 10; // ticked 10 times a sec for smooth animations
          localStorage.setItem("clicker_coins", nextCoins.toFixed(2));
          return nextCoins;
        });
      }
    }, 100);

    return () => clearInterval(interval);
  }, [kpsRate]);

  // Sync state to local storage periodically
  const saveStateToStorage = (coins: number, updatedUpgrades: ClickerUpgrade[], clicks: number) => {
    localStorage.setItem("clicker_coins", coins.toFixed(2));
    const serializableUpgrades = updatedUpgrades.map(({ icon, ...rest }) => rest);
    localStorage.setItem("clicker_upgrades", JSON.stringify(serializableUpgrades));
    localStorage.setItem("clicker_clicks_total", clicks.toString());
  };

  // Sound generator
  const playSfx = (type: "click" | "upgrade" | "levelUp") => {
    if (!soundEnabled) return;
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.connect(gain);
      gain.connect(ctx.destination);

      if (type === "click") {
        osc.type = "sine";
        // Ascending notes based on current coin level for satisfaction
        const freq = 400 + (clickerCoins % 200);
        osc.frequency.setValueAtTime(freq, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(freq * 1.5, ctx.currentTime + 0.1);
        gain.gain.setValueAtTime(0.08, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.005, ctx.currentTime + 0.1);
        osc.start();
        osc.stop(ctx.currentTime + 0.1);
      } else if (type === "upgrade") {
        osc.type = "triangle";
        osc.frequency.setValueAtTime(330, ctx.currentTime); // Mi
        osc.frequency.setValueAtTime(440, ctx.currentTime + 0.08); // La
        osc.frequency.setValueAtTime(659.25, ctx.currentTime + 0.16); // Mi
        gain.gain.setValueAtTime(0.12, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.35);
        osc.start();
        osc.stop(ctx.currentTime + 0.35);
      }
    } catch (e) {
      console.warn("Sfx clicker bypass:", e);
    }
  };

  const handleCoinClick = (e: React.MouseEvent<HTMLDivElement>) => {
    // Generate manual click reward
    const clickGain = 1 + upgrades.reduce((sum, up) => sum + (up.id === "automation" ? up.count * 0.1 : 0), 0);
    const roundedGain = parseFloat(clickGain.toFixed(1));

    const nextCoins = clickerCoins + roundedGain;
    const nextClicks = totalClicks + 1;

    setClickerCoins(nextCoins);
    setTotalClicks(nextClicks);
    playSfx("click");

    // Add float text popup over clicked location
    const rect = e.currentTarget.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const clickY = e.clientY - rect.top;

    const newFloattext = {
      id: floatIdCounter.current++,
      x: clickX,
      y: clickY,
      text: `+${roundedGain} $KSM`
    };

    setFloatTexts(prev => [...prev, newFloattext]);

    // Clean up floating text after time
    setTimeout(() => {
      setFloatTexts(prev => prev.filter(t => t.id !== newFloattext.id));
    }, 1200);

    // Achievements Checking
    if (nextClicks === 1) {
      unlockAchievement("base-clicker", "bc-first-click");
    }

    saveStateToStorage(nextCoins, upgrades, nextClicks);
  };

  const buyUpgrade = (upgradeId: string) => {
    const upgradedList = upgrades.map(up => {
      if (up.id === upgradeId) {
        if (clickerCoins < up.cost) return up; // can't afford
        
        // Purchase!
        const nextTotalCoins = clickerCoins - up.cost;
        setClickerCoins(nextTotalCoins);
        playSfx("upgrade");

        const isAutomation = up.id === "automation";
        const newCount = up.count + 1;
        
        // Dynamic exponential cost scaling for incremental games (e.g. *1.16 inflation)
        const nextCost = Math.round(up.cost * 1.16);

        // State saves
        setTimeout(() => {
          // Check achievement for first investment
          unlockAchievement("base-clicker", "bc-capitalist");

          // Check for yield king achievement (KPS > 100)
          const newKps = upgrades.reduce((sum, u) => {
            const currentCount = u.id === upgradeId ? newCount : u.count;
            return sum + currentCount * u.kps;
          }, 0);
          if (newKps >= 100) {
            unlockAchievement("base-clicker", "bc-yield-king");
          }
        }, 50);

        return {
          ...up,
          count: newCount,
          cost: nextCost
        };
      }
      return up;
    });

    const targetUp = upgradedList.find(u => u.id === upgradeId);
    if (targetUp && clickerCoins >= upgrades.find(u => u.id === upgradeId)!.cost) {
      setUpgrades(upgradedList);
      saveStateToStorage(clickerCoins - upgrades.find(u => u.id === upgradeId)!.cost, upgradedList, totalClicks);
    }
  };

  // Allow claiming clicker coins into real site $KSM rewards!
  // To avoid spam but maintain fun, users can extract 1 real $KSM platform coin per 500 clicker coins up to 5 times per session.
  const claimPortalCoins = () => {
    if (clickerCoins < 500) return;

    const claimableKsm = Math.min(20, Math.floor(clickerCoins / 500));
    setClickerCoins(prev => prev - claimableKsm * 500);
    
    // Add real coins to site profile!
    addCoins(claimableKsm);
    playSfx("upgrade");

    // Push local float text alerts
    const textId = floatIdCounter.current++;
    setFloatTexts(prev => [...prev, { id: textId, x: 120, y: 120, text: `Claimowano +${claimableKsm} realnych $KSM mordo!` }]);
    setTimeout(() => {
      setFloatTexts(prev => prev.filter(t => t.id !== textId));
    }, 1800);

    saveStateToStorage(clickerCoins - claimableKsm * 500, upgrades, totalClicks);
  };

  return (
    <div className="flex flex-col lg:flex-row gap-6 p-6 bg-gray-950/80 rounded-3xl border border-white/10 shadow-2xl max-w-4xl mx-auto w-full items-stretch relative overflow-hidden">
      
      {/* Visual background lights */}
      <div className="absolute -top-32 -left-32 w-64 h-64 rounded-full bg-blue-500/10 blur-3xl pointer-events-none"></div>
      <div className="absolute -bottom-32 -right-32 w-64 h-64 rounded-full bg-cyan-500/10 blur-3xl pointer-events-none"></div>

      {/* LEFT SECTION: Clicking Sphere */}
      <div className="flex-1 flex flex-col items-center justify-between p-4 bg-slate-900/35 border border-white/5 rounded-2xl relative select-none">
        <div className="text-center">
          <h3 className="text-xl font-black text-white italic truncate text-cyan-400">YIELD COIN MINER</h3>
          <p className="text-gray-400 text-xs font-mono">VAL_MINER_STATE_ONLINE</p>
        </div>

        {/* Display Balance score */}
        <div className="my-6 text-center">
          <span className="text-gray-500 text-xs font-mono block">STAN KOSMOMONET:</span>
          <h2 className="text-4xl font-extrabold text-amber-300 font-mono tracking-wider flex items-center justify-center gap-2">
            <Coins className="h-8 w-8 text-amber-400 animate-spin" style={{ animationDuration: '6s' }} />
            {Math.floor(clickerCoins).toLocaleString()}
            <span className="text-xs text-amber-400/70">.{Math.floor((clickerCoins % 1) * 10).toString()}</span>
          </h2>
          <span className="p-1 px-3 mt-1 inline-block bg-slate-950 border border-cyan-500/20 rounded-full font-mono text-xs text-cyan-300">
            Yield Rate: <strong className="font-extrabold">{kpsRate}</strong> KSM / sek
          </span>
        </div>

        {/* Giant Pulsing Interactive Base Coin */}
        <div className="relative my-4">
          <div
            onClick={handleCoinClick}
            className="h-36 w-36 rounded-full bg-gradient-to-tr from-blue-700 via-blue-500 to-cyan-400 flex items-center justify-center shadow-lg shadow-blue-500/30 font-black text-6xl text-white select-none active:scale-95 hover:scale-102 transform transition-transform cursor-pointer border-4 border-white/20 hover:border-cyan-200/50 justify-center group uppercase tracking-widest relative z-10"
          >
            B
            <span className="absolute inset-0 rounded-full border border-cyan-400 p-2 opacity-0 group-hover:opacity-100 group-hover:scale-110 transition-all duration-300"></span>
          </div>

          {/* Floating animated texts mapping */}
          {floatTexts.map(t => (
            <div
              key={t.id}
              style={{ left: t.x - 30, top: t.y - 12 }}
              className="absolute text-orange-400 font-mono font-black text-sm pointer-events-none select-none animate-float-up z-20 whitespace-nowrap bg-slate-900/80 p-0.5 px-2 rounded-full border border-white/5 shadow-md"
            >
              {t.text}
            </div>
          ))}
        </div>

        {/* Extract earnings block */}
        <div className="w-full mt-4 border-t border-white/5 pt-4 text-center">
          <p className="text-[10px] text-gray-500 font-mono mb-2">Claimuj 500 monet, by zyskać 1 realne KSM na portalu!</p>
          <button
            onClick={claimPortalCoins}
            disabled={clickerCoins < 500}
            className={`w-full py-2.5 rounded-xl font-bold font-sans text-xs uppercase tracking-wider transition-all cursor-pointer ${
              clickerCoins >= 500
                ? "bg-amber-400 text-slate-950 hover:bg-amber-300 shadow-md shadow-amber-500/15"
                : "bg-white/5 text-gray-500 border border-white/5 cursor-not-allowed"
            }`}
          >
            Claimuj realne $KSM
          </button>
        </div>
      </div>

      {/* RIGHT SECTION: Upgrades Store */}
      <div className="flex-1 flex flex-col justify-between max-h-[460px] overflow-y-auto pr-1">
        <h4 className="text-sm font-black text-white italic mb-3 border-b border-white/5 pb-2 text-left uppercase">
          SKLEP INFRASTRUKTURY COINA
        </h4>

        <div className="flex flex-col gap-2 overflow-y-auto max-h-[380px] pr-1">
          {upgrades.map(up => {
            const canAfford = clickerCoins >= up.cost;
            return (
              <div
                key={up.id}
                onClick={() => buyUpgrade(up.id)}
                className={`p-2.5 rounded-xl border transition-all flex justify-between items-center gap-2 text-left select-none relative group cursor-pointer ${
                  canAfford
                    ? "bg-white/5 hover:bg-white/10 border-white/10 active:scale-[0.98]"
                    : "bg-slate-950/60 border-white/5 opacity-55 hover:opacity-75"
                }`}
              >
                <div className="h-10 w-10 bg-slate-900 border border-white/10 rounded-lg flex items-center justify-center">
                  {up.icon}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex justify-between items-baseline">
                    <h5 className="text-[12px] font-bold text-white truncate">{up.name}</h5>
                    <span className="text-[10px] font-mono font-black text-cyan-400">({up.count})</span>
                  </div>
                  <p className="text-[10px] text-gray-400 truncate mt-0.5">{up.desc}</p>
                  
                  <div className="flex gap-2 items-center mt-1">
                    <span className="font-mono text-[9px] text-[#fbbf24] font-bold">
                      Cost: {up.cost.toLocaleString()} KSM
                    </span>
                    <span className="font-mono text-[9px] text-gray-400">
                      KPS: +{up.kps} / sek
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
        
        <div className="bg-slate-900/40 border border-white/5 p-2 rounded-xl mt-3 flex items-start gap-1.5 text-left">
          <HelpCircle className="h-4 w-4 text-cyan-400 shrink-0 mt-0.5" />
          <p className="text-[9px] text-gray-500 font-sans leading-tight">
            *Inwestycja w infrastrukturę zwiększa wydobycie. Bash Airdrop zwiększa mnożnik Twoich manualnych kliknięć o +0.1 na zakupiony poziom!*
          </p>
        </div>
      </div>
    </div>
  );
};
