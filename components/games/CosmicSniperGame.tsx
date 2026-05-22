'use client';

import React, { useRef, useState, useEffect, useCallback } from "react";
import { useGamePlatform } from "../../context/GamePlatformContext";
import { Play, RotateCcw, Volume2, VolumeX, Shield, Crosshair, Zap, Eye, Target } from "lucide-react";

export const CosmicSniperGame: React.FC = () => {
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
  const [combo, setCombo] = useState(1);
  const [shieldHealth, setShieldHealth] = useState(100);
  const [matrixCharge, setMatrixCharge] = useState(100); // 0-100 charge meter for slow-mo
  const [isMatrixActive, setIsMatrixActive] = useState(false);

  // Game tracking state via ref
  const pointerPos = useRef({ x: 230, y: 150 });
  const gameRef = useRef({
    reticleX: 230,
    reticleY: 150,
    bullets: [] as Array<{ x: number; y: number; vx: number; vy: number; radius: number; isCritical: boolean }>,
    enemies: [] as Array<{
      id: string;
      x: number;
      y: number;
      r: number;
      hp: number;
      maxHp: number;
      speed: number;
      pulse: number;
      type: "parasite" | "cyberbug" | "mothership";
      weakPointAngle: number;
      weakPointRotationSpeed: number;
    }>,
    particles: [] as Array<{ x: number; y: number; vx: number; vy: number; color: string; life: number; r: number }>,
    shield: 100,
    ticks: 0,
    difficulty: 1.0,
    tempScore: 0,
    consecutiveHits: 0,
    matrixTimeLeft: 0,
    chargeRate: 100
  });

  // Unique sound effects synthesized with Web Audio API
  const playSfx = useCallback((type: "sniper_shot" | "explosion" | "matrix_start" | "matrix_end" | "shield_damage" | "gameover" | "critical") => {
    if (!globalSoundEnabled) return;
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.connect(gain);
      gain.connect(ctx.destination);

      if (type === "sniper_shot") {
        osc.type = "sawtooth";
        // Bullet discharge sound
        osc.frequency.setValueAtTime(1200, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(100, ctx.currentTime + 0.35);
        gain.gain.setValueAtTime(0.25, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.35);
        osc.start();
        osc.stop(ctx.currentTime + 0.35);
      } else if (type === "critical") {
        // High pitch critical impact sfx
        osc.type = "sine";
        osc.frequency.setValueAtTime(1500, ctx.currentTime);
        osc.frequency.setValueAtTime(2000, ctx.currentTime + 0.05);
        gain.gain.setValueAtTime(0.3, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.2);
        osc.start();
        osc.stop(ctx.currentTime + 0.2);
      } else if (type === "explosion") {
        osc.type = "triangle";
        osc.frequency.setValueAtTime(150, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(30, ctx.currentTime + 0.4);
        gain.gain.setValueAtTime(0.3, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.4);
        osc.start();
        osc.stop(ctx.currentTime + 0.4);
      } else if (type === "matrix_start") {
        osc.type = "sine";
        osc.frequency.setValueAtTime(1000, ctx.currentTime);
        osc.frequency.linearRampToValueAtTime(400, ctx.currentTime + 0.5);
        gain.gain.setValueAtTime(0.15, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.5);
        osc.start();
        osc.stop(ctx.currentTime + 0.5);
      } else if (type === "matrix_end") {
        osc.type = "sine";
        osc.frequency.setValueAtTime(400, ctx.currentTime);
        osc.frequency.linearRampToValueAtTime(800, ctx.currentTime + 0.3);
        gain.gain.setValueAtTime(0.1, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.3);
        osc.start();
        osc.stop(ctx.currentTime + 0.3);
      } else if (type === "shield_damage") {
        osc.type = "sawtooth";
        osc.frequency.setValueAtTime(120, ctx.currentTime);
        osc.frequency.linearRampToValueAtTime(50, ctx.currentTime + 0.25);
        gain.gain.setValueAtTime(0.2, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.25);
        osc.start();
        osc.stop(ctx.currentTime + 0.25);
      } else if (type === "gameover") {
        osc.type = "sawtooth";
        osc.frequency.setValueAtTime(300, ctx.currentTime);
        osc.frequency.linearRampToValueAtTime(50, ctx.currentTime + 0.8);
        gain.gain.setValueAtTime(0.3, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.9);
        osc.start();
        osc.stop(ctx.currentTime + 0.9);
      }
    } catch (e) {
      console.warn("Sfx error ignored:", e);
    }
  }, [globalSoundEnabled]);

  const startGame = () => {
    setIsPlaying(true);
    setGameOver(false);
    setScore(0);
    setCombo(1);
    setIsMatrixActive(false);
    setMatrixCharge(100);
    setShieldHealth(100);

    playSfx("matrix_end"); // High-pitch startup sfx
    incrementMissionProgress("play_sniper");

    gameRef.current = {
      reticleX: 230,
      reticleY: 150,
      bullets: [],
      enemies: [],
      particles: [],
      shield: 100,
      ticks: 0,
      difficulty: 1.0,
      tempScore: 0,
      consecutiveHits: 0,
      matrixTimeLeft: 0,
      chargeRate: 100
    };
  };

  // Toggle Matrix Slow-mo Mode
  const triggerMatrixFocus = () => {
    if (!isPlaying || gameOver || isMatrixActive) return;
    if (matrixCharge < 35) return; // Need minimum 35% matrix power to focus

    setIsMatrixActive(true);
    playSfx("matrix_start");
    gameRef.current.matrixTimeLeft = 240; // 4 seconds at 60 FPS
  };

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

  // Sniper Bullet discharge
  const handleFire = () => {
    if (!isPlaying || gameOver) return;
    const state = gameRef.current;

    // Linear speed bullet originating from launcher Base L2 centered at bottom
    const startX = 230;
    const startY = 470;

    const dx = pointerPos.current.x - startX;
    const dy = pointerPos.current.y - startY;
    const distance = Math.sqrt(dx * dx + dy * dy);

    if (distance === 0) return;

    // Super fast sniper supersonic projectile
    const speed = 15;
    const vx = (dx / distance) * speed;
    const vy = (dy / distance) * speed;

    state.bullets.push({
      x: startX,
      y: startY,
      vx,
      vy,
      radius: 3,
      isCritical: false
    });

    playSfx("sniper_shot");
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

      // Adjust difficulty slightly faster than bow
      state.difficulty = 1.0 + state.ticks / 2400;

      // Handle custom slo-mo timing logic
      let speedMultiplier = 1.0;
      if (isMatrixActive) {
        speedMultiplier = 0.35; // Everything slows down to 35% speed
        state.matrixTimeLeft--;
        const currentCharge = Math.ceil((state.matrixTimeLeft / 240) * 100);
        setMatrixCharge(Math.max(0, currentCharge));

        if (state.matrixTimeLeft <= 0) {
          setIsMatrixActive(false);
          playSfx("matrix_end");
        }
      } else {
        // Recharge slow-mo charge meter slowly over time
        if (state.chargeRate < 100) {
          state.chargeRate += 0.15;
          setMatrixCharge(Math.min(100, Math.floor(state.chargeRate)));
        }
      }

      if (canvas.width !== 460 || canvas.height !== 520) {
        canvas.width = 460;
        canvas.height = 520;
      }

      // Spawner of Cyber bugs with weaker spots
      if (state.ticks % Math.max(25, Math.floor(65 / state.difficulty)) === 0) {
        const radius = Math.random() * 12 + 10;
        const speed = (Math.random() * 1.3 + 0.9) * state.difficulty;
        const rValue = Math.random();
        
        let type: "parasite" | "cyberbug" | "mothership" = "parasite";
        let hp = 1;
        let pRadius = radius;

        if (rValue > 0.85) {
          type = "mothership"; // High health modular boss
          hp = 4;
          pRadius = radius * 1.8;
        } else if (rValue > 0.55) {
          type = "cyberbug";
          hp = 2;
          pRadius = radius * 1.2;
        }

        state.enemies.push({
          id: Math.random().toString(),
          x: Math.random() * (canvas.width - 60) + 30,
          y: -40,
          r: pRadius,
          hp,
          maxHp: hp,
          speed: type === "mothership" ? speed * 0.5 : speed,
          pulse: Math.random() * Math.PI,
          type,
          weakPointAngle: Math.random() * Math.PI * 2,
          weakPointRotationSpeed: (Math.random() * 0.05 + 0.02) * (Math.random() > 0.5 ? 1 : -1)
        });
      }

      // Process sniper high speed projectiles
      for (let i = state.bullets.length - 1; i >= 0; i--) {
        const bullet = state.bullets[i];
        bullet.x += bullet.vx;
        bullet.y += bullet.vy;

        if (bullet.y < -20 || bullet.x < -20 || bullet.x > canvas.width + 20) {
          state.bullets.splice(i, 1);
          state.consecutiveHits = 0; // Miss means reset combo
          setCombo(1);
          continue;
        }

        let bulletHit = false;
        for (let j = state.enemies.length - 1; j >= 0; j--) {
          const enemy = state.enemies[j];
          const edx = enemy.x - bullet.x;
          const edy = enemy.y - bullet.y;
          const edist = Math.sqrt(edx * edx + edy * edy);

          if (edist < enemy.r + bullet.radius) {
            bulletHit = true;

            // Define "WEAK POINT HEADSHOT"
            // The weak spot orbits around the enemy at weakPointAngle.
            // Check angle from enemy center to bullet collision
            const collideAngle = Math.atan2(edy, edx);
            const angleDiff = Math.abs(collideAngle - enemy.weakPointAngle) % (Math.PI * 2);
            const isHeadspot = angleDiff < 0.6 || angleDiff > (Math.PI * 2 - 0.6);

            let damage = 1;
            let criticalSplash = false;

            if (isHeadspot) {
              damage = 2;
              criticalSplash = true;
              playSfx("critical");
              platformRef.current.unlockAchievement("cosmic-sniper", "cs-headshot"); // Trigger unlock if headshot hits
            }

            enemy.hp -= damage;
            state.consecutiveHits++;

            // Calculate combo meter updates
            const currentCombo = Math.max(1, Math.min(10, Math.floor(state.consecutiveHits / 2) + 1));
            setCombo(currentCombo);

            if (currentCombo >= 10) {
              platformRef.current.unlockAchievement("cosmic-sniper", "cs-ghost");
            }

            // Splash critical color sparks or cyan points
            triggerSplash(bullet.x, bullet.y, criticalSplash ? "#fbbf24" : "#22d3ee", criticalSplash ? 16 : 8);

            if (enemy.hp <= 0) {
              playSfx("explosion");
              
              // Multiplier points award
              const basePoints = enemy.type === "mothership" ? 250 : enemy.type === "cyberbug" ? 120 : 60;
              const scoredValue = basePoints * currentCombo;
              state.tempScore += scoredValue;
              setScore(state.tempScore);

              triggerSplash(enemy.x, enemy.y, enemy.type === "mothership" ? "#fb7185" : "#e0f2fe", 24);
              state.enemies.splice(j, 1);
            }
            break;
          }
        }

        if (bulletHit) {
          state.bullets.splice(i, 1);
        }
      }

      // Moving cyber parasites down screen with slo-mo compensation
      for (let i = state.enemies.length - 1; i >= 0; i--) {
        const enemy = state.enemies[i];
        enemy.y += enemy.speed * speedMultiplier;
        enemy.pulse += 0.04 * speedMultiplier;
        enemy.weakPointAngle += enemy.weakPointRotationSpeed * speedMultiplier;

        if (enemy.y + enemy.r >= canvas.height - 70) {
          // Explode on lower firewall shield
          state.shield -= enemy.type === "mothership" ? 28 : enemy.type === "cyberbug" ? 15 : 10;
          state.shield = Math.max(0, state.shield);
          setShieldHealth(state.shield);

          // Reset combo streak
          state.consecutiveHits = 0;
          setCombo(1);

          playSfx("shield_damage");
          triggerSplash(enemy.x, canvas.height - 70, "#f43f5e", 20);
          state.enemies.splice(i, 1);

          if (state.shield <= 0) {
            endTheGame();
            return;
          }
        }
      }

      // Sync active matrix charging rates
      if (!isMatrixActive) {
        state.chargeRate = Math.min(100, state.chargeRate + 0.15);
      }

      // Splash particles calculations
      for (let i = state.particles.length - 1; i >= 0; i--) {
        const p = state.particles[i];
        p.x += p.vx * speedMultiplier;
        p.y += p.vy * speedMultiplier;
        p.life--;
        if (p.life <= 0) {
          state.particles.splice(i, 1);
        }
      }

      // --------------------------------------------------------
      // REDRAW ENTIRE SNIPER RADAR CANVASES
      // --------------------------------------------------------
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Deep obsidian space gradient matching Elegant Dark design scheme
      const spaceGrad = ctx.createLinearGradient(0, 0, 0, canvas.height);
      spaceGrad.addColorStop(0, "#050505");
      spaceGrad.addColorStop(0.5, "#0a0a0a");
      spaceGrad.addColorStop(1, "#111111");
      ctx.fillStyle = spaceGrad;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Draw electronic blueprint grid lines
      ctx.strokeStyle = isMatrixActive ? "rgba(6, 182, 212, 0.15)" : "rgba(255, 255, 255, 0.03)";
      ctx.lineWidth = 1;
      for (let x = 0; x < canvas.width; x += 35) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, canvas.height);
        ctx.stroke();
      }
      for (let y = 0; y < canvas.height; y += 35) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(canvas.width, y);
        ctx.stroke();
      }

      // Matrix focus warning radar lines if slow-mo live
      if (isMatrixActive) {
        ctx.strokeStyle = "rgba(6, 182, 212, 0.3)";
        ctx.lineWidth = 1.5;
        ctx.font = "bold 9px monospace";
        ctx.fillStyle = "#22d3ee";
        ctx.fillText(" MATRIX_FOCUS_ACTIVE_35_PCT_SPEED ", 20, 30);
        
        ctx.beginPath();
        ctx.arc(canvas.width / 2, canvas.height / 2, 140, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Shield boundaries wall
      const shieldY = canvas.height - 70;
      const firewallColor = state.shield > 40 ? "rgba(6, 182, 212, " : "rgba(239, 68, 68, ";

      ctx.fillStyle = firewallColor + "0.08)";
      ctx.fillRect(0, shieldY, canvas.width, canvas.height - shieldY);

      ctx.strokeStyle = firewallColor + "0.6)";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(0, shieldY);
      ctx.lineTo(canvas.width, shieldY);
      ctx.stroke();

      // Telemetry label for mainframe
      ctx.fillStyle = "rgba(255, 255, 255, 0.2)";
      ctx.font = "8px monospace";
      ctx.fillText(" SECURITY_L2_BASE_FIREWALL_PROTOCOL_ACTIVE ", 12, shieldY + 15);

      // Particles drawing
      state.particles.forEach(p => {
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r * (p.life / 25), 0, Math.PI * 2);
        ctx.fill();
      });

      // Bullets (Hyper fast tracers)
      state.bullets.forEach(b => {
        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.radius, 0, Math.PI * 2);
        ctx.fill();

        // Tracer glow tail
        ctx.strokeStyle = "#22d3ee";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(b.x - b.vx * 1.5, b.y - b.vy * 1.5);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
      });

      // Target cyber Bugs drawing
      state.enemies.forEach(e => {
        ctx.save();
        ctx.translate(e.x, e.y);

        const bugScale = 1.0 + Math.sin(e.pulse) * 0.08;
        ctx.scale(bugScale, bugScale);

        // Core parasite body
        if (e.type === "mothership") {
          // Mothership Boss glowing red orb
          ctx.fillStyle = "#1e293b";
          ctx.beginPath();
          ctx.arc(0, 0, e.r, 0, Math.PI * 2);
          ctx.fill();

          ctx.strokeStyle = "#ef4444";
          ctx.lineWidth = 3;
          ctx.stroke();

          // Core glowing reactor
          ctx.fillStyle = "#f43f5e";
          ctx.beginPath();
          ctx.arc(0, 0, e.r * 0.5, 0, Math.PI * 2);
          ctx.fill();

          // Spikes layout
          ctx.fillStyle = "#e11d48";
          for (let s = 0; s < 6; s++) {
            const spikeAngle = (s * Math.PI) / 3;
            ctx.beginPath();
            ctx.moveTo(Math.cos(spikeAngle) * e.r, Math.sin(spikeAngle) * e.r);
            ctx.lineTo(Math.cos(spikeAngle) * (e.r + 8), Math.sin(spikeAngle) * (e.r + 8));
            ctx.strokeStyle = "#f43f5e";
            ctx.lineWidth = 2.5;
            ctx.stroke();
          }
        } else if (e.type === "cyberbug") {
          // Dual color elite cyber parasite
          ctx.fillStyle = "#1e1b4b";
          ctx.beginPath();
          ctx.arc(0, 0, e.r, 0, Math.PI * 2);
          ctx.fill();

          ctx.strokeStyle = "#6366f1";
          ctx.lineWidth = 2;
          ctx.stroke();

          ctx.fillStyle = "#818cf8";
          ctx.beginPath();
          ctx.arc(0, 0, e.r * 0.45, 0, Math.PI * 2);
          ctx.fill();
        } else {
          // Standard green insectoid bug
          ctx.fillStyle = "#064e3b";
          ctx.beginPath();
          ctx.arc(0, 0, e.r, 0, Math.PI * 2);
          ctx.fill();

          ctx.strokeStyle = "#10b981";
          ctx.lineWidth = 1.5;
          ctx.stroke();

          ctx.fillStyle = "#34d399";
          ctx.beginPath();
          ctx.arc(0, 0, e.r * 0.4, 0, Math.PI * 2);
          ctx.fill();
        }

        // DRAW ROTATING WEAK SPOT RING (The Snipe Target)
        const wpX = Math.cos(e.weakPointAngle) * (e.r * 0.8);
        const wpY = Math.sin(e.weakPointAngle) * (e.r * 0.8);

        ctx.fillStyle = "#fbbf24";
        ctx.beginPath();
        ctx.arc(wpX, wpY, 4.5, 0, Math.PI * 2);
        ctx.fill();

        // Pulsing weak spot ring halo
        ctx.strokeStyle = "rgba(251, 191, 36, 0.8)";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(wpX, wpY, 5 + Math.sin(state.ticks * 0.2) * 2, 0, Math.PI * 2);
        ctx.stroke();

        // Draw HUD alignment markers on mothership / big targets
        if (e.type === "mothership") {
          ctx.strokeStyle = "rgba(239, 68, 68, 0.4)";
          ctx.lineWidth = 1;
          ctx.strokeRect(-e.r - 4, -e.r - 4, e.r * 2 + 8, e.r * 2 + 8);
        }

        // Damage meters rendering
        if (e.hp < e.maxHp) {
          const hpWidth = e.r * 1.6;
          ctx.fillStyle = "rgba(255, 255, 255, 0.1)";
          ctx.fillRect(-hpWidth / 2, -e.r - 12, hpWidth, 3.5);
          ctx.fillStyle = "#10b981";
          ctx.fillRect(-hpWidth / 2, -e.r - 12, hpWidth * (e.hp / e.maxHp), 3.5);
        }

        ctx.restore();
      });

      // --------------------------------------------------------
      // DRAW HIGH FIDELITY CYBERNETIC MULTI-SCOPE (Top Player Weapon)
      // --------------------------------------------------------
      const aimX = pointerPos.current.x;
      const aimY = pointerPos.current.y;

      // Draw laser range finder sweep line from cannon
      ctx.strokeStyle = isMatrixActive ? "rgba(34, 211, 238, 0.22)" : "rgba(255, 255, 255, 0.05)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(230, 470);
      ctx.lineTo(aimX, aimY);
      ctx.stroke();

      // Reticle Scope Ring 1 (Outer)
      ctx.strokeStyle = isMatrixActive ? "#22d3ee" : "rgba(255, 255, 255, 0.3)";
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(aimX, aimY, 22, 0, Math.PI * 2);
      ctx.stroke();

      // Semi-circular layout bars
      ctx.strokeStyle = "rgba(6, 182, 212, 0.6)";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(aimX, aimY, 26, Math.PI * 0.1, Math.PI * 0.4);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(aimX, aimY, 26, Math.PI * 1.1, Math.PI * 1.4);
      ctx.stroke();

      // Crosshair center lines
      ctx.strokeStyle = isMatrixActive ? "#22d3ee" : "rgba(255, 255, 255, 0.4)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(aimX - 8, aimY);
      ctx.lineTo(aimX - 2, aimY);
      ctx.moveTo(aimX + 2, aimY);
      ctx.lineTo(aimX + 8, aimY);
      ctx.moveTo(aimX, aimY - 8);
      ctx.lineTo(aimX, aimY - 2);
      ctx.moveTo(aimX, aimY + 2);
      ctx.lineTo(aimX, aimY + 8);
      ctx.stroke();

      // Custom telemetry display orbiting the crosshair scope
      ctx.fillStyle = isMatrixActive ? "#22d3ee" : "rgba(255, 255, 255, 0.6)";
      ctx.font = "7px monospace";
      ctx.fillText(`LOCKED_ON_L2`, aimX + 28, aimY - 12);
      ctx.fillText(`C_BOOST: x${combo}`, aimX + 28, aimY - 4);
      ctx.fillText(`DST: ${Math.floor(aimY)}`, aimX + 28, aimY + 4);

      // Heavy Laser Emitter Platform (Bottom Center Cybernetic Turret)
      ctx.fillStyle = "#1e293b";
      ctx.beginPath();
      ctx.arc(230, 485, 25, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "rgba(255, 255, 255, 0.15)";
      ctx.lineWidth = 2;
      ctx.stroke();

      // Cannon barrel direction
      ctx.save();
      ctx.translate(230, 485);
      const turretAngle = Math.atan2(aimY - 485, aimX - 230);
      ctx.rotate(turretAngle);
      
      ctx.fillStyle = "#0f172a";
      ctx.fillRect(0, -5, 28, 10);
      ctx.strokeStyle = "#22d3ee";
      ctx.lineWidth = 1.5;
      ctx.strokeRect(0, -5, 28, 10);
      ctx.restore();

      animId = requestAnimationFrame(loop);
    };

    const triggerSplash = (x: number, y: number, color: string, count: number) => {
      const state = gameRef.current;
      for (let i = 0; i < count; i++) {
        state.particles.push({
          x,
          y,
          vx: (Math.random() - 0.5) * 6,
          vy: (Math.random() - 0.5) * 6,
          color,
          life: 25 + Math.random() * 10,
          r: Math.random() * 3 + 1,
        });
      }
    };

    const endTheGame = () => {
      cancelAnimationFrame(animId);
      setIsPlaying(false);
      setGameOver(true);
      playSfx("gameover");

      const finalScore = gameRef.current.tempScore;
      platformRef.current.saveHighscore("cosmic-sniper", finalScore);

      // Check legend milestone
      if (finalScore >= 4000) {
        platformRef.current.unlockAchievement("cosmic-sniper", "cs-legend");
      }

      // Coin compensations
      const coinsReward = Math.min(30, Math.floor(finalScore / 130));
      if (coinsReward > 0) {
        platformRef.current.addCoins(coinsReward);
      }
    };

    animId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(animId);
  }, [isPlaying, gameOver, globalSoundEnabled, isMatrixActive, combo, playSfx]);

  return (
    <div className="flex flex-col items-center justify-center p-4 bg-[#0a0a0a] rounded-3xl border border-white/10 shadow-2xl overflow-hidden w-full max-w-xl mx-auto">
      {/* HUD information metrics */}
      <div className="flex flex-wrap justify-between items-center w-full mb-3 px-2 gap-2">
        <div className="flex flex-wrap items-center gap-3">
          <div className="bg-[#111111] border border-cyan-500/20 px-3 py-1 rounded-full text-xs flex items-center gap-1">
            <span className="text-gray-400 font-mono">SCO_RADAR:</span>
            <span className="text-cyan-400 font-mono font-bold animate-pulse">{score}</span>
          </div>
          
          <div className="bg-[#111111] border border-rose-500/20 px-3 py-1 rounded-full flex items-center gap-1.5 font-mono text-xs">
            <Shield className="h-3.5 w-3.5 text-rose-500" />
            <span className="text-rose-400">OSŁONA:</span>
            <span className={`font-bold ${shieldHealth < 45 ? "text-rose-500 animate-pulse" : "text-emerald-400"}`}>
              {shieldHealth}%
            </span>
          </div>

          <div className="bg-[#111111] border border-amber-500/20 px-3 py-1 rounded-full text-xs font-mono">
            <span className="text-gray-400">COMBO:</span>
            <span className="text-amber-500 font-bold px-1 uppercase">x{combo}</span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* Matrix slowmo activator button */}
          {isPlaying && !gameOver && (
            <button
              onClick={triggerMatrixFocus}
              disabled={matrixCharge < 35}
              className={`p-1 px-2.5 rounded-lg flex items-center gap-1 text-xs font-mono font-bold transition-all cursor-pointer ${
                matrixCharge >= 35
                  ? "bg-cyan-500/25 border border-cyan-400 text-cyan-300 hover:bg-cyan-500/40 animate-pulse"
                  : "bg-white/5 border border-white/5 text-gray-500 cursor-not-allowed"
              }`}
              title="Matrix Focus (Slo-mo power-up)"
            >
              <Zap className="h-3.5 w-3.5" />
              <span>SPOWOLNIENIE ({matrixCharge}%)</span>
            </button>
          )}

          <button
            onClick={toggleGlobalSound}
            className="p-1 px-2.5 bg-[#111111] hover:bg-white/5 text-gray-400 hover:text-white rounded-lg transition-colors border border-white/10 flex items-center gap-1 text-xs font-mono"
          >
            {globalSoundEnabled ? <Volume2 className="h-4 w-4 text-cyan-400" /> : <VolumeX className="h-4 w-4 text-rose-500" />}
            <span>Dźwięk</span>
          </button>
        </div>
      </div>

      {/* Heavy Cyber Canvas screen */}
      <div className="relative border border-cyan-500/20 rounded-2xl overflow-hidden shadow-inner bg-[#050505] aspect-[460/520] w-full">
        <canvas
          ref={canvasRef}
          width={460}
          height={520}
          onMouseMove={handlePointerMove}
          onTouchMove={handlePointerMove}
          onClick={handleFire}
          className="w-full h-full block cursor-crosshair"
        />

        {/* Start Game Dashboard Screen Overlap */}
        {!isPlaying && !gameOver && (
          <div className="absolute inset-0 bg-[#050505]/95 flex flex-col items-center justify-center p-6 text-center select-none">
            <div className="h-16 w-16 bg-gradient-to-tr from-cyan-500 to-indigo-600 rounded-2xl flex items-center justify-center shadow-lg text-white mb-4">
              <Crosshair className="h-9 w-9 text-cyan-200 animate-spin-slow" />
            </div>
            
            <span className="p-1 px-3 mb-2 bg-cyan-950/40 border border-cyan-500/30 text-[9px] text-cyan-400 rounded-full font-mono font-bold uppercase tracking-widest leading-none">
              SYSTEM EMISJI SUPREMACJI ON-CHAIN L2
            </span>

            <h3 className="text-3xl font-black italic tracking-tighter text-white mb-2">COSMIC SNIPER</h3>
            <p className="text-gray-400 text-sm max-w-sm mb-6 leading-relaxed font-sans">
              Zostań super-snajperem sieci Base! Pasożyty nadszarpują warstwę L2. Używaj cyber-namierzania z lunety. Trafiaj robaki w ich **złote punkty krytyczne**, aby zadawać podwójne obrażenia i mnożyć Combo aż do x10!
            </p>

            <button
              onClick={startGame}
              className="py-3 px-8 bg-cyan-500 hover:bg-cyan-400 text-black rounded-lg font-bold transition-all shadow-lg hover:shadow-cyan-400/20 hover:-translate-y-0.5 flex items-center gap-2 cursor-pointer uppercase tracking-wider text-xs font-black"
            >
              Uruchom Działo Magnetyczne
            </button>

            {/* Manual details */}
            <div className="mt-8 text-[11px] text-gray-500 max-w-sm flex flex-col gap-1 text-center font-mono">
              <p>🎯 PRECYZJA: Celuj celownikiem w środek CyberBuga</p>
              <p>💥 HEADSHOT: Trafiaj w mały złoty punkt dla obrażeń krytycznych</p>
              <p>⚡ SPRAWNOŚĆ: Aktywuj Matrix Focus (przyciskiem u góry) gdy jest gotowy</p>
            </div>
          </div>
        )}

        {/* Tactical Failure GameOver display */}
        {gameOver && (
          <div className="absolute inset-0 bg-[#050505]/95 flex flex-col items-center justify-center p-6 text-center animate-fade-in text-white select-none">
            <span className="text-5xl mb-4 animate-bounce">📡</span>
            <h3 className="text-2xl font-black text-cyan-400 uppercase italic mb-1 tracking-tight">KATASTROFA SYSTEMOWA L2</h3>
            <p className="text-gray-500 text-xs font-mono mb-4 text-cyan-300/40">SECURE_WALL_CRITICAL_FAILURE</p>

            <div className="bg-[#111111]/90 border border-white/10 p-5 rounded-2xl w-full max-w-sm mb-6 text-left">
              <div className="grid grid-cols-2 gap-4">
                <div className="text-center border-r border-white/10">
                  <span className="text-gray-500 text-[10px] block font-mono uppercase font-bold">Wynik Wyborowy</span>
                  <span className="text-3xl font-black font-mono text-cyan-300">{score}</span>
                </div>
                <div className="text-center">
                  <span className="text-gray-500 text-[10px] block font-mono uppercase font-bold">Żołd Base $KSM</span>
                  <span className="text-3xl font-black font-mono text-amber-400 flex justify-center items-center gap-1">
                    🪙+{Math.min(30, Math.floor(score / 130))}
                  </span>
                </div>
              </div>
            </div>

            <button
              onClick={startGame}
              className="py-3 px-8 bg-cyan-500 hover:bg-cyan-400 text-black rounded-lg font-bold transition-all shadow-lg hover:shadow-cyan-400/20 flex items-center gap-2 leading-none uppercase cursor-pointer hover:scale-105 text-xs font-black font-sans"
            >
              <RotateCcw className="h-4 w-4" /> Zrestartuj System
            </button>
          </div>
        )}
      </div>

      <span className="text-[11px] font-mono text-gray-500 text-center mt-3">
        *Włącz spowolnienie czasu w krytycznej sytuacji, aby łatwiej celować w słabe punkty.*
      </span>
    </div>
  );
};
