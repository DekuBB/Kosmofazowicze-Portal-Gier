"use client";

import React, { useRef, useState, useEffect } from "react";
import { useGamePlatform } from "../../context/GamePlatformContext";
import { Play, RotateCcw, Crosshair, Zap, Activity } from "lucide-react";

interface Target {
  x: number;
  y: number;
  radius: number;
  scale: number;
  growing: boolean;
  shrinkSpeed: number;
  points: number;
  type: "standard" | "elite" | "boss";
  lifeTime: number;
  isPerfect: boolean;
}

export const CosmicSniperGame: React.FC = () => {
  const { user, submitScore, unlockAchievement, globalSoundEnabled } = useGamePlatform();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  
  const [gameState, setGameState] = useState<"idle" | "playing" | "gameover">("idle");
  const [score, setScore] = useState<number>(0);
  const [timeRemaining, setTimeRemaining] = useState<number>(30); // 30 seconds speedround
  const [combo, setCombo] = useState<number>(1);
  const [sysFeedText, setSysFeedText] = useState<string>("");
  const [showHowToPlay, setShowHowToPlay] = useState<boolean>(false);
  const [copied, setCopied] = useState<boolean>(false);

  const handleShareScore = () => {
    const text = `🎯 Mój wynik w minigrze Kosmiczny Snajper: ${score} pkt z maksymalnym combo! Wypróbuj celność i zgarnij monety $KSM: ${window.location.origin}`;
    navigator.clipboard.writeText(text).then(() => {
      setSysFeedText("SKOPIOWANO WYNIK DO SCHOWKA!");
      setCopied(true);
      setTimeout(() => {
        setSysFeedText("");
        setCopied(false);
      }, 3500);
    });
  };

  const targetsRef = useRef<Target[]>([]);

  // Sound generator
  const playSynthSniperSound = (freqs: number[], type: OscillatorType, duration: number) => {
    if (!globalSoundEnabled) return;
    try {
      const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
      const ctx = new AudioContext();
      
      freqs.forEach((f, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(f, ctx.currentTime + idx * 0.05);
        gain.gain.setValueAtTime(0.12, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + duration);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(ctx.currentTime + idx * 0.05);
        osc.stop(ctx.currentTime + duration + idx * 0.05);
      });
    } catch {
      // quiet fail
    }
  };

  const handleFireAt = (clientX: number, clientY: number) => {
    if (gameState !== "playing") return;
    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const clickX = ((clientX - rect.left) / rect.width) * 500;
    const clickY = ((clientY - rect.top) / rect.height) * 450;

    let hitRegistered = false;

    // Check hit on targets backward
    for (let i = targetsRef.current.length - 1; i >= 0; i--) {
      const tar = targetsRef.current[i];
      const distance = Math.hypot(clickX - tar.x, clickY - tar.y);
      const targetActiveRadius = tar.radius * tar.scale;

      // Generous collision buffer for high-speed touch devices (+18 on mobile and desktop)
      if (distance <= targetActiveRadius + 18) {
        // Hit! Compare overlaps for precision bonus
        let pMultiplier = 1;
        let pText = "TRAFIONY!";
        let scoreAdd = tar.points;

        // Is scale near perfect green lock (scale between 0.82 and 1.18)
        let timeBonus = 0;
        const activeCyberLens = user.inventoryItems?.find((it: any) => it.id === "cyber_lens");
        const isCyberLensActive = activeCyberLens && activeCyberLens.expiresAt && Date.now() < activeCyberLens.expiresAt;
        const lockTolerance = isCyberLensActive ? 0.28 : 0.18;

        if (Math.abs(tar.scale - 1.0) < lockTolerance) {
          pMultiplier = 2.5;
          pText = isCyberLensActive ? "👁️‍🗨️ CYBER-SOCZEWKA! x2.5 👁️‍🗨️" : "🎯 PERFEKCYJNA SYNCHRONIZACJA! x2.5 🎯";
          timeBonus += 1;
          playSynthSniperSound([600, 800, 1200], "sine", 0.35);
          unlockAchievement("cosmic-sniper", "cs_speed_demon");
        } else {
          pMultiplier = 1.0;
          playSynthSniperSound([400, 500], "triangle", 0.2);
        }

        if (tar.type === "boss") {
          timeBonus += 2;
        } else if (tar.type === "elite") {
          timeBonus += 1;
        }

        if (timeBonus > 0) {
          setTimeRemaining(prev => Math.min(prev + timeBonus, 60)); // limit of 60s max
        }

        const finalPoints = Math.floor(scoreAdd * pMultiplier * combo);
        setScore(prev => prev + finalPoints);
        setCombo(c => Math.min(c + 1, 5));
        
        const bonusLabel = timeBonus > 0 ? ` (+${timeBonus}s TIME BOOST)` : "";
        setSysFeedText(`${pText} +${finalPoints} pkt${bonusLabel}`);
        targetsRef.current.splice(i, 1);
        hitRegistered = true;
        break;
      }
    }

    if (!hitRegistered) {
      // Miss penalty
      setCombo(1);
      playSynthSniperSound([180], "sawtooth", 0.3);
      setSysFeedText("CHYBIENIE! Mnożnik combo wyzerowany.");
    }

    setTimeout(() => setSysFeedText(""), 1200);
  };

  const handleShoot = (e: React.MouseEvent<HTMLCanvasElement>) => {
    handleFireAt(e.clientX, e.clientY);
  };

  const handleTouchShoot = (e: React.TouchEvent<HTMLCanvasElement>) => {
    e.preventDefault();
    if (e.touches.length > 0) {
      handleFireAt(e.touches[0].clientX, e.touches[0].clientY);
    }
  };

  // Timer Countdown
  useEffect(() => {
    if (gameState !== "playing") return;
    const subTimer = setInterval(() => {
      setTimeRemaining(prev => {
        if (prev <= 1) {
          clearInterval(subTimer);
          endGame();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(subTimer);
  }, [gameState]);

  // Main canvas animations
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animId: number;

    const spawnTarget = () => {
      if (Math.random() < 0.045 && targetsRef.current.length < 5) {
        const types = ["standard", "elite", "boss"];
        const randVal = Math.random();
        let type: "standard" | "elite" | "boss" = "standard";
        let radius = 25;
        let points = 20;

        if (randVal > 0.85) {
          type = "boss";
          radius = 18; // smaller, faster shrinking
          points = 80;
        } else if (randVal > 0.6) {
          type = "elite";
          radius = 22;
          points = 40;
        }

        targetsRef.current.push({
          x: 40 + Math.random() * 420,
          y: 40 + Math.random() * 370,
          radius,
          scale: 0.1,
          growing: true,
          shrinkSpeed: 0.015 + Math.random() * 0.02,
          points,
          type,
          lifeTime: 0,
          isPerfect: false
        });
      }
    };

    const runLoop = () => {
      // Dark cyber-green radar background
      ctx.fillStyle = "#020617";
      ctx.fillRect(0, 0, 500, 450);

      // Radar grid layout
      ctx.strokeStyle = "rgba(16, 185, 129, 0.05)";
      ctx.lineWidth = 1;
      for (let x = 0; x < 500; x += 50) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, 450);
        ctx.stroke();
      }
      for (let y = 0; y < 450; y += 50) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(500, y);
        ctx.stroke();
      }

      if (gameState === "playing") {
        spawnTarget();

        // Target rendering matching scales
        targetsRef.current.forEach((t, idx) => {
          t.lifeTime += 1;

          // Adjust scale in pulses
          if (t.growing) {
            t.scale += 0.045;
            if (t.scale >= 1.6) {
              t.growing = false;
            }
          } else {
            t.scale -= t.shrinkSpeed;
            if (t.scale <= 0.15) {
              // Expired, miss penalty
              targetsRef.current.splice(idx, 1);
              setCombo(1);
              return;
            }
          }

          const actR = t.radius * t.scale;

          // Target outer circle
          ctx.lineWidth = 2;
          ctx.strokeStyle = t.type === "boss" ? "#f43f5e" : t.type === "elite" ? "#f59e0b" : "#10b981";
          ctx.beginPath();
          ctx.arc(t.x, t.y, actR, 0, Math.PI * 2);
          ctx.stroke();

          // Green synchronization perfect lock ring (scale = 1.0)
          ctx.setLineDash([4, 4]);
          ctx.strokeStyle = "rgba(16, 185, 129, 0.5)";
          ctx.beginPath();
          ctx.arc(t.x, t.y, t.radius, 0, Math.PI * 2);
          ctx.stroke();
          ctx.setLineDash([]); // reset

          // Reticle hair alignment lines
          ctx.lineWidth = 1;
          ctx.strokeStyle = "rgba(255, 255, 255, 0.15)";
          ctx.beginPath();
          ctx.moveTo(t.x - actR - 10, t.y);
          ctx.lineTo(t.x + actR + 10, t.y);
          ctx.moveTo(t.x, t.y - actR - 10);
          ctx.lineTo(t.x, t.y + actR + 10);
          ctx.stroke();

          // Center blinking pulse seed
          ctx.fillStyle = t.type === "boss" ? "#e11d48" : t.type === "elite" ? "#d97706" : "#059669";
          ctx.beginPath();
          ctx.arc(t.x, t.y, 4, 0, Math.PI * 2);
          ctx.fill();
        });

        // Center overlay status indicators
        ctx.fillStyle = "rgba(16, 185, 129, 0.3)";
        ctx.font = "bold 13px font-mono";
      }

      if (gameState === "playing") {
        animId = requestAnimationFrame(runLoop);
      }
    };

    if (gameState === "playing") {
      runLoop();
    } else {
      // Draw static sci-fi board
      ctx.fillStyle = "#030712";
      ctx.fillRect(0, 0, 500, 450);
      
      ctx.strokeStyle = "#10b981";
      ctx.lineWidth = 2;
      ctx.strokeRect(10, 10, 480, 430);

      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 26px monospace";
      ctx.textAlign = "center";
      ctx.fillText("CS__KOSMO_SNIPER", 250, 150);

      ctx.font = "14px monospace";
      ctx.fillStyle = "#10b981";
      ctx.fillText(">> Zlikwiduj anomalie radaru w strefach czasowych. <<", 250, 195);
      ctx.fillText("Maksymalną celność uzyskasz, klikając dokładnie w uścisku zielonego okręgu.", 250, 220);
    }

    return () => {
      if (animId) cancelAnimationFrame(animId);
    };
  }, [gameState, combo]);

  const startSniperSession = () => {
    targetsRef.current = [];
    setScore(0);
    setCombo(1);
    
    // Check if time_warper item is active
    const activeTimeWarper = user.inventoryItems?.find((it: any) => it.id === "time_warper");
    const isTimeWarperActive = activeTimeWarper && activeTimeWarper.expiresAt && Date.now() < activeTimeWarper.expiresAt;
    const initialTime = isTimeWarperActive ? 40 : 30;

    setTimeRemaining(initialTime);
    setGameState("playing");
    playSynthSniperSound([440, 880], "sine", 0.2);
  };

  const endGame = () => {
    setGameState("gameover");
    submitScore("cosmic-sniper", score);

    if (score >= 600) {
      unlockAchievement("cosmic-sniper", "cs_legendary");
    }
  };

  return (
    <div id="cosmic-sniper-game-container" className="flex flex-col lg:flex-row gap-6 p-4 bg-slate-900 border border-slate-800 rounded-2xl max-w-4xl mx-auto text-slate-100 shadow-xl overflow-hidden">
      <div className="flex-1 flex flex-col items-center">
        <div className="w-full flex justify-between items-center mb-4 px-2">
          <div className="flex items-center gap-3">
            <span className="px-3 py-1 bg-emerald-500/10 border border-emerald-400/20 text-emerald-400 font-semibold text-xs rounded-full">
              Kosmiczny Snajper
            </span>
            {sysFeedText && (
              <span className="text-emerald-400 font-mono text-xs animate-pulse">
                {sysFeedText}
              </span>
            )}
          </div>
          <div className="flex gap-4 text-xs font-mono">
            <div>
              Czas: <span className="text-rose-400 font-bold">{timeRemaining} sek</span>
            </div>
            <div>
              Combo: <span className="text-amber-400 font-bold">x{combo}</span>
            </div>
            <div>
              Wynik: <span className="text-emerald-400 font-bold">{score} pkt</span>
            </div>
          </div>
        </div>

        <div className="relative border border-emerald-500/30 rounded-xl overflow-hidden bg-slate-950">
          <canvas
            ref={canvasRef}
            id="cosmic-sniper-canvas"
            width={500}
            height={450}
            className="block max-w-full cursor-crosshair touch-none"
            onClick={handleShoot}
            onTouchStart={handleTouchShoot}
          />

          {gameState !== "playing" && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-950/90 backdrop-blur-sm p-6 text-center">
              <Crosshair size={42} className="text-emerald-500 mb-4 animate-spin" />
              <h3 className="text-2xl font-bold font-mono tracking-tight text-emerald-400 mb-2">
                SYSTEM NAMIERZANIA ON
              </h3>
              <p className="text-xs font-mono text-slate-400 max-w-xs mb-6">
                Klikaj w rozszerzające się tarcze dokładnie wtedy, gdy ich rozmiar nakłada się z zielonym, kreskowanym okręgiem.
              </p>
              
              {gameState === "idle" ? (
                <div className="flex gap-3">
                  <button
                    id="btn-start-sniper"
                    onClick={startSniperSession}
                    className="px-5 py-2.5 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 active:scale-95 transition-all text-white font-mono text-xs font-semibold rounded-xl flex items-center gap-1.5 shadow-lg border border-emerald-400/30 cursor-pointer"
                  >
                    <Play size={14} /> URUCHOM_PROCEDURĘ
                  </button>
                  <button
                    id="btn-how-to-sniper"
                    onClick={() => setShowHowToPlay(true)}
                    className="px-5 py-2.5 bg-slate-800 hover:bg-slate-755 active:scale-95 transition-all text-slate-300 font-mono text-xs font-semibold rounded-xl flex items-center gap-1.5 border border-slate-700/60 cursor-pointer"
                  >
                    JAK_GRAĆ?
                  </button>
                </div>
              ) : (
                <div className="flex flex-col sm:flex-row gap-3">
                  <button
                    id="btn-restart-sniper"
                    onClick={startSniperSession}
                    className="px-5 py-2.5 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 active:scale-95 transition-all text-white font-mono text-xs font-semibold rounded-xl flex items-center gap-2 shadow-lg cursor-pointer"
                  >
                    <RotateCcw size={14} /> REAKTYWUJ_ZAPIS
                  </button>
                  <button
                    id="btn-share-sniper"
                    onClick={handleShareScore}
                    className="px-5 py-2.5 bg-slate-800 hover:bg-slate-705 active:scale-95 border border-slate-700 text-slate-300 font-mono transition-all text-xs font-semibold rounded-xl flex items-center gap-1.5 cursor-pointer"
                  >
                    {copied ? "KOPIOWANIE_OK!" : "UDOSTĘPNIJ_RAPORT"}
                  </button>
                </div>
              )}
            </div>
          )}

          {/* HOW TO PLAY DIALOG OVERLAY */}
          {showHowToPlay && (
            <div className="absolute inset-0 z-30 flex items-center justify-center bg-slate-950/95 backdrop-blur p-4 select-none">
              <div className="max-w-md w-full bg-slate-900 border border-slate-800 rounded-3xl p-6 text-left shadow-2xl relative">
                <h4 className="text-base font-extrabold text-emerald-400 font-mono flex items-center gap-2 mb-3">
                  ⚙️ PROTOKÓŁ: JAK_GRAĆ_SNIPER?
                </h4>
                <div className="space-y-3.5 text-xs text-slate-300 font-mono">
                  <div className="flex gap-3">
                    <span className="w-5 h-5 bg-emerald-500/10 text-emerald-400 rounded-full flex items-center justify-center font-bold text-[10px] shrink-0 border border-emerald-500/20">1</span>
                    <p><strong>Zasada działania:</strong> Na ekranie pojawiają się rozszerzające się tarcze telemetryczne. Musisz zlikwidować je uderzeniem lasera zanim znikną.</p>
                  </div>
                  <div className="flex gap-3">
                    <span className="w-5 h-5 bg-emerald-500/10 text-emerald-400 rounded-full flex items-center justify-center font-bold text-[10px] shrink-0 border border-emerald-500/20">2</span>
                    <p><strong>Premia synchronizacji:</strong> Strzał oddany idealnie, gdy obrys tarczy zbliży się do zielonego statycznego okręgu, daje aż 2.5x punktów i resetuje limity combo!</p>
                  </div>
                  <div className="flex gap-3">
                    <span className="w-5 h-5 bg-emerald-500/10 text-emerald-400 rounded-full flex items-center justify-center font-bold text-[10px] shrink-0 border border-emerald-500/20">3</span>
                    <p><strong>Mnożnik combo (do x5):</strong> Każdy udany strzał bez pudłowania podnosi combo. Jedno chybione kliknięcie resetuje mnożnik do x1.</p>
                  </div>
                </div>
                <button
                  onClick={() => setShowHowToPlay(false)}
                  className="mt-6 w-full py-2.5 bg-emerald-600 hover:bg-emerald-500 transition-all font-semibold font-mono rounded-xl text-xs text-white cursor-pointer shadow-lg shadow-emerald-600/15"
                >
                  AKTYWUJ_SENSORY_START
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="w-full lg:w-64 flex flex-col justify-between border-t lg:border-t-0 lg:border-l border-slate-800 p-4 lg:pl-6 bg-slate-900 font-mono">
        <div>
          <h4 className="font-bold text-xs text-emerald-400 mb-4 flex items-center gap-2 uppercase">
            <Activity className="text-emerald-500" size={14} /> Specyfikacja_Sektora:
          </h4>
          <ul className="space-y-3 text-[11px] text-slate-400 leading-relaxed">
            <li className="flex gap-2">
              <span className="text-emerald-400">•</span>
              Szybka likwidacja uaktywnia mnożnik COMBO aż do x5. Chybienie całkowicie resetuje bonus.
            </li>
            <li className="flex gap-2">
              <span className="text-rose-500">•</span>
              Czerwone anomalie (typu BOSS) mają ekstremalnie wąski czas skurczenia – dają aż 80 pkt podstawowo!
            </li>
            <li className="flex gap-2">
              <span className="text-amber-500">•</span>
              Wstrzeliwanie się w Perfect Ring dodaje aż x2.5 punktów, zabezpieczając rzadki status snajperski.
            </li>
          </ul>
        </div>

        <div className="mt-8 border-t border-slate-800 pt-4 text-center">
          <span className="text-[10px] text-emerald-500/60 font-mono">
            Radar system: READY // No security faults detected.
          </span>
        </div>
      </div>
    </div>
  );
};
