"use client";

import React, { useRef, useState, useEffect } from "react";
import { useGamePlatform } from "../../context/GamePlatformContext";
import { Play, RotateCcw, Volume2, VolumeX, Shield, Award } from "lucide-react";

interface Balloon {
  id: number;
  x: number;
  y: number;
  radius: number;
  color: string;
  speedY: number;
  points: number;
  isGold: boolean;
  type: "standard" | "gold" | "slow";
  oscillateSpeed: number;
  oscillateRange: number;
  angle: number;
}

interface Stone {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  active: boolean;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
  alpha: number;
  radius: number;
}

export const StoneBalloonGame: React.FC = () => {
  const { user, submitScore, unlockAchievement, globalSoundEnabled } = useGamePlatform();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  
  const [gameState, setGameState] = useState<"idle" | "playing" | "gameover">("idle");
  const [score, setScore] = useState<number>(0);
  const [stonesLeft, setStonesLeft] = useState<number>(15);
  const [feedbackMsg, setFeedbackMsg] = useState<string>("");
  const [showHowToPlay, setShowHowToPlay] = useState<boolean>(false);
  const [copied, setCopied] = useState<boolean>(false);

  const handleShareScore = () => {
    const text = `🚀 Mój wynik w minigrze Kamienny Balon: ${score} pkt! Zagraj i zarabiaj monety $KSM onchain na portalu Kosmo Games: ${window.location.origin}`;
    navigator.clipboard.writeText(text).then(() => {
      setFeedbackMsg("Skopiowano podsumowanie do schowka!");
      setCopied(true);
      setTimeout(() => {
        setFeedbackMsg("");
        setCopied(false);
      }, 3500);
    });
  };

  // Physics elements
  const balloonsRef = useRef<Balloon[]>([]);
  const stonesRef = useRef<Stone[]>([]);
  const particlesRef = useRef<Particle[]>([]);
  const balloonIdCounter = useRef<number>(0);

  // Aiming state
  const [aimAngle, setAimAngle] = useState<number>(-Math.PI / 2); // default up
  const [aimPower, setAimPower] = useState<number>(12);

  // Programmatic synth sound generator
  const playSynthSound = (frequency: number, type: OscillatorType, duration: number) => {
    if (!globalSoundEnabled) return;
    try {
      const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioContext) return;
      const ctx = new AudioContext();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      
      osc.type = type;
      osc.frequency.setValueAtTime(frequency, ctx.currentTime);
      
      gain.gain.setValueAtTime(0.15, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + duration);
      
      osc.connect(gain);
      gain.connect(ctx.destination);
      
      osc.start();
      osc.stop(ctx.currentTime + duration);
    } catch (e) {
      // quiet fallback
    }
  };

  const throwStone = () => {
    if (gameState !== "playing" || stonesLeft <= 0) return;

    // Launch coordinates
    const startX = 250; 
    const startY = 430;

    const vx = Math.cos(aimAngle) * aimPower;
    const vy = Math.sin(aimAngle) * aimPower;

    stonesRef.current.push({
      x: startX,
      y: startY,
      vx,
      vy,
      radius: 8,
      active: true
    });

    setStonesLeft(prev => prev - 1);
    playSynthSound(220, "triangle", 0.15); // launcher thump
  };

  const throwStoneAt = (clientX: number, clientY: number) => {
    if (gameState !== "playing" || stonesLeft <= 0) return;
    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const clickX = ((clientX - rect.left) / rect.width) * 500;
    const clickY = ((clientY - rect.top) / rect.height) * 450;

    const startX = 250;
    const startY = 430;
    const dx = clickX - startX;
    const dy = clickY - startY;

    // Set aiming angle dynamically towards clicked/tapped coordinates!
    let angle = Math.atan2(dy, dx);
    // Bind to realistic launch hemisphere (upwards)
    if (angle > -0.1) angle = -0.1;
    if (angle < -Math.PI + 0.1) angle = -Math.PI + 0.1;
    setAimAngle(angle);

    const vx = Math.cos(angle) * aimPower;
    const vy = Math.sin(angle) * aimPower;

    stonesRef.current.push({
      x: startX,
      y: startY,
      vx,
      vy,
      radius: 8,
      active: true
    });

    setStonesLeft(prev => prev - 1);
    playSynthSound(220, "triangle", 0.15); // launcher thump
  };

  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    throwStoneAt(e.clientX, e.clientY);
  };

  const handleCanvasTouch = (e: React.TouchEvent<HTMLCanvasElement>) => {
    e.preventDefault();
    if (e.touches.length > 0) {
      throwStoneAt(e.touches[0].clientX, e.touches[0].clientY);
    }
  };

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (gameState !== "playing") return;
      if (e.key === "ArrowLeft") {
        setAimAngle(prev => Math.max(prev - 0.08, -Math.PI + 0.2));
      } else if (e.key === "ArrowRight") {
        setAimAngle(prev => Math.min(prev + 0.08, -0.2));
      } else if (e.key === "ArrowUp") {
        setAimPower(prev => Math.min(prev + 0.5, 20));
      } else if (e.key === "ArrowDown") {
        setAimPower(prev => Math.max(prev - 0.5, 6));
      } else if (e.key === " " || e.key === "Enter") {
        throwStone();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [gameState, aimAngle, aimPower, stonesLeft]);

  // Game Loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animId: number;

    const spawnBalloon = () => {
      if (Math.random() < 0.035 && balloonsRef.current.length < 8) {
        const typeRand = Math.random();
        let type: "standard" | "gold" | "slow" = "standard";
        let color = "rgba(43, 108, 176, 0.85)"; // slate base
        let points = 10;
        let isGold = false;
        let speed = 1.2 + Math.random() * 1.5;

        if (typeRand > 0.9) {
          type = "gold";
          color = "rgba(224, 182, 33, 0.95)"; // gold web3
          points = 50;
          isGold = true;
          speed = 2.0 + Math.random() * 1.2;
        } else if (typeRand > 0.75) {
          type = "slow";
          color = "rgba(66, 153, 225, 0.9)"; // speed blue slowing
          points = 20;
          speed = 0.6 + Math.random() * 0.5;
        } else {
          // standard variations
          const randColor = Math.random();
          if (randColor < 0.3) color = "rgba(225, 112, 85, 0.9)"; // warm red
          else if (randColor < 0.6) color = "rgba(0, 184, 148, 0.9)"; // neon green
        }

        balloonsRef.current.push({
          id: balloonIdCounter.current++,
          x: 50 + Math.random() * 400,
          y: 480,
          radius: 16 + Math.random() * 10,
          color,
          speedY: speed,
          points,
          isGold,
          type,
          oscillateSpeed: 0.01 + Math.random() * 0.03,
          oscillateRange: 2 + Math.random() * 4,
          angle: Math.random() * Math.PI
        });
      }
    };

    const runLoop = () => {
      // Clear with elegant gradient
      const bgGrad = ctx.createLinearGradient(0, 0, 0, 450);
      bgGrad.addColorStop(0, "#0d1321");
      bgGrad.addColorStop(1, "#1d2a44");
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, 500, 450);

      // Draw starry ambient sparkles back
      ctx.fillStyle = "rgba(255, 255, 255, 0.15)";
      for (let i = 0; i < 15; i++) {
        const starX = (i * 47) % 500;
        const starY = (i * 73) % 400;
        ctx.fillRect(starX, starY, 1.5, 1.5);
      }

      if (gameState === "playing") {
        spawnBalloon();

        // 1. Update and Render Balloons
        balloonsRef.current.forEach((b, index) => {
          b.y -= b.speedY;
          b.angle += b.oscillateSpeed;
          b.x += Math.sin(b.angle) * 0.4; // subtle sway

          // Out of screen bounds
          if (b.y < -30) {
            balloonsRef.current.splice(index, 1);
            return;
          }

          // Draw strings
          ctx.beginPath();
          ctx.moveTo(b.x, b.y + b.radius);
          ctx.bezierCurveTo(
            b.x - 5, b.y + b.radius + 10,
            b.x + 5, b.y + b.radius + 20,
            b.x, b.y + b.radius + 35
          );
          ctx.strokeStyle = "rgba(255, 255, 255, 0.35)";
          ctx.lineWidth = 1;
          ctx.stroke();

          // Draw Balloon Body
          ctx.beginPath();
          ctx.ellipse(b.x, b.y, b.radius * 0.85, b.radius, 0, 0, Math.PI * 2);
          ctx.fillStyle = b.color;
          ctx.fill();

          // Highlight highlight
          ctx.beginPath();
          ctx.ellipse(b.x - b.radius * 0.25, b.y - b.radius * 0.3, b.radius * 0.2, b.radius * 0.3, -Math.PI / 4, 0, Math.PI * 2);
          ctx.fillStyle = "rgba(255, 255, 255, 0.25)";
          ctx.fill();

          // Little triangle base knot
          ctx.beginPath();
          ctx.moveTo(b.x, b.y + b.radius);
          ctx.lineTo(b.x - 4, b.y + b.radius + 5);
          ctx.lineTo(b.x + 4, b.y + b.radius + 5);
          ctx.closePath();
          ctx.fillStyle = b.color;
          ctx.fill();
        });

        // 2. Update and Render Stones
        stonesRef.current.forEach((s, sIndex) => {
          // Gravity action
          s.vy += 0.18; 
          s.x += s.vx;
          s.y += s.vy;

          // Screen boundaries boundary check
          if (s.x < 0 || s.x > 500 || s.y > 450) {
            s.active = false;
            stonesRef.current.splice(sIndex, 1);
            return;
          }

          // Render stone and orbit trace
          ctx.beginPath();
          ctx.arc(s.x, s.y, s.radius, 0, Math.PI * 2);
          ctx.fillStyle = "#cbd5e1";
          ctx.shadowBlur = 4;
          ctx.shadowColor = "#38bdf8";
          ctx.fill();
          ctx.shadowBlur = 0; // reset shadow

          // Collision check against balloons
          balloonsRef.current.forEach((b, bIndex) => {
            const dist = Math.hypot(s.x - b.x, s.y - b.y);
            if (dist < (s.radius + b.radius)) {
              // Hit! Pop balloon
              handlePop(b);
              balloonsRef.current.splice(bIndex, 1);
              
              // Deactivate stone optionally or reduce speed and deflect
              s.vy -= 1.5;
              s.vx *= 0.6;
            }
          });
        });

        // 3. Update and Render Particles
        particlesRef.current.forEach((p, pIndex) => {
          p.x += p.vx;
          p.y += p.vy;
          p.alpha -= 0.025;
          if (p.alpha <= 0) {
            particlesRef.current.splice(pIndex, 1);
            return;
          }

          ctx.beginPath();
          ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
          ctx.fillStyle = p.color;
          ctx.globalAlpha = p.alpha;
          ctx.fill();
          ctx.globalAlpha = 1.0; // restore
        });

        // 4. Draw Launcher Slingshot
        const startX = 250;
        const startY = 430;

        ctx.strokeStyle = "rgba(100, 116, 139, 0.8)";
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(startX - 15, startY);
        ctx.lineTo(startX, startY + 15);
        ctx.lineTo(startX + 15, startY);
        ctx.stroke();

        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(startX, startY + 15);
        ctx.lineTo(startX, startY + 30);
        ctx.stroke();

        // Rysuj paraboliczną trajektorię lotu z grawitacją!
        ctx.strokeStyle = "rgba(56, 189, 248, 0.75)";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.setLineDash([3, 4]);
        
        // Symulacja trajektorii rzeczywistego kamienia
        let simX = startX;
        let simY = startY;
        let simVx = Math.cos(aimAngle) * aimPower;
        let simVy = Math.sin(aimAngle) * aimPower;
        
        ctx.moveTo(simX, simY);
        // Symulujemy aż 35 punktów trajektorii dla pełnej widoczności
        for (let i = 0; i < 35; i++) {
          simVy += 0.18; // Grawitacja w symulacji (tożsama z silnikiem gry)
          simX += simVx;
          simY += simVy;
          if (simY > 450 || simX < 0 || simX > 500) break;
          ctx.lineTo(simX, simY);
        }
        ctx.stroke();
        ctx.setLineDash([]); // reset

        // Endpoint celownika
        ctx.beginPath();
        ctx.arc(simX, Math.min(simY, 442), 6, 0, Math.PI * 2);
        ctx.fillStyle = "#38bdf8";
        ctx.fill();
      }

      // Keep running if state is playing
      if (gameState === "playing") {
        animId = requestAnimationFrame(runLoop);
      }
    };

    const handlePop = (b: Balloon) => {
      // Award score points
      setScore(prev => {
        const next = prev + b.points;
        return next;
      });

      // Spawn particles
      for (let i = 0; i < 15; i++) {
        particlesRef.current.push({
          x: b.x,
          y: b.y,
          vx: (Math.random() - 0.5) * 7,
          vy: (Math.random() - 0.5) * 7,
          color: b.color,
          alpha: 1.0,
          radius: 1.5 + Math.random() * 3.5
        });
      }

      // Special bonus stone mechanic and audio cues
      if (b.type === "gold") {
        playSynthSound(587.33, "sine", 0.25); // high D note
        playSynthSound(880, "sine", 0.25); // high A
        setFeedbackMsg("+50 $KSM GOLD! +1 kamień!");
        setStonesLeft(prev => prev + 1); // bonus shot!
        unlockAchievement("stone-balloon", "sb_gold_hunter");
      } else if (b.type === "slow") {
        const getsBonus = Math.random() < 0.5; // 50% chance
        if (getsBonus) {
          setStonesLeft(prev => prev + 1);
          playSynthSound(523.25, "sine", 0.2); // C5 note
          setFeedbackMsg("Slow Perfect! +1 kamień!");
        } else {
          playSynthSound(329.63, "sine", 0.15); // E4 note
          setFeedbackMsg(`Slow Pop! +${b.points}`);
        }
      } else {
        playSynthSound(440, "sine", 0.15); // standard note
        setFeedbackMsg(`Pop! +${b.points}`);
      }

      setTimeout(() => setFeedbackMsg(""), 1200);
    };

    if (gameState === "playing") {
      runLoop();
    } else {
      // Draw static screen or idle
      ctx.fillStyle = "#0f172a";
      ctx.fillRect(0, 0, 500, 450);

      // Logo
      ctx.font = "bold 26px sans-serif";
      ctx.fillStyle = "#f8fafc";
      ctx.textAlign = "center";
      ctx.fillText("Kamienny Balon", 250, 150);

      ctx.font = "14px sans-serif";
      ctx.fillStyle = "#94a3b8";
      ctx.fillText("Użyj strzałek [Lewo/Prawo], aby celować i [Spacji], aby strzelić.", 250, 190);
      ctx.fillText("Użyj [Góra/Dół], aby kontrolować moc procy.", 250, 215);

      if (gameState === "gameover") {
        ctx.fillStyle = "#ef4444";
        ctx.font = "bold 22px sans-serif";
        ctx.fillText("Gra Zakończona!", 250, 270);
        
        ctx.fillStyle = "#38bdf8";
        ctx.font = "bold 18px sans-serif";
        ctx.fillText(`Twój Wynik: ${score} pkt`, 250, 305);
      }
    }

    return () => {
      if (animId) cancelAnimationFrame(animId);
    };
  }, [gameState, aimAngle, aimPower]);

  // Game over check when stones run out and nothing is moving
  useEffect(() => {
    if (gameState === "playing" && stonesLeft === 0) {
      const checkInterval = setInterval(() => {
        if (stonesRef.current.length === 0) {
          clearInterval(checkInterval);
          endGame();
        }
      }, 500);
      return () => clearInterval(checkInterval);
    }
  }, [gameState, stonesLeft]);

  const startGame = () => {
    balloonsRef.current = [];
    stonesRef.current = [];
    particlesRef.current = [];
    setScore(0);
    
    // Support energy_shield and time_warper item modifiers
    const activeShield = user.inventoryItems?.find((it: any) => it.id === "energy_shield");
    const isShieldActive = activeShield && activeShield.expiresAt && Date.now() < activeShield.expiresAt;
    
    const activeTimeWarper = user.inventoryItems?.find((it: any) => it.id === "time_warper");
    const isTimeWarperActive = activeTimeWarper && activeTimeWarper.expiresAt && Date.now() < activeTimeWarper.expiresAt;
    
    let initialStones = 15;
    if (isShieldActive) initialStones += 3;
    if (isTimeWarperActive) initialStones += 5;

    setStonesLeft(initialStones);
    setGameState("playing");
    playSynthSound(330, "triangle", 0.2); // Start sound
    unlockAchievement("stone-balloon", "sb_first_pop");
  };

  const endGame = () => {
    setGameState("gameover");
    submitScore("stone-balloon", score);

    if (score >= 300) {
      unlockAchievement("stone-balloon", "sb_sniper");
    }
  };

  return (
    <div id="stone-balloon-game-container" className="flex flex-col lg:flex-row gap-6 p-4 bg-slate-900 border border-slate-800 rounded-2xl max-w-4xl mx-auto text-slate-100 shadow-xl overflow-hidden">
      <div className="flex-1 flex flex-col items-center">
        <div className="w-full flex justify-between items-center mb-4 px-2">
          <div className="flex items-center gap-3">
            <span className="px-3 py-1 bg-sky-500/10 border border-sky-400/20 text-sky-400 font-semibold text-xs rounded-full">
              Kamienny Balon
            </span>
            {feedbackMsg && (
              <span className="text-yellow-400 font-bold text-sm animate-pulse">
                {feedbackMsg}
              </span>
            )}
          </div>
          <div className="flex gap-4 text-xs font-mono">
            <div>
              Zapas: <span className="text-sky-400 font-bold">{stonesLeft} szt</span>
            </div>
            <div>
              Wynik: <span className="text-emerald-400 font-bold">{score} pkt</span>
            </div>
          </div>
        </div>

        <div className="relative border border-slate-700 rounded-xl overflow-hidden bg-slate-950">
          <canvas
            ref={canvasRef}
            id="stone-balloon-canvas"
            width={500}
            height={450}
            className="block max-w-full cursor-crosshair touch-none"
            onClick={handleCanvasClick}
            onTouchStart={handleCanvasTouch}
          />

          {gameState !== "playing" && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-950/85 backdrop-blur-sm p-6 text-center">
              <h3 className="text-2xl font-bold tracking-tight mb-2">
                {gameState === "idle" ? "Rozbijaj Balony i Zarabiaj KSM!" : "Koniec Kamieni!"}
              </h3>
              <p className="text-sm text-slate-400 max-w-xs mb-6">
                Rzucaj ciężkimi pociskami prosto w chmury i zbieraj monety $KSM onchain.
              </p>
              
              {gameState === "idle" ? (
                <div className="flex gap-3">
                  <button
                    id="btn-start-balloon"
                    onClick={startGame}
                    className="px-5 py-2.5 bg-gradient-to-r from-sky-500 to-blue-600 hover:from-sky-400 hover:to-blue-500 active:scale-95 transition-all text-white text-xs font-semibold rounded-xl flex items-center gap-2 shadow-lg shadow-sky-500/25 cursor-pointer"
                  >
                    <Play size={14} /> Graj Teraz
                  </button>
                  <button
                    id="btn-how-to-balloon"
                    onClick={() => setShowHowToPlay(true)}
                    className="px-5 py-2.5 bg-slate-800 hover:bg-slate-705 active:scale-95 transition-all text-slate-300 text-xs font-semibold rounded-xl flex items-center gap-1.5 border border-slate-700/60 cursor-pointer"
                  >
                    Jak grać?
                  </button>
                </div>
              ) : (
                <div className="flex flex-col sm:flex-row gap-3">
                  <button
                    id="btn-restart-balloon"
                    onClick={startGame}
                    className="px-5 py-2.5 bg-gradient-to-r from-sky-500 to-blue-600 hover:from-sky-400 hover:to-blue-500 active:scale-95 transition-all text-white text-xs font-semibold rounded-xl flex items-center gap-2 shadow-lg cursor-pointer"
                  >
                    <RotateCcw size={14} /> Zagraj Ponownie
                  </button>
                  <button
                    id="btn-share-balloon"
                    onClick={handleShareScore}
                    className="px-5 py-2.5 bg-slate-800 hover:bg-slate-700 active:scale-95 border border-slate-700 text-slate-300 transition-all text-xs font-semibold rounded-xl flex items-center gap-1.5 cursor-pointer"
                  >
                    {copied ? "Skopiowano!" : "Udostępnij wynik"}
                  </button>
                </div>
              )}
            </div>
          )}

          {/* HOW TO PLAY DIALOG OVERLAY */}
          {showHowToPlay && (
            <div className="absolute inset-0 z-30 flex items-center justify-center bg-slate-950/95 backdrop-blur p-4">
              <div className="max-w-md w-full bg-slate-900 border border-slate-800 rounded-3xl p-6 text-left shadow-2xl relative">
                <h4 className="text-base font-extrabold text-white flex items-center gap-2 mb-3">
                  🎯 Przewodnik: Jak grać w Kamienny Balon?
                </h4>
                <div className="space-y-3.5 text-xs text-slate-300">
                  <div className="flex gap-3">
                    <span className="w-5 h-5 bg-sky-500/10 text-sky-400 rounded-full flex items-center justify-center font-bold text-[10px] shrink-0">1</span>
                    <p><strong>Cel gry:</strong> Strzelaj ciężkimi głazami w przesuwające się w górę balony, aby je rozbić zanim skończą Ci się pociski (masz 15 sztuk).</p>
                  </div>
                  <div className="flex gap-3">
                    <span className="w-5 h-5 bg-sky-500/10 text-sky-400 rounded-full flex items-center justify-center font-bold text-[10px] shrink-0">2</span>
                    <p><strong>Dwa sposoby sterowania:</strong> Możesz klikać bezpośrednio w balony myszką (lub dotykać palcem), albo używać strzałek ◀ / ▶ do celowania i spacji/enter do strzału.</p>
                  </div>
                  <div className="flex gap-3">
                    <span className="w-5 h-5 bg-sky-500/10 text-sky-400 rounded-full flex items-center justify-center font-bold text-[10px] shrink-0">3</span>
                    <p><strong>Balony specjalne:</strong> Złote balony dają astronomiczne 50 punktów! Zwykłe niebieskie dają 10 punktów.</p>
                  </div>
                </div>
                <button
                  onClick={() => setShowHowToPlay(false)}
                  className="mt-6 w-full py-2.5 bg-indigo-600 hover:bg-indigo-500 transition-all font-semibold rounded-xl text-xs text-white cursor-pointer shadow-lg shadow-indigo-600/15"
                >
                  Wejdź do gry!
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Dynamic Mobile and Touch Controller Slider Panel */}
        {gameState === "playing" && (
          <div className="w-full max-w-[500px] bg-slate-950/80 border border-slate-800 p-4 mt-3 rounded-2xl flex flex-col gap-3">
            <div className="flex justify-between items-center text-[10px] font-mono select-none">
              <span className="text-slate-400">KONTROLER MECHANICZNY PROCY L2</span>
              <span className="text-emerald-400 font-bold px-1.5 py-0.5 bg-emerald-500/10 border border-emerald-500/25 rounded-md">DOTYK AKTYWNY</span>
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="flex flex-col gap-1.5">
                <div className="flex justify-between text-[9px] font-mono text-slate-400">
                  <span>KĄT RZUTU:</span>
                  <span className="text-sky-400 font-bold">{Math.round((aimAngle * 180) / Math.PI)}°</span>
                </div>
                <input
                  type="range"
                  min={-Math.PI + 0.2}
                  max={-0.2}
                  step={0.03}
                  value={aimAngle}
                  onChange={(e) => setAimAngle(parseFloat(e.target.value))}
                  className="w-full h-1 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-sky-500"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <div className="flex justify-between text-[9px] font-mono text-slate-400">
                  <span>MOC PROCY:</span>
                  <span className="text-yellow-400 font-bold">{aimPower} MW</span>
                </div>
                <input
                  type="range"
                  min={6}
                  max={20}
                  step={0.5}
                  value={aimPower}
                  onChange={(e) => setAimPower(parseFloat(e.target.value))}
                  className="w-full h-1 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-yellow-500"
                />
              </div>
            </div>

            <button
              onClick={throwStone}
              className="w-full py-2 bg-gradient-to-r from-sky-500 to-blue-600 hover:from-sky-400 hover:to-blue-500 active:scale-95 text-slate-950 font-extrabold text-[11px] font-mono uppercase tracking-widest rounded-xl flex items-center justify-center gap-1.5 shadow-md shadow-sky-500/10 cursor-pointer"
            >
              <svg className="w-3 h-3 fill-current rotate-45" viewBox="0 0 24 24">
                <path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z" />
              </svg>
              STRZELAJ (THROW)
            </button>
          </div>
        )}
      </div>

      <div className="w-full lg:w-64 flex flex-col justify-between border-t lg:border-t-0 lg:border-l border-slate-800 p-4 lg:pl-6 bg-slate-900">
        <div>
          <h4 className="font-bold text-sm text-slate-300 mb-4 flex items-center gap-2">
            <Shield className="text-sky-400" size={16} /> Poradnik gracza:
          </h4>
          <ul className="space-y-3 text-xs text-slate-400">
            <li className="flex gap-2">
              <span className="text-sky-400">•</span>
              Złote balony dają 50 punktów – poluj na nie zawsze, niezależnie od odległości!
            </li>
            <li className="flex gap-2">
              <span className="text-emerald-400">•</span>
              Do strzelania możesz używać przycisku myszy (klikać bezpośrednio w ekran) lub spacji.
            </li>
            <li className="flex gap-2">
              <span className="text-blue-400">•</span>
              Szybkość nabierania wysokości przez balony rośnie wraz z poziomem trudności.
            </li>
          </ul>
        </div>

        <div className="mt-8 border-t border-slate-800 pt-4">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Sterowanie klawiaturą:</span>
            <span className="font-mono text-[10px] bg-slate-800 px-1.5 py-0.5 rounded text-sky-400">Aktywne</span>
          </div>
          <div className="grid grid-cols-2 gap-2 mt-2 text-[10px] font-mono">
            <div className="bg-slate-950 p-2 rounded">
              <div className="text-slate-500 mb-0.5">Celowanie:</div>
              <div className="text-slate-300 font-semibold">◀ / ▶ (Strzałki)</div>
            </div>
            <div className="bg-slate-950 p-2 rounded">
              <div className="text-slate-500 mb-0.5">Moc rzutu:</div>
              <div className="text-slate-300 font-semibold">▲ / ▼ (Strzałki)</div>
            </div>
            <div className="bg-slate-950 p-2 rounded col-span-2">
              <div className="text-slate-500 mb-0.5">Wyrzut głazu:</div>
              <div className="text-slate-300 font-semibold">SPACJA / ENTER</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
