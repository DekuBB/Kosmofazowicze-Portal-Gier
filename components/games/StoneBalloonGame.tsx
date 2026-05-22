'use client';

import React, { useRef, useState, useEffect, useCallback } from "react";
import { useGamePlatform } from "../../context/GamePlatformContext";
import { Play, RotateCcw, Volume2, VolumeX, ArrowUp, ArrowLeft, ArrowRight } from "lucide-react";

export const StoneBalloonGame: React.FC = () => {
  const { user, saveHighscore, unlockAchievement, addCoins, globalSoundEnabled, toggleGlobalSound, incrementMissionProgress } = useGamePlatform();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  // Sync external context functions with refs to bypass hook dependency warnings
  const platformRef = useRef({ saveHighscore, unlockAchievement, addCoins });
  useEffect(() => {
    platformRef.current = { saveHighscore, unlockAchievement, addCoins };
  }, [saveHighscore, unlockAchievement, addCoins]);

  // States
  const [isPlaying, setIsPlaying] = useState(false);
  const [gameOver, setGameOver] = useState(false);
  const [score, setScore] = useState(0);
  const [coinsCollected, setCoinsCollected] = useState(0);
  const [statusText, setStatusText] = useState("");

  const [keys, setKeys] = useState<{ Left: boolean; Right: boolean; Up: boolean }>({
    Left: false,
    Right: false,
    Up: false,
  });

  // Mouse / Touch Steering tracking
  const pointerPos = useRef<{ x: number | null }>({ x: null });
  const isPointerDown = useRef<boolean>(false);

  const handlePointerMove = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    let clientX;
    if ("touches" in e) {
      if (e.touches.length === 0) return;
      clientX = e.touches[0].clientX;
    } else {
      clientX = e.clientX;
    }
    const canvasX = ((clientX - rect.left) / rect.width) * canvas.width;
    pointerPos.current.x = canvasX;
  };

  const handlePointerLeave = () => {
    pointerPos.current.x = null;
    isPointerDown.current = false;
  };

  const handlePointerDown = (e: React.MouseEvent | React.TouchEvent) => {
    const canvas = canvasRef.current;
    if (canvas) {
      const rect = canvas.getBoundingClientRect();
      if ("touches" in e) {
        if (e.touches.length > 0) {
          const clientX = e.touches[0].clientX;
          pointerPos.current.x = ((clientX - rect.left) / rect.width) * canvas.width;
        }
      } else {
        pointerPos.current.x = ((e.clientX - rect.left) / rect.width) * canvas.width;
      }
    }
    isPointerDown.current = true;
  };

  const handlePointerUp = () => {
    isPointerDown.current = false;
  };

  // Game configuration ref to bypass closure issues
  const gameRef = useRef({
    balloonX: 200,
    balloonY: 300,
    balloonRadius: 22,
    velocityY: 0,
    velocityX: 0,
    gravity: 0.12,
    thrust: -0.25,
    obstacles: [] as Array<{ x: number; y: number; r: number; speed: number; type: "rock" | "comet" }>,
    coins: [] as Array<{ x: number; y: number; r: number; speed: number; pulse: number }>,
    particles: [] as Array<{ x: number; y: number; vx: number; vy: number; color: string; life: number; r: number }>,
    health: 3,
    ticks: 0,
    speedMultiplier: 1.0,
    tempCoins: 0,
    tempScore: 0,
  });

  // Handle keyboard events
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!isPlaying || gameOver) return;
      if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") setKeys(v => ({ ...v, Left: true }));
      if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") setKeys(v => ({ ...v, Right: true }));
      if (e.key === "ArrowUp" || e.key === " " || e.key === "w" || e.key === "W") setKeys(v => ({ ...v, Up: true }));
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") setKeys(v => ({ ...v, Left: false }));
      if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") setKeys(v => ({ ...v, Right: false }));
      if (e.key === "ArrowUp" || e.key === " " || e.key === "w" || e.key === "W") setKeys(v => ({ ...v, Up: false }));
    };

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("keyup", handleKeyUp);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("keyup", handleKeyUp);
    };
  }, [isPlaying, gameOver]);

  // Sound effects generator using Web Audio API
  const playSfx = useCallback((type: "thrust" | "coin" | "hit" | "gameover" | "start") => {
    if (!globalSoundEnabled) return;
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.connect(gain);
      gain.connect(ctx.destination);

      if (type === "thrust") {
        osc.type = "sawtooth";
        osc.frequency.setValueAtTime(60, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(140, ctx.currentTime + 0.15);
        gain.gain.setValueAtTime(0.12, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.15);
        osc.start();
        osc.stop(ctx.currentTime + 0.15);
      } else if (type === "coin") {
        osc.type = "sine";
        osc.frequency.setValueAtTime(587.33, ctx.currentTime); // D5
        osc.frequency.setValueAtTime(880, ctx.currentTime + 0.08); // A5
        gain.gain.setValueAtTime(0.15, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.3);
        osc.start();
        osc.stop(ctx.currentTime + 0.3);
      } else if (type === "hit") {
        osc.type = "triangle";
        osc.frequency.setValueAtTime(100, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(40, ctx.currentTime + 0.25);
        gain.gain.setValueAtTime(0.3, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.3);
        osc.start();
        osc.stop(ctx.currentTime + 0.3);
      } else if (type === "gameover") {
        osc.type = "sawtooth";
        osc.frequency.setValueAtTime(300, ctx.currentTime);
        osc.frequency.linearRampToValueAtTime(120, ctx.currentTime + 0.5);
        gain.gain.setValueAtTime(0.25, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.6);
        osc.start();
        osc.stop(ctx.currentTime + 0.6);
      } else if (type === "start") {
        osc.type = "sine";
        osc.frequency.setValueAtTime(261.63, ctx.currentTime); // C4
        osc.frequency.exponentialRampToValueAtTime(523.25, ctx.currentTime + 0.3); // C5
        gain.gain.setValueAtTime(0.2, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.4);
        osc.start();
        osc.stop(ctx.currentTime + 0.4);
      }
    } catch (e) {
      console.warn("Sfx error deferred:", e);
    }
  }, [globalSoundEnabled]);

  // Start the actual game loop
  const startGame = () => {
    setIsPlaying(true);
    setGameOver(false);
    setScore(0);
    setCoinsCollected(0);
    setStatusText("");

    playSfx("start");
    platformRef.current.unlockAchievement("stone-balloon", "sb-first-flight");
    incrementMissionProgress("play_balloon");

    // Initialize state
    gameRef.current = {
      balloonX: 200,
      balloonY: 250,
      balloonRadius: 20,
      velocityY: 0,
      velocityX: 0,
      gravity: 0.12,
      thrust: -0.28,
      obstacles: [],
      coins: [],
      particles: [],
      health: 3,
      ticks: 0,
      speedMultiplier: 1.0,
      tempCoins: 0,
      tempScore: 0,
    };
  };

  useEffect(() => {
    if (!isPlaying || gameOver) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animId: number;

    const loop = () => {
      const state = gameRef.current;
      state.ticks++;

      // Adjust difficulty and speed multiplier slowly
      state.speedMultiplier = 1.0 + state.ticks / 3200;

      // Fit canvas size securely
      if (canvas.width !== 460 || canvas.height !== 520) {
        canvas.width = 460;
        canvas.height = 520;
      }

      // Physics inputs
      if (keys.Left) {
        state.velocityX -= 0.22;
      } else if (keys.Right) {
        state.velocityX += 0.22;
      } else if (pointerPos.current.x !== null) {
        // Steer towards pointer position smoothly!
        const dx = pointerPos.current.x - state.balloonX;
        if (Math.abs(dx) > 8) {
          state.velocityX += Math.sign(dx) * 0.22;
        }
      }
      
      // Balloon Thruster (ArrowUp or Space or mouse click hold)
      if (keys.Up || isPointerDown.current) {
        state.velocityY += state.thrust;
        // Emit flame particles from balloon nozzle
        if (state.ticks % 2 === 0) {
          playSfx("thrust");
          state.particles.push({
            x: state.balloonX,
            y: state.balloonY + state.balloonRadius + 12,
            vx: (Math.random() - 0.5) * 1.5,
            vy: Math.random() * 2 + 1,
            color: Math.random() > 0.4 ? "#06b6d4" : "#f43f5e", // Cyan or Rose flames
            life: 20 + Math.random() * 10,
            r: Math.random() * 4 + 2,
          });
        }
      }

      // Balloon Physics updates
      state.velocityY += state.gravity;
      state.balloonY += state.velocityY;

      state.velocityX *= 0.95; // Drag friction
      state.balloonX += state.velocityX;

      // Collisions with Canvas Bounds
      if (state.balloonX - state.balloonRadius < 0) {
        state.balloonX = state.balloonRadius;
        state.velocityX = -state.velocityX * 0.4;
      }
      if (state.balloonX + state.balloonRadius > canvas.width) {
        state.balloonX = canvas.width - state.balloonRadius;
        state.velocityX = -state.velocityX * 0.4;
      }

      // Fall off top or bottom bounds
      if (state.balloonY - state.balloonRadius < 0) {
        state.balloonY = state.balloonRadius;
        state.velocityY = 0.5;
      }
      if (state.balloonY + state.balloonRadius > canvas.height) {
        // Impact on ground / falling off screen represents a hit
        state.balloonY = canvas.height - state.balloonRadius - 40;
        state.velocityY = -3.5;
        state.health--;
        playSfx("hit");
        triggerImpactExplosion(state.balloonX, state.balloonY + 20, "#e11d48");
        if (state.health <= 0) {
          endTheGame();
          return;
        }
      }

      // Spawners for Coins & Comets
      if (state.ticks % Math.max(25, Math.floor(60 / state.speedMultiplier)) === 0) {
        // Spawn meteorite
        const size = Math.random() * 20 + 12;
        state.obstacles.push({
          x: Math.random() * (canvas.width - 40) + 20,
          y: -40,
          r: size,
          speed: (Math.random() * 2 + 1.5) * state.speedMultiplier,
          type: Math.random() > 0.82 ? "comet" : "rock"
        });
      }

      if (state.ticks % 110 === 0) {
        // Spawn KosmoMonety ($KSM)
        state.coins.push({
          x: Math.random() * (canvas.width - 40) + 20,
          y: -20,
          r: 10,
          speed: Math.random() * 1.5 + 1.2,
          pulse: 0
        });
      }

      // Process obstacles
      for (let i = state.obstacles.length - 1; i >= 0; i--) {
        const obs = state.obstacles[i];
        obs.y += obs.speed;

        // Collision detection
        const dx = obs.x - state.balloonX;
        const dy = obs.y - state.balloonY;
        const dist = Math.sqrt(dx * dx + dy * dy);

        if (dist < obs.r + state.balloonRadius - 2) {
          // HIT!
          state.health--;
          playSfx("hit");
          triggerImpactExplosion(obs.x, obs.y, "#ef4444");
          state.obstacles.splice(i, 1);

          if (state.health <= 0) {
            endTheGame();
            return;
          }
          continue;
        }

        // Clean off-screen
        if (obs.y > canvas.height + 40) {
          state.obstacles.splice(i, 1);
          state.tempScore += 10;
          setScore(state.tempScore);
        }
      }

      // Process coins
      for (let i = state.coins.length - 1; i >= 0; i--) {
        const coin = state.coins[i];
        coin.y += coin.speed;
        coin.pulse += 0.15;

        // Collision with balloon
        const dx = coin.x - state.balloonX;
        const dy = coin.y - state.balloonY;
        const dist = Math.sqrt(dx * dx + dy * dy);

        if (dist < coin.r + state.balloonRadius + 4) {
          // Collect!
          state.tempCoins++;
          state.tempScore += 50;
          setCoinsCollected(state.tempCoins);
          setScore(state.tempScore);

          playSfx("coin");
          triggerImpactExplosion(coin.x, coin.y, "#fbbf24");
          state.coins.splice(i, 1);

          // Achievement Check
          if (state.tempCoins >= 15) {
            platformRef.current.unlockAchievement("stone-balloon", "sb-coin-miner");
          }
          continue;
        }

        if (coin.y > canvas.height + 40) {
          state.coins.splice(i, 1);
        }
      }

      // Process active particles
      for (let i = state.particles.length - 1; i >= 0; i--) {
        const p = state.particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.life--;
        if (p.life <= 0) {
          state.particles.splice(i, 1);
        }
      }

      // -----------------------------------------------------------------
      // RENDER CANVAS SCENE
      // -----------------------------------------------------------------
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // 1. Draw space nebula background
      const gradient = ctx.createLinearGradient(0, 0, 0, canvas.height);
      gradient.addColorStop(0, "#030712"); // deep gray-black
      gradient.addColorStop(0.5, "#0d1527"); // navy cyber
      gradient.addColorStop(1, "#1e1b4b"); // purple space
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Starfield blinking background
      ctx.fillStyle = "rgba(255, 255, 255, 0.6)";
      for (let i = 0; i < 30; i++) {
        const sx = (Math.sin(i * 142.5) + 1) * 230;
        const sy = (Math.cos(i * 94.2) + 1) * 260;
        const brightness = Math.sin((state.ticks / 30) + i) * 0.4 + 0.6;
        ctx.fillStyle = `rgba(255, 255, 255, ${brightness})`;
        ctx.fillRect(sx, sy, 1.5, 1.5);
      }

      // 2. Draw ground platform at bottom
      ctx.fillStyle = "rgba(15, 23, 42, 0.75)";
      ctx.fillRect(0, canvas.height - 30, canvas.width, 30);
      ctx.strokeStyle = "rgba(6, 182, 212, 0.3)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, canvas.height - 30);
      ctx.lineTo(canvas.width, canvas.height - 30);
      ctx.stroke();

      // Launchpad text
      ctx.fillStyle = "rgba(6, 182, 212, 0.4)";
      ctx.font = "bold 9px monospace";
      ctx.fillText("VAL_NODE_LAUNCHPAD_04_BASE", 15, canvas.height - 12);

      // 3. Draw particles
      state.particles.forEach(p => {
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r * (p.life / 30), 0, Math.PI * 2);
        ctx.fill();
      });

      // 4. Draw KosmoMonety
      state.coins.forEach(c => {
        const pulseSize = Math.sin(c.pulse) * 2;
        
        ctx.fillStyle = "#fbbf24"; // golden KSM
        ctx.beginPath();
        ctx.arc(c.x, c.y, c.r + pulseSize * 0.5, 0, Math.PI * 2);
        ctx.fill();

        // Outer glow
        ctx.strokeStyle = "#f59e0b";
        ctx.lineWidth = 1.5;
        ctx.stroke();

        ctx.fillStyle = "#ffffff";
        ctx.font = "bold 8px monospace";
        ctx.textAlign = "center";
        ctx.fillText("B", c.x, c.y + 3);
      });

      // 5. Draw Obstacles (comets and rocks)
      state.obstacles.forEach(o => {
        ctx.save();
        ctx.translate(o.x, o.y);

        if (o.type === "comet") {
          // Draw comet with ice-blue glowing trailing tail
          const tailGrad = ctx.createLinearGradient(0, -o.r, 0, 20);
          tailGrad.addColorStop(0, "#06b6d4");
          tailGrad.addColorStop(1, "rgba(6, 182, 212, 0)");
          ctx.fillStyle = tailGrad;
          ctx.beginPath();
          ctx.moveTo(-o.r * 0.8, 0);
          ctx.lineTo(0, -o.r * 2.5);
          ctx.lineTo(o.r * 0.8, 0);
          ctx.closePath();
          ctx.fill();

          // Core
          ctx.fillStyle = "#e2e8f0";
          ctx.beginPath();
          ctx.arc(0, 0, o.r, 0, Math.PI * 2);
          ctx.fill();

          // Flame rim
          ctx.strokeStyle = "#22d3ee";
          ctx.lineWidth = 2;
          ctx.stroke();
        } else {
          // Draw meteorite rock
          ctx.fillStyle = "#57534e"; // brown-gray
          ctx.beginPath();
          ctx.arc(0, 0, o.r, 0, Math.PI * 1.9); // irregular shape
          ctx.lineTo(0, 0);
          ctx.closePath();
          ctx.fill();

          // Dark spots on meteorite
          ctx.fillStyle = "#292524";
          ctx.beginPath();
          ctx.arc(-o.r * 0.3, -o.r * 0.1, o.r * 0.25, 0, Math.PI * 2);
          ctx.arc(o.r * 0.3, o.r * 0.3, o.r * 0.2, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      });

      // 6. DRAW THE STYLISH STONE BALLOON!
      // Balloon body (The stone texture balloon)
      ctx.save();
      ctx.translate(state.balloonX, state.balloonY);

      // Glowing aura
      ctx.beginPath();
      ctx.arc(0, 0, state.balloonRadius + 4, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(6, 182, 212, 0.08)";
      ctx.fill();

      // Stone Balloon texture circle
      ctx.fillStyle = "#6b7280"; // Slate gray stone balloon
      ctx.beginPath();
      ctx.arc(0, 0, state.balloonRadius, 0, Math.PI * 2);
      ctx.fill();

      // Stone cracks (Aesthetic Lines)
      ctx.strokeStyle = "#374151";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(-state.balloonRadius * 0.6, -state.balloonRadius * 0.2);
      ctx.lineTo(0, -state.balloonRadius * 0.5);
      ctx.lineTo(state.balloonRadius * 0.4, -state.balloonRadius * 0.1);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(-state.balloonRadius * 0.3, state.balloonRadius * 0.3);
      ctx.lineTo(state.balloonRadius * 0.5, state.balloonRadius * 0.4);
      ctx.stroke();

      // Web3/Base "B" sign printed over the stone balloon
      ctx.fillStyle = "#0284c7"; // deep blue Base symbol
      ctx.beginPath();
      ctx.arc(0, -4, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 9px monospace";
      ctx.textAlign = "center";
      ctx.fillText("B", 0, -1);

      // Support ropes
      ctx.strokeStyle = "#9ca3af";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(-8, state.balloonRadius * 0.8);
      ctx.lineTo(-4, state.balloonRadius + 12);
      ctx.moveTo(8, state.balloonRadius * 0.8);
      ctx.lineTo(4, state.balloonRadius + 12);
      ctx.stroke();

      // Burner metal assembly
      ctx.fillStyle = "#4b5563";
      ctx.fillRect(-6, state.balloonRadius + 10, 12, 4);

      // Rerout spark
      if (keys.Up) {
        ctx.fillStyle = "#f43f5e"; // hot fiery core
        ctx.beginPath();
        ctx.moveTo(-3, state.balloonRadius + 14);
        ctx.lineTo(0, state.balloonRadius + 22);
        ctx.lineTo(3, state.balloonRadius + 14);
        ctx.fill();
      }

      // Small explorer basket
      ctx.fillStyle = "#78350f"; // wooden basket
      ctx.fillRect(-7, state.balloonRadius + 14, 14, 9);
      ctx.strokeStyle = "#451a03";
      ctx.lineWidth = 1;
      ctx.strokeRect(-7, state.balloonRadius + 14, 14, 9);

      // Tiny player helmet inside basket
      ctx.fillStyle = "#22d3ee";
      ctx.beginPath();
      ctx.arc(0, state.balloonRadius + 14, 3, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();

      animId = requestAnimationFrame(loop);
    };

    const triggerImpactExplosion = (x: number, y: number, color: string) => {
      const state = gameRef.current;
      for (let i = 0; i < 15; i++) {
        state.particles.push({
          x: x,
          y: y,
          vx: (Math.random() - 0.5) * 6,
          vy: (Math.random() - 0.5) * 6,
          color: color,
          life: 25 + Math.random() * 10,
          r: Math.random() * 5 + 2,
        });
      }
    };

    const endTheGame = () => {
      cancelAnimationFrame(animId);
      setIsPlaying(false);
      setGameOver(true);
      playSfx("gameover");

      const finalScore = gameRef.current.tempScore;
      const finalCoins = gameRef.current.tempCoins;

      // Unlock high survivability achievement
      if (finalScore >= 1000) {
        platformRef.current.unlockAchievement("stone-balloon", "sb-survivor");
      }

      // Sync user data to context
      platformRef.current.saveHighscore("stone-balloon", finalScore);
      platformRef.current.addCoins(finalCoins);

      setStatusText(`Zdobycz onchain: ${finalScore} pkt & zarejestrowano +${finalCoins} $KSM!`);
    };

    animId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(animId);
  }, [isPlaying, gameOver, keys, playSfx]);

  return (
    <div ref={containerRef} className="flex flex-col items-center justify-center p-4 bg-gray-950/80 rounded-3xl border border-white/10 shadow-2xl overflow-hidden w-full max-w-xl mx-auto">
      {/* Top Header details */}
      <div className="flex justify-between items-center w-full mb-3 px-2">
        <div className="flex gap-4">
          <div className="bg-slate-900 border border-cyan-500/20 px-3 py-1 rounded-full">
            <span className="text-gray-400 text-xs">PUNKTY: </span>
            <span className="text-cyan-400 font-mono font-bold">{score}</span>
          </div>
          <div className="bg-slate-900 border border-amber-500/20 px-3 py-1 rounded-full flex items-center gap-1.5">
            <span className="text-amber-400 text-xs">🪙 Monety: </span>
            <span className="text-amber-300 font-mono font-bold">{coinsCollected}</span>
          </div>
        </div>

        <button
          onClick={toggleGlobalSound}
          className="p-1 px-2.5 bg-slate-900/40 hover:bg-slate-800 text-gray-400 hover:text-white rounded-lg transition-colors border border-white/5 flex items-center gap-1 text-xs"
        >
          {globalSoundEnabled ? <Volume2 className="h-4.5 w-4.5 text-cyan-400" /> : <VolumeX className="h-4.5 w-4.5 text-rose-400" />}
          <span>Audio</span>
        </button>
      </div>

      {/* Main Canvas Container */}
      <div className="relative border border-cyan-500/20 rounded-2xl overflow-hidden shadow-inner bg-slate-950/90 aspect-[460/520] w-full">
        <canvas
          ref={canvasRef}
          width={460}
          height={520}
          onMouseMove={handlePointerMove}
          onTouchMove={handlePointerMove}
          onMouseDown={handlePointerDown}
          onMouseUp={handlePointerUp}
          onTouchStart={handlePointerDown}
          onTouchEnd={handlePointerUp}
          onMouseLeave={handlePointerLeave}
          className="w-full h-full block cursor-crosshair"
        />

        {/* Start Game View Overlay */}
        {!isPlaying && !gameOver && (
          <div className="absolute inset-0 bg-slate-950/90 flex flex-col items-center justify-center p-6 text-center">
            <div className="h-16 w-16 bg-gradient-to-tr from-cyan-500 to-purple-500 rounded-2xl flex items-center justify-center shadow-lg text-3xl mb-4 animate-bounce">
              🎈
            </div>
            <h3 className="text-2xl font-black text-white italic tracking-tight mb-2 uppercase">STONE BALLOON <span className="text-cyan-400">PRO</span></h3>
            <p className="text-gray-400 text-sm max-w-sm mb-6 leading-relaxed">
              Sterujesz ultranowoczesnym, kamiennym aerostatem. Omijaj pędzące meteory oraz zmory sieciowe L2, zbieraj rzadkie KosmoMonety ($KSM) i leć na sam księżyc.
            </p>

            <button
              onClick={startGame}
              className="py-3 px-8 bg-cyan-500 hover:bg-cyan-400 text-slate-950 rounded-xl font-bold transition-all shadow-lg hover:shadow-cyan-500/20 hover:scale-105 active:scale-95 flex items-center gap-2 text-md uppercase tracking-wider cursor-pointer"
            >
              <Play className="fill-slate-950 h-5 w-5" /> Rozpocznij Lot
            </button>

            {/* Controls Info Box */}
            <div className="mt-8 grid grid-cols-2 gap-3 max-w-sm text-left">
              <div className="bg-white/5 p-2 rounded-lg border border-white/5 flex items-center gap-2">
                <span className="p-1.5 bg-white/10 rounded font-mono text-xs text-cyan-300 font-bold">A / D</span>
                <span className="text-gray-400 text-xs">Ruch lewo/prawo</span>
              </div>
              <div className="bg-white/5 p-2 rounded-lg border border-white/5 flex items-center gap-2">
                <span className="p-1.5 bg-white/10 rounded font-mono text-xs text-rose-300 font-bold">SPACE</span>
                <span className="text-gray-400 text-xs">Ogień palnika</span>
              </div>
            </div>
          </div>
        )}

        {/* Game Over View Overlay */}
        {gameOver && (
          <div className="absolute inset-0 bg-slate-950/95 flex flex-col items-center justify-center p-6 text-center animate-fade-in">
            <span className="text-5xl mb-4">💥</span>
            <h3 className="text-3xl font-black text-rose-500 uppercase italic tracking-tighter mb-1">ZDERZENIE ORBITALNE</h3>
            <p className="text-gray-400 text-xs font-mono mb-4 text-rose-300/60">VAL_NODE_CRITICAL_FAILURE</p>
            
            <div className="bg-white/5 border border-white/10 p-5 rounded-2xl w-full max-w-sm mb-6">
              <div className="grid grid-cols-2 gap-4">
                <div className="text-center border-r border-white/10">
                  <span className="text-gray-500 text-xs block">WYNIK LOTU</span>
                  <span className="text-3xl font-black font-mono text-white">{score}</span>
                </div>
                <div className="text-center">
                  <span className="text-gray-500 text-xs block">ZAROBIONE $KSM</span>
                  <span className="text-3xl font-black font-mono text-amber-400 flex justify-center items-center gap-1">
                    🪙+{coinsCollected}
                  </span>
                </div>
              </div>
              <p className="text-xs text-cyan-300 font-medium mt-3 font-mono">{statusText}</p>
            </div>

            <button
              onClick={startGame}
              className="py-3 px-8 bg-cyan-500 hover:bg-cyan-400 text-slate-950 rounded-xl font-bold transition-all shadow-lg hover:shadow-cyan-500/20 flex items-center gap-2 leading-none uppercase cursor-pointer hover:scale-105"
            >
              <RotateCcw className="h-5 w-5" /> Spróbuj Ponownie
            </button>
          </div>
        )}
      </div>

      {/* On-screen controls for mobile players */}
      <div className="grid grid-cols-3 gap-3 w-full mt-4">
        <button
          onTouchStart={() => setKeys(v => ({ ...v, Left: true }))}
          onTouchEnd={() => setKeys(v => ({ ...v, Left: false }))}
          onMouseDown={() => setKeys(v => ({ ...v, Left: true }))}
          onMouseUp={() => setKeys(v => ({ ...v, Left: false }))}
          className="p-3 bg-slate-900 hover:bg-slate-800 text-cyan-400 active:bg-cyan-950/40 rounded-xl border border-white/5 transition-colors select-none flex justify-center items-center"
        >
          <ArrowLeft className="h-6 w-6" />
        </button>
        <button
          onTouchStart={() => setKeys(v => ({ ...v, Up: true }))}
          onTouchEnd={() => setKeys(v => ({ ...v, Up: false }))}
          onMouseDown={() => setKeys(v => ({ ...v, Up: true }))}
          onMouseUp={() => setKeys(v => ({ ...v, Up: false }))}
          className="p-3 bg-slate-900 hover:bg-slate-800 text-rose-400 active:bg-rose-950/40 rounded-xl border border-white/5 transition-colors select-none flex flex-col justify-center items-center"
        >
          <ArrowUp className="h-6 w-6" />
          <span className="text-[9px] font-mono tracking-tighter mt-0.5">PALNIK</span>
        </button>
        <button
          onTouchStart={() => setKeys(v => ({ ...v, Right: true }))}
          onTouchEnd={() => setKeys(v => ({ ...v, Right: false }))}
          onMouseDown={() => setKeys(v => ({ ...v, Right: true }))}
          onMouseUp={() => setKeys(v => ({ ...v, Right: false }))}
          className="p-3 bg-slate-900 hover:bg-slate-800 text-cyan-400 active:bg-cyan-950/40 rounded-xl border border-white/5 transition-colors select-none flex justify-center items-center"
        >
          <ArrowRight className="h-6 w-6" />
        </button>
      </div>
    </div>
  );
};
