'use client';

import React, { useRef, useState, useEffect, useCallback } from "react";
import { useGamePlatform } from "../../context/GamePlatformContext";
import { Play, RotateCcw, Volume2, VolumeX, Shield, Swords } from "lucide-react";

export const CosmicArcherGame: React.FC = () => {
  const { saveHighscore, unlockAchievement, addCoins, globalSoundEnabled, toggleGlobalSound, incrementMissionProgress } = useGamePlatform();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Sync external non-state functions with refs to bypass hook dependency warnings
  const platformRef = useRef({ saveHighscore, unlockAchievement, addCoins });
  useEffect(() => {
    platformRef.current = { saveHighscore, unlockAchievement, addCoins };
  }, [saveHighscore, unlockAchievement, addCoins]);

  // States
  const [isPlaying, setIsPlaying] = useState(false);
  const [gameOver, setGameOver] = useState(false);
  const [score, setScore] = useState(0);
  const [shieldHealth, setShieldHealth] = useState(100);

  // Game coordinates state for pointer position
  const pointerPos = useRef({ x: 230, y: 150 });
  const gameRef = useRef({
    launcherX: 230,
    launcherY: 480,
    arrows: [] as Array<{ x: number; y: number; vx: number; vy: number; radius: number; t: number }>,
    enemies: [] as Array<{ x: number; y: number; r: number; hp: number; maxHp: number; speed: number; pulse: number; type: "bug" | "virus" }>,
    particles: [] as Array<{ x: number; y: number; vx: number; vy: number; color: string; life: number; r: number }>,
    shield: 100,
    ticks: 0,
    difficulty: 1.0,
    tempScore: 0,
    consecutiveHits: 0,
    survivalTimer: 0 // Track frames survived
  });

  // Sound generator (Web Audio API)
  const playSfx = useCallback((type: "laser" | "pop" | "shield_damage" | "gameover" | "start") => {
    if (!globalSoundEnabled) return;
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.connect(gain);
      gain.connect(ctx.destination);

      if (type === "laser") {
        osc.type = "sine";
        osc.frequency.setValueAtTime(800, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(150, ctx.currentTime + 0.15);
        gain.gain.setValueAtTime(0.12, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.15);
        osc.start();
        osc.stop(ctx.currentTime + 0.15);
      } else if (type === "pop") {
        osc.type = "triangle";
        osc.frequency.setValueAtTime(220, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(440, ctx.currentTime + 0.1);
        gain.gain.setValueAtTime(0.18, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.1);
        osc.start();
        osc.stop(ctx.currentTime + 0.1);
      } else if (type === "shield_damage") {
        osc.type = "sawtooth";
        osc.frequency.setValueAtTime(150, ctx.currentTime);
        osc.frequency.linearRampToValueAtTime(60, ctx.currentTime + 0.3);
        gain.gain.setValueAtTime(0.25, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.35);
        osc.start();
        osc.stop(ctx.currentTime + 0.35);
      } else if (type === "gameover") {
        osc.type = "sawtooth";
        osc.frequency.setValueAtTime(260, ctx.currentTime);
        osc.frequency.linearRampToValueAtTime(80, ctx.currentTime + 0.6);
        gain.gain.setValueAtTime(0.3, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.75);
        osc.start();
        osc.stop(ctx.currentTime + 0.75);
      } else if (type === "start") {
        osc.type = "triangle";
        osc.frequency.setValueAtTime(440, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.3);
        gain.gain.setValueAtTime(0.15, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.3);
        osc.start();
        osc.stop(ctx.currentTime + 0.3);
      }
    } catch (e) {
      console.warn("Sfx ignored:", e);
    }
  }, [globalSoundEnabled]);

  const startGame = () => {
    setIsPlaying(true);
    setGameOver(false);
    setScore(0);
    setShieldHealth(100);

    playSfx("start");
    incrementMissionProgress("play_archer");

    gameRef.current = {
      launcherX: 230,
      launcherY: 480,
      arrows: [],
      enemies: [],
      particles: [],
      shield: 100,
      ticks: 0,
      difficulty: 1.0,
      tempScore: 0,
      consecutiveHits: 0,
      survivalTimer: 0
    };
  };

  // Track Aiming Coordinates
  const handlePointerMove = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();

    let clientX, clientY;
    if ("touches" in e) {
      if (e.touches.length === 0) return;
      clientX = e.touches[0].clientX;
      clientY = e.touches[0].clientY;
    } else {
      clientX = e.clientX;
      clientY = e.clientY;
    }

    pointerPos.current = {
      x: ((clientX - rect.left) / rect.width) * canvas.width,
      y: ((clientY - rect.top) / rect.height) * canvas.height
    };
  };

  // Launch bow Arrow
  const handleFire = () => {
    if (!isPlaying || gameOver) return;
    const state = gameRef.current;

    // Calculate aiming vector
    const dx = pointerPos.current.x - state.launcherX;
    const dy = pointerPos.current.y - state.launcherY;
    const distance = Math.sqrt(dx * dx + dy * dy);

    if (distance === 0) return;

    // Fast arrowhead vector
    const speed = 8.5;
    const vx = (dx / distance) * speed;
    const vy = (dy / distance) * speed;

    state.arrows.push({
      x: state.launcherX,
      y: state.launcherY - 15,
      vx,
      vy,
      radius: 5,
      t: 0
    });

    playSfx("laser");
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
      state.survivalTimer++;

      // Adjust dynamic difficulty modifier based on ticks
      state.difficulty = 1.0 + state.ticks / 3000;

      // Fit canvas size safely
      if (canvas.width !== 460 || canvas.height !== 520) {
        canvas.width = 460;
        canvas.height = 520;
      }

      state.launcherX = canvas.width / 2;
      state.launcherY = canvas.height - 50;

      // Spawner of cosmic virus targets
      if (state.ticks % Math.max(30, Math.floor(75 / state.difficulty)) === 0) {
        const radius = Math.random() * 15 + 10;
        const speed = (Math.random() * 1.2 + 0.8) * state.difficulty;
        const isBig = Math.random() > 0.82;
        state.enemies.push({
          x: Math.random() * (canvas.width - 60) + 30,
          y: -30,
          r: isBig ? radius * 1.5 : radius,
          hp: isBig ? 3 : 1,
          maxHp: isBig ? 3 : 1,
          speed: isBig ? speed * 0.7 : speed,
          pulse: Math.random() * Math.PI,
          type: isBig ? "virus" : "bug"
        });
      }

      // Check for survival achievement (survived 2 minutes / 7200 frames)
      if (state.survivalTimer >= 7200) {
        platformRef.current.unlockAchievement("cosmic-archer", "ca-defender");
      }

      // Process Arrows projectiles
      for (let i = state.arrows.length - 1; i >= 0; i--) {
        const arrow = state.arrows[i];
        arrow.x += arrow.vx;
        arrow.y += arrow.vy;
        arrow.t++;

        // Delete if out of bounds
        if (arrow.y < -20 || arrow.x < -20 || arrow.x > canvas.width + 20) {
          state.arrows.splice(i, 1);
          state.consecutiveHits = 0; // Broke streak!
          continue;
        }

        // Compare against enemies
        let arrowHit = false;
        for (let j = state.enemies.length - 1; j >= 0; j--) {
          const enemy = state.enemies[j];
          const edx = enemy.x - arrow.x;
          const edy = enemy.y - arrow.y;
          const edist = Math.sqrt(edx * edx + edy * edy);

          if (edist < enemy.r + arrow.radius) {
            // Hit!
            arrowHit = true;
            enemy.hp--;
            state.consecutiveHits++;

            // Highlight hit achievement
            if (state.consecutiveHits >= 5) {
              platformRef.current.unlockAchievement("cosmic-archer", "ca-marksman");
            }

            // Draw spark splash
            triggerSplash(arrow.x, arrow.y, "#22d3ee", 8);

            if (enemy.hp <= 0) {
              // Destroy target
              playSfx("pop");
              const bonusScore = enemy.type === "virus" ? 150 : 80;
              state.tempScore += bonusScore;
              setScore(state.tempScore);

              triggerSplash(enemy.x, enemy.y, enemy.type === "virus" ? "#d946ef" : "#a855f7", 20);
              state.enemies.splice(j, 1);
            }

            break;
          }
        }

        if (arrowHit) {
          state.arrows.splice(i, 1);
        }
      }

      // Process enemies moving downwards
      for (let i = state.enemies.length - 1; i >= 0; i--) {
        const enemy = state.enemies[i];
        enemy.y += enemy.speed;
        enemy.pulse += 0.05;

        // Collision with the shields
        if (enemy.y + enemy.r >= canvas.height - 70) {
          // Explode on shield
          state.shield -= enemy.type === "virus" ? 25 : 12;
          state.shield = Math.max(0, state.shield);
          setShieldHealth(state.shield);

          playSfx("shield_damage");
          triggerSplash(enemy.x, canvas.height - 70, "#f43f5e", 25);
          state.enemies.splice(i, 1);

          if (state.shield <= 0) {
            endTheGame();
            return;
          }
        }
      }

      // Process particles lifespan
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
      // DRAW GAME SCENE
      // -----------------------------------------------------------------
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Cyber purple grid space background
      const fillGrad = ctx.createLinearGradient(0, 0, 0, canvas.height);
      fillGrad.addColorStop(0, "#090514"); // Dark purple space
      fillGrad.addColorStop(1, "#1c0b3a");
      ctx.fillStyle = fillGrad;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Grid line animations
      ctx.strokeStyle = "rgba(168, 85, 247, 0.07)";
      ctx.lineWidth = 1;
      for (let x = 0; x < canvas.width; x += 30) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, canvas.height);
        ctx.stroke();
      }
      for (let y = 0; y < canvas.height; y += 30) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(canvas.width, y);
        ctx.stroke();
      }

      // Draw the protective planet firewall shield boundary arch at bottom
      const shieldY = canvas.height - 70;
      const shColor = state.shield > 40 ? "rgba(34, 211, 238, " : "rgba(244, 63, 94, ";
      
      ctx.fillStyle = shColor + "0.1)";
      ctx.fillRect(0, shieldY, canvas.width, 3);

      // Draw active shield grid
      ctx.strokeStyle = shColor + "0.4)";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(0, shieldY);
      ctx.lineTo(canvas.width, shieldY);
      ctx.stroke();

      // Draw neon grid waves inside shield region
      ctx.fillStyle = "rgba(15, 23, 42, 0.85)";
      ctx.fillRect(0, shieldY + 3, canvas.width, canvas.height - shieldY);

      // Draw particles
      state.particles.forEach(p => {
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r * (p.life / 25), 0, Math.PI * 2);
        ctx.fill();
      });

      // Draw arrows
      state.arrows.forEach(a => {
        ctx.save();
        ctx.translate(a.x, a.y);
        ctx.rotate(Math.atan2(a.vy, a.vx) + Math.PI / 2);

        // Neon blue shaft
        ctx.strokeStyle = "#38bdf8";
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(0, 10);
        ctx.lineTo(0, -10);
        ctx.stroke();

        // Arrow head glow
        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.moveTo(-4, -6);
        ctx.lineTo(0, -15);
        ctx.lineTo(4, -6);
        ctx.closePath();
        ctx.fill();

        ctx.restore();
      });

      // Draw incoming target anomalies
      state.enemies.forEach(e => {
        ctx.save();
        ctx.translate(e.x, e.y);

        const scalePulse = 1.0 + Math.sin(e.pulse) * 0.08;
        ctx.scale(scalePulse, scalePulse);

        if (e.type === "virus") {
          // Magenta glowing core boss
          ctx.beginPath();
          ctx.arc(0, 0, e.r, 0, Math.PI * 2);
          ctx.fillStyle = "#db2777";
          ctx.fill();

          // Outer pulsing ring
          ctx.beginPath();
          ctx.arc(0, 0, e.r + 5, 0, Math.PI * 2);
          ctx.strokeStyle = "rgba(236, 72, 153, 0.45)";
          ctx.lineWidth = 2;
          ctx.stroke();

          // Alien tentacles
          ctx.strokeStyle = "#e11d48";
          ctx.lineWidth = 1.5;
          for (let a = 0; a < 8; a++) {
            const angle = (a * Math.PI) / 4;
            const tx = Math.sin(angle + e.pulse * 0.5) * (e.r + 10);
            const ty = Math.cos(angle + e.pulse * 0.5) * (e.r + 10);
            ctx.beginPath();
            ctx.moveTo(0, 0);
            ctx.lineTo(tx, ty);
            ctx.stroke();
          }

          // Small eyes
          ctx.fillStyle = "#ffffff";
          ctx.beginPath();
          ctx.arc(-e.r * 0.3, -2, 3, 0, Math.PI * 2);
          ctx.arc(e.r * 0.3, -2, 3, 0, Math.PI * 2);
          ctx.fill();
        } else {
          // Standard Purple Cosmic Bug
          ctx.fillStyle = "#9333ea";
          ctx.beginPath();
          ctx.arc(0, 0, e.r, 0, Math.PI * 2);
          ctx.fill();

          // Spiky shell borders
          ctx.strokeStyle = "#c084fc";
          ctx.lineWidth = 1.5;
          ctx.strokeRect(-e.r - 2, -2, (e.r + 2) * 2, 4);

          // Small white core
          ctx.fillStyle = "#f3e8ff";
          ctx.beginPath();
          ctx.arc(0, 0, e.r * 0.4, 0, Math.PI * 2);
          ctx.fill();
        }

        // Draw Health Bar if boss virus is damaged
        if (e.hp < e.maxHp) {
          const hpWidth = e.r * 1.5;
          ctx.fillStyle = "#4b5563";
          ctx.fillRect(-hpWidth / 2, -e.r - 10, hpWidth, 3);
          ctx.fillStyle = "#22c55e";
          ctx.fillRect(-hpWidth / 2, -e.r - 10, hpWidth * (e.hp / e.maxHp), 3);
        }

        ctx.restore();
      });

      // 7. Draw Cosmic Bow Launcher (The Archer weapon)
      ctx.save();
      ctx.translate(state.launcherX, state.launcherY);

      // Find rotation angle towards pointer
      const dx = pointerPos.current.x - state.launcherX;
      const dy = pointerPos.current.y - state.launcherY;
      const angle = Math.atan2(dy, dx);
      ctx.rotate(angle + Math.PI / 2);

      // Draw bow chassis
      ctx.strokeStyle = "#a855f7";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(0, -10, 22, -Math.PI * 0.8, -Math.PI * 0.2);
      ctx.stroke();

      // Bow string
      ctx.strokeStyle = "rgba(255, 255, 255, 0.5)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(-20, -18);
      ctx.lineTo(0, 4);
      ctx.lineTo(20, -18);
      ctx.stroke();

      // Energy arrow loaded inside Bow
      ctx.fillStyle = "#22d3ee";
      ctx.beginPath();
      ctx.moveTo(0, -25);
      ctx.lineTo(-4, -15);
      ctx.lineTo(4, -15);
      ctx.closePath();
      ctx.fill();

      // Gun core/base
      ctx.fillStyle = "#475569";
      ctx.beginPath();
      ctx.arc(0, 10, 10, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();

      // Render aiming dashed helper line
      ctx.strokeStyle = "rgba(34, 211, 238, 0.15)";
      ctx.setLineDash([5, 5]);
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(state.launcherX, state.launcherY - 10);
      ctx.lineTo(pointerPos.current.x, pointerPos.current.y);
      ctx.stroke();
      ctx.setLineDash([]); // clear dash

      // Small glowing reticle on target point
      ctx.strokeStyle = "#06b6d4";
      ctx.beginPath();
      ctx.arc(pointerPos.current.x, pointerPos.current.y, 6, 0, Math.PI * 2);
      ctx.stroke();

      animId = requestAnimationFrame(loop);
    };

    const triggerSplash = (x: number, y: number, color: string, count: number) => {
      const state = gameRef.current;
      for (let i = 0; i < count; i++) {
        state.particles.push({
          x: x,
          y: y,
          vx: (Math.random() - 0.5) * 5,
          vy: (Math.random() - 0.5) * 5,
          color: color,
          life: 20 + Math.random() * 8,
          r: Math.random() * 3.5 + 1.5,
        });
      }
    };

    const endTheGame = () => {
      cancelAnimationFrame(animId);
      setIsPlaying(false);
      setGameOver(true);
      playSfx("gameover");

      const finalScore = gameRef.current.tempScore;
      
      // Submit results to framework Context
      platformRef.current.saveHighscore("cosmic-archer", finalScore);

      // Level check milestone achievement
      if (finalScore >= 2000) {
        platformRef.current.unlockAchievement("cosmic-archer", "ca-conqueror");
      }

      // Add actual coin rewards to profile
      const coinsReward = Math.min(25, Math.floor(finalScore / 100));
      if (coinsReward > 0) {
        platformRef.current.addCoins(coinsReward);
      }
    };

    animId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(animId);
  }, [isPlaying, gameOver, globalSoundEnabled, playSfx]);

  return (
    <div className="flex flex-col items-center justify-center p-4 bg-gray-950/80 rounded-3xl border border-white/10 shadow-2xl overflow-hidden w-full max-w-xl mx-auto">
      {/* Game scoreboard */}
      <div className="flex justify-between items-center w-full mb-3 px-2">
        <div className="flex gap-4">
          <div className="bg-slate-900 border border-purple-500/20 px-3 py-1 rounded-full">
            <span className="text-gray-400 text-xs text-purple-300">WYZWANIE: </span>
            <span className="text-purple-400 font-mono font-bold">{score}</span>
          </div>
          <div className="bg-slate-900 border border-rose-500/20 px-3 py-1 rounded-full flex items-center gap-1.5 font-mono text-xs">
            <Shield className="h-3.5 w-3.5 text-rose-400" />
            <span className="text-rose-400">Tarcza: </span>
            <span className={`font-bold ${shieldHealth < 40 ? "text-rose-400 animate-pulse" : "text-emerald-400"}`}>
              {shieldHealth}%
            </span>
          </div>
        </div>

        <button
          onClick={toggleGlobalSound}
          className="p-1 px-2.5 bg-slate-900/40 hover:bg-slate-800 text-gray-400 hover:text-white rounded-lg transition-colors border border-white/5 flex items-center gap-1 text-xs"
        >
          {globalSoundEnabled ? <Volume2 className="h-4.5 w-4.5 text-purple-400" /> : <VolumeX className="h-4.5 w-4.5 text-rose-400" />}
          <span>Audio</span>
        </button>
      </div>

      {/* Main Arch Game Canvas Screen */}
      <div className="relative border border-purple-500/20 rounded-2xl overflow-hidden shadow-inner bg-slate-950/90 aspect-[460/520] w-full">
        <canvas
          ref={canvasRef}
          width={460}
          height={520}
          onMouseMove={handlePointerMove}
          onTouchMove={handlePointerMove}
          onClick={handleFire}
          className="w-full h-full block cursor-crosshair"
        />

        {/* Start Menu View Layer */}
        {!isPlaying && !gameOver && (
          <div className="absolute inset-0 bg-slate-950/90 flex flex-col items-center justify-center p-6 text-center">
            <div className="h-16 w-16 bg-gradient-to-tr from-purple-500 to-rose-500 rounded-2xl flex items-center justify-center shadow-lg text-white mb-4 animate-pulse">
              <Swords className="h-8 w-8 text-white" />
            </div>
            <h3 className="text-2xl font-black text-white italic tracking-tight mb-2 uppercase">COSMIC ARCHER</h3>
            <p className="text-gray-400 text-sm max-w-sm mb-6 leading-relaxed">
              Cyber-błędy i anomalie zagrażają integralności sieci Base L2! Jako elitarny łucznik poruszaj myszką lub dotykiem, celuaj i wysadzaj wirusy plazmowymi strzałami.
            </p>

            <button
              onClick={startGame}
              className="py-3 px-8 bg-purple-600 hover:bg-purple-500 text-white rounded-xl font-bold transition-all shadow-lg hover:shadow-purple-500/20 hover:scale-105 flex items-center gap-2 cursor-pointer"
            >
              Uruchom Łuk Energetyczny
            </button>

            {/* Instruction specs */}
            <div className="mt-8 text-xs text-gray-500 max-w-sm flex flex-col gap-1 text-center font-mono">
              <p>🤖 CELOWANIE: Poruszaj wskaźnikiem na ekranie gry</p>
              <p>👾 STRZAŁ: Klikaj lub dotykaj panelu gry</p>
              <p>🚨 OSTROŻNIE: Nie dopuść, by błędy uderzyły w dno!</p>
            </div>
          </div>
        )}

        {/* Game Over Screen */}
        {gameOver && (
          <div className="absolute inset-0 bg-slate-950/95 flex flex-col items-center justify-center p-6 text-center animate-fade-in text-white">
            <span className="text-5xl mb-4">🔮</span>
            <h3 className="text-2xl font-black text-purple-400 uppercase italic mb-1">WYŁĄCZENIE ZAPORY</h3>
            <p className="text-gray-500 text-xs font-mono mb-4 text-purple-300/60">INTEGRITY_SHIELD_DEPLETED_L2</p>

            <div className="bg-white/5 border border-white/10 p-5 rounded-2xl w-full max-w-sm mb-6">
              <div className="grid grid-cols-2 gap-4">
                <div className="text-center border-r border-white/10">
                  <span className="text-gray-500 text-xs block font-mono">WYNIK KOŃCOWY</span>
                  <span className="text-3xl font-black font-mono text-purple-300">{score}</span>
                </div>
                <div className="text-center">
                  <span className="text-gray-500 text-xs block font-mono">REKOMPENSATA</span>
                  <span className="text-3xl font-black font-mono text-amber-400 flex justify-center items-center gap-1">
                    🪙+{Math.min(25, Math.floor(score / 100))}
                  </span>
                </div>
              </div>
            </div>

            <button
              onClick={startGame}
              className="py-3 px-8 bg-purple-600 hover:bg-purple-500 text-white rounded-xl font-bold transition-all shadow-lg hover:shadow-purple-500/20 flex items-center gap-2 leading-none uppercase cursor-pointer hover:scale-105"
            >
              <RotateCcw className="h-5 w-5" /> Zresetuj Łuk
            </button>
          </div>
        )}
      </div>

      {/* Touch Tap Screen warning alert block */}
      <span className="text-[11px] font-mono text-gray-500 text-center mt-3">
        *Wskazuj punkt celowania na ekranie, a następnie klikaj, aby oddać strzał.*
      </span>
    </div>
  );
};
