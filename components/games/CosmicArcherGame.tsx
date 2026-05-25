"use client";

import React, { useRef, useState, useEffect } from "react";
import { useGamePlatform } from "../../context/GamePlatformContext";
import { Play, RotateCcw, HelpCircle, Wind, Navigation } from "lucide-react";

interface Arrow {
  x: number;
  y: number;
  vx: number;
  vy: number;
  angle: number;
  active: boolean;
}

interface CircularTarget {
  radius: number;
  angle: number;
  speed: number;
  width: number;
  height: number;
}

export const CosmicArcherGame: React.FC = () => {
  const { user, submitScore, unlockAchievement, globalSoundEnabled } = useGamePlatform();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  
  const [gameState, setGameState] = useState<"idle" | "playing" | "gameover">("idle");
  const [score, setScore] = useState<number>(0);
  const [arrowsLeft, setArrowsLeft] = useState<number>(10);
  const [windX, setWindX] = useState<number>(0);
  const [windY, setWindY] = useState<number>(0);
  const [statusMsg, setStatusMsg] = useState<string>("");
  const [showHowToPlay, setShowHowToPlay] = useState<boolean>(false);
  const [copied, setCopied] = useState<boolean>(false);

  const handleShareScore = () => {
    const text = `🚀 Mój wynik w minigrze Kosmiczny Łucznik: ${score} pkt! Dołącz do gry i zgarnij monety $KSM onchain: ${window.location.origin}`;
    navigator.clipboard.writeText(text).then(() => {
      setStatusMsg("Skopiowano podsumowanie do schowka!");
      setCopied(true);
      setTimeout(() => {
        setStatusMsg("");
        setCopied(false);
      }, 3500);
    });
  };

  const arrowsRef = useRef<Arrow[]>([]);
  const targetOrbitRef = useRef<CircularTarget>({
    radius: 140,
    angle: 0,
    speed: 0.02,
    width: 25,
    height: 60
  });

  // Drag controls
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [dragStart, setDragStart] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [dragCurrent, setDragCurrent] = useState<{ x: number; y: number }>({ x: 0, y: 0 });

  const bowPos = { x: 70, y: 225 };

  // Sound generator
  const playSynthNote = (frequency: number, duration: number) => {
    if (!globalSoundEnabled) return;
    try {
      const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
      const ctx = new AudioContext();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      
      osc.type = "sine";
      osc.frequency.setValueAtTime(frequency, ctx.currentTime);
      gain.gain.setValueAtTime(0.12, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + duration);
      
      osc.connect(gain);
      gain.connect(ctx.destination);
      
      osc.start();
      osc.stop(ctx.currentTime + duration);
    } catch {
      // safe bypass
    }
  };

  const setRandomWind = () => {
    // Generate new solar wind vector force
    setWindX((Math.random() - 0.5) * 0.12);
    setWindY((Math.random() - 0.5) * 0.12);
  };

  const handleMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (gameState !== "playing" || arrowsLeft <= 0) return;
    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const clickX = ((e.clientX - rect.left) / rect.width) * 500;
    const clickY = ((e.clientY - rect.top) / rect.height) * 450;

    // Start drag close to bow pos
    if (Math.hypot(clickX - bowPos.x, clickY - bowPos.y) < 70) {
      setIsDragging(true);
      setDragStart(bowPos);
      setDragCurrent({ x: clickX, y: clickY });
    }
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!isDragging) return;
    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const currentX = ((e.clientX - rect.left) / rect.width) * 500;
    const currentY = ((e.clientY - rect.top) / rect.height) * 450;

    setDragCurrent({ x: currentX, y: currentY });
  };

  const handleMouseUp = () => {
    if (!isDragging) return;
    setIsDragging(false);

    // Calculate launching vector
    const dx = dragStart.x - dragCurrent.x;
    const dy = dragStart.y - dragCurrent.y;

    const strength = Math.min(Math.hypot(dx, dy) * 0.08, 14); // cap velocity
    const angle = Math.atan2(dy, dx);

    if (strength > 1.5) {
      arrowsRef.current.push({
        x: bowPos.x,
        y: bowPos.y,
        vx: Math.cos(angle) * strength,
        vy: Math.sin(angle) * strength,
        angle,
        active: true
      });

      setArrowsLeft(prev => prev - 1);
      playSynthNote(350, 0.1); // zip note
    }
  };

  const handleTouchStart = (e: React.TouchEvent<HTMLCanvasElement>) => {
    if (gameState !== "playing" || arrowsLeft <= 0) return;
    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const touch = e.touches[0];
    const clickX = ((touch.clientX - rect.left) / rect.width) * 500;
    const clickY = ((touch.clientY - rect.top) / rect.height) * 450;

    if (Math.hypot(clickX - bowPos.x, clickY - bowPos.y) < 80) {
      setIsDragging(true);
      setDragStart(bowPos);
      setDragCurrent({ x: clickX, y: clickY });
    }
  };

  const handleTouchMove = (e: React.TouchEvent<HTMLCanvasElement>) => {
    if (!isDragging) return;
    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const touch = e.touches[0];
    const currentX = ((touch.clientX - rect.left) / rect.width) * 500;
    const currentY = ((touch.clientY - rect.top) / rect.height) * 450;

    setDragCurrent({ x: currentX, y: currentY });
  };

  const handleTouchEnd = () => {
    handleMouseUp();
  };

  // Game Loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animId: number;

    const runLoop = () => {
      // Clear screen
      ctx.fillStyle = "#0c0a1c";
      ctx.fillRect(0, 0, 500, 450);

      // Celestial background
      ctx.fillStyle = "rgba(139, 92, 246, 0.12)";
      ctx.beginPath();
      ctx.arc(400, 225, 90, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = "rgba(139, 92, 246, 0.2)";
      ctx.beginPath();
      ctx.arc(400, 225, 140, 0, Math.PI * 2);
      ctx.stroke();

      if (gameState === "playing") {
        // 1. Move target orbit rotating around gravity center (400, 225)
        const target = targetOrbitRef.current;
        target.angle += target.speed;

        const targetX = 400 + Math.cos(target.angle) * target.radius;
        const targetY = 225 + Math.sin(target.angle) * target.radius;

        // Draw gravity core portal
        ctx.beginPath();
        ctx.arc(400, 225, 12, 0, Math.PI * 2);
        ctx.fillStyle = "#8b5cf6";
        ctx.shadowBlur = 8;
        ctx.shadowColor = "#8b5cf6";
        ctx.fill();
        ctx.shadowBlur = 0; // reset

        // Draw multiple target rings
        ctx.lineWidth = 3;
        ctx.strokeStyle = "rgba(220, 38, 38, 0.85)"; // Red ring
        ctx.beginPath();
        ctx.arc(targetX, targetY, 20, 0, Math.PI * 2);
        ctx.stroke();

        ctx.strokeStyle = "rgba(255, 255, 255, 0.95)"; // White ring
        ctx.beginPath();
        ctx.arc(targetX, targetY, 12, 0, Math.PI * 2);
        ctx.stroke();

        ctx.fillStyle = "rgba(234, 179, 8, 0.95)"; // Yellow tiny bullseye
        ctx.beginPath();
        ctx.arc(targetX, targetY, 5, 0, Math.PI * 2);
        ctx.fill();

        // 2. Move and Render arrow projectile sprites
        arrowsRef.current.forEach((arr, arrIndex) => {
          // Gravitational pull toward core
          const gravityDX = 400 - arr.x;
          const gravityDY = 225 - arr.y;
          const distToCore = Math.hypot(gravityDX, gravityDY);
          const pullForce = Math.min(650 / (distToCore * distToCore + 500), 0.3);

          // Apply forces: wind + core gravity
          arr.vx += windX + (gravityDX / distToCore) * pullForce;
          arr.vy += windY + (gravityDY / distToCore) * pullForce;

          arr.x += arr.vx;
          arr.y += arr.vy;
          arr.angle = Math.atan2(arr.vy, arr.vx);

          // Screen bound escape
          if (arr.x < 0 || arr.x > 500 || arr.y < 0 || arr.y > 450) {
            arr.active = false;
            arrowsRef.current.splice(arrIndex, 1);
            setRandomWind(); // shift wind after failure
            return;
          }

          // Render arrow
          ctx.save();
          ctx.translate(arr.x, arr.y);
          ctx.rotate(arr.angle);
          
          ctx.strokeStyle = "#ffffff";
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(-10, 0);
          ctx.lineTo(8, 0);
          ctx.stroke();

          // Arrow tail fletch
          ctx.fillStyle = "#ec4899";
          ctx.beginPath();
          ctx.moveTo(-10, -3);
          ctx.lineTo(-7, 0);
          ctx.lineTo(-10, 3);
          ctx.fill();

          ctx.restore();

          // Bullet tracking collision
          const activeCyberLens = user.inventoryItems?.find((it: any) => it.id === "cyber_lens");
          const isCyberLensActive = activeCyberLens && activeCyberLens.expiresAt && Date.now() < activeCyberLens.expiresAt;
          
          const maxHitRadius = isCyberLensActive ? 30 : 22;
          const bullseyeRadius = isCyberLensActive ? 10 : 6;
          const greatRadius = isCyberLensActive ? 18 : 13;

          const hitDist = Math.hypot(arr.x - targetX, arr.y - targetY);
          if (hitDist <= maxHitRadius) {
            // Hit detected! Calculate exact rating multiplier
            let pointsGained = 15;
            if (hitDist <= bullseyeRadius) {
              pointsGained = 100; // Perfect Bullseye!
              playSynthNote(880, 0.3);
              setTimeout(() => playSynthNote(1100, 0.25), 100);
              setStatusMsg(isCyberLensActive ? "👁️‍ GIGA CYBER-BULLSEYE! +1 STRZAŁA 👁️‍" : "🌟 BULLSEYE! BONUS: +1 STRZAŁA 🌟");
              setArrowsLeft(prev => prev + 1); // Extra gratis Arrow for precision play!
              unlockAchievement("cosmic-archer", "ca_bullseye");
            } else if (hitDist <= greatRadius) {
              pointsGained = 45;
              playSynthNote(660, 0.2);
              setStatusMsg(isCyberLensActive ? "👁️‍ CYBER-STRZAŁ! +45" : "ŚWIETNY STRZAŁ! +45");
            } else {
              playSynthNote(493.88, 0.15);
              setStatusMsg("Trafienie! +15");
            }

            setScore(p => p + pointsGained);
            setRandomWind(); // shift wind
            arrowsRef.current.splice(arrIndex, 1);
            setTimeout(() => setStatusMsg(""), 1200);
          }
        });

        // 3. Render Archer bow
        ctx.strokeStyle = "#8b5cf6";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(bowPos.x - 12, bowPos.y, 25, -Math.PI / 2.2, Math.PI / 2.2);
        ctx.stroke();

        // Bowstring
        ctx.strokeStyle = "rgba(255, 255, 255, 0.4)";
        ctx.lineWidth = 1;
        ctx.beginPath();
        if (isDragging) {
          ctx.moveTo(bowPos.x - 12, bowPos.y - 25);
          ctx.lineTo(dragCurrent.x, dragCurrent.y);
          ctx.lineTo(bowPos.x - 12, bowPos.y + 25);
        } else {
          ctx.moveTo(bowPos.x - 12, bowPos.y - 			25);
          ctx.lineTo(bowPos.x - 12, bowPos.y + 25);
        }
        ctx.stroke();

        // Launch projection dots if dragging
        if (isDragging) {
          const ldx = dragStart.x - dragCurrent.x;
          const ldy = dragStart.y - dragCurrent.y;
          const str = Math.min(Math.hypot(ldx, ldy) * 0.08, 14);
          const ang = Math.atan2(ldy, ldx);

          let simX = bowPos.x;
          let simY = bowPos.y;
          let simVX = Math.cos(ang) * str;
          let simVY = Math.sin(ang) * str;

          ctx.fillStyle = "rgba(236, 72, 153, 0.45)";
          for (let step = 0; step < 18; step++) {
            // Apply simulated gravity toward core 
            const sGDX = 400 - simX;
            const sGDY = 225 - simY;
            const sDist = Math.hypot(sGDX, sGDY);
            const sPull = Math.min(650 / (sDist * sDist + 500), 0.3);

            simVX += windX + (sGDX / sDist) * sPull;
            simVY += windY + (sGDY / sDist) * sPull;

            simX += simVX;
            simY += simVY;

            if (step % 2 === 0) {
              ctx.beginPath();
              ctx.arc(simX, simY, 2.5, 0, Math.PI * 2);
              ctx.fill();
            }
          }
        }
      } else {
        // Draw static intro or gameover overlay
        ctx.fillStyle = "rgba(255, 255, 255, 0.08)";
        ctx.textAlign = "center";
        
        ctx.font = "bold 24px sans-serif";
        ctx.fillStyle = "#ffffff";
        ctx.fillText("Kosmiczny Łucznik", 250, 160);

        ctx.font = "14px sans-serif";
        ctx.fillStyle = "#a78bfa";
        ctx.fillText("Przeciągnij myszką cięciwę łuku, aby wycelować,", 250, 205);
        ctx.fillText("puść, aby uwolnić strzałę na tory orbity grawitacyjnej.", 250, 225);

        if (gameState === "gameover") {
          ctx.fillStyle = "#ef4444";
          ctx.font = "bold 20px sans-serif";
          ctx.fillText("Seria zakończona!", 250, 280);

          ctx.fillStyle = "#10b981";
          ctx.font = "bold 18px sans-serif";
          ctx.fillText(`Twój Wynik finalny: ${score} pkt`, 250, 315);
        }
      }

      if (gameState === "playing") {
        animId = requestAnimationFrame(runLoop);
      }
    };

    if (gameState === "playing") {
      runLoop();
    } else {
      // Draw static first frame
      ctx.fillStyle = "#0c0a1c";
      ctx.fillRect(0, 0, 500, 450);
      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 24px sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("Kosmiczny Łucznik", 250, 160);
      ctx.font = "14px sans-serif";
      ctx.fillStyle = "#a78bfa";
      ctx.fillText("Kliknij i przeciągnij fioletowy łuk, aby zacząć!", 250, 200);
    }

    return () => {
      if (animId) cancelAnimationFrame(animId);
    };
  }, [gameState, isDragging, dragCurrent, windX, windY]);

  // Handle auto end when arrows empty
  useEffect(() => {
    if (gameState === "playing" && arrowsLeft === 0) {
      const waitT = setInterval(() => {
        if (arrowsRef.current.length === 0) {
          clearInterval(waitT);
          endGame();
        }
      }, 500);
      return () => clearInterval(waitT);
    }
  }, [gameState, arrowsLeft]);

  const startPlay = () => {
    arrowsRef.current = [];
    setScore(0);
    
    // Check if time_warper item is active
    const activeTimeWarper = user.inventoryItems?.find((it: any) => it.id === "time_warper");
    const isTimeWarperActive = activeTimeWarper && activeTimeWarper.expiresAt && Date.now() < activeTimeWarper.expiresAt;
    const initialArrows = isTimeWarperActive ? 13 : 10;

    setArrowsLeft(initialArrows);
    setRandomWind();
    setGameState("playing");
    playSynthNote(440, 0.15);
  };

  const endGame = () => {
    setGameState("gameover");
    submitScore("cosmic-archer", score);

    if (score >= 500) {
      unlockAchievement("cosmic-archer", "ca_master");
    }
  };

  return (
    <div id="cosmic-archer-game-container" className="flex flex-col lg:flex-row gap-6 p-4 bg-slate-900 border border-slate-800 rounded-2xl max-w-4xl mx-auto text-slate-100 shadow-xl overflow-hidden">
      <div className="flex-1 flex flex-col items-center">
        <div className="w-full flex justify-between items-center mb-4 px-2">
          <div className="flex items-center gap-3">
            <span className="px-3 py-1 bg-violet-500/10 border border-violet-400/20 text-violet-400 font-semibold text-xs rounded-full">
              Kosmiczny Łucznik
            </span>
            {statusMsg && (
              <span className="text-yellow-400 font-extrabold text-sm animate-bounce">
                {statusMsg}
              </span>
            )}
          </div>
          <div className="flex gap-4 text-xs font-mono">
            <div>
              Strzały: <span className="text-violet-400 font-bold">{arrowsLeft} szt</span>
            </div>
            <div>
              Wynik: <span className="text-emerald-400 font-bold">{score} pkt</span>
            </div>
          </div>
        </div>

        <div className="relative border border-slate-700 rounded-xl overflow-hidden bg-slate-950">
          <canvas
            ref={canvasRef}
            id="cosmic-archer-canvas"
            width={500}
            height={450}
            className="block max-w-full cursor-grab active:cursor-grabbing touch-none"
            onMouseDown={handleMouseDown}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
            onTouchStart={handleTouchStart}
            onTouchMove={handleTouchMove}
            onTouchEnd={handleTouchEnd}
          />

          {gameState !== "playing" && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-950/85 backdrop-blur-sm p-6 text-center">
              <h3 className="text-2xl font-bold tracking-tight mb-2">
                {gameState === "idle" ? "Opanuj Grawitację Kosmiczną!" : "Rundy Zakończone!"}
              </h3>
              <p className="text-xs text-slate-400 max-w-xs mb-6">
                Zaburzenia orbity ściągają pociski do środka, a wiatr spycha je w dół. Polujesz na mistrza fizyki?
              </p>
              
              {gameState === "idle" ? (
                <div className="flex gap-3">
                  <button
                    id="btn-start-archer"
                    onClick={startPlay}
                    className="px-5 py-2.5 bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:from-violet-500 hover:to-fuchsia-500 active:scale-95 transition-all text-white text-xs font-semibold rounded-xl flex items-center gap-2 shadow-lg shadow-violet-500/25 cursor-pointer"
                  >
                    <Play size={14} /> Napnij Cięciwę
                  </button>
                  <button
                    id="btn-how-to-archer"
                    onClick={() => setShowHowToPlay(true)}
                    className="px-5 py-2.5 bg-slate-800 hover:bg-slate-755 active:scale-95 transition-all text-slate-300 text-xs font-semibold rounded-xl flex items-center gap-1.5 border border-slate-700/60 cursor-pointer"
                  >
                    Jak grać?
                  </button>
                </div>
              ) : (
                <div className="flex flex-col sm:flex-row gap-3">
                  <button
                    id="btn-restart-archer"
                    onClick={startPlay}
                    className="px-5 py-2.5 bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:from-violet-500 hover:to-fuchsia-500 active:scale-95 transition-all text-white text-xs font-semibold rounded-xl flex items-center gap-2 shadow-lg cursor-pointer"
                  >
                    <RotateCcw size={14} /> Rozpocznij Ponownie
                  </button>
                  <button
                    id="btn-share-archer"
                    onClick={handleShareScore}
                    className="px-5 py-2.5 bg-slate-800 hover:bg-slate-705 active:scale-95 border border-slate-700 text-slate-300 transition-all text-xs font-semibold rounded-xl flex items-center gap-1.5 cursor-pointer"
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
                  🏹 Przewodnik: Jak grać w Kosmicznego Łucznika?
                </h4>
                <div className="space-y-3.5 text-xs text-slate-300">
                  <div className="flex gap-3">
                    <span className="w-5 h-5 bg-violet-500/10 text-violet-400 rounded-full flex items-center justify-center font-bold text-[10px] shrink-0">1</span>
                    <p><strong>Naciąganie:</strong> Kliknij i przytrzymaj myszkę blisko łuku po lewej stronie ekranu. Przeciągnij kursor do tyłu i w dół, aby wyznaczyć optymalną trajektorię i moc strzału!</p>
                  </div>
                  <div className="flex gap-3">
                    <span className="w-5 h-5 bg-violet-500/10 text-violet-400 rounded-full flex items-center justify-center font-bold text-[10px] shrink-0">2</span>
                    <p><strong>Kosmiczna Grawitacja:</strong> Pamiętaj, że centralna tarcza wytwarza silne pole grawitacyjne. Strzała przelatująca blisko środka zmieni trajektorię - naucz się to wykorzystywać.</p>
                  </div>
                  <div className="flex gap-3">
                    <span className="w-5 h-5 bg-violet-500/10 text-violet-400 rounded-full flex items-center justify-center font-bold text-[10px] shrink-0">3</span>
                    <p><strong>System Wiatru:</strong> Po prawej stronie w panelu widzisz sensor wiatrów słonecznych. Uwzględniaj ich siłę i kierunek przy napinaniu cięciwy!</p>
                  </div>
                </div>
                <button
                  onClick={() => setShowHowToPlay(false)}
                  className="mt-6 w-full py-2.5 bg-violet-600 hover:bg-violet-500 transition-all font-semibold rounded-xl text-xs text-white cursor-pointer shadow-lg shadow-violet-600/15"
                >
                  Szybka kalibracja - Graj!
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="w-full lg:w-64 flex flex-col justify-between border-t lg:border-t-0 lg:border-l border-slate-800 p-4 lg:pl-6 bg-slate-900">
        <div>
          <h4 className="font-bold text-sm text-slate-300 mb-4 flex items-center gap-2">
            <Wind className="text-pink-400" size={16} /> Fizyka & Anomalie:
          </h4>
          <ul className="space-y-3 text-xs text-slate-400">
            <li className="flex gap-2">
              <span className="text-violet-400">•</span>
              Środkowy purpurowy punkt posiada ogromne pole grawitacyjne. Strzały mijające go zbyt blisko zostaną gwałtownie przyciągnięte!
            </li>
            <li className="flex gap-2">
              <span className="text-pink-400">•</span>
              Im dalej przeciągniesz cięciwę wstecz, tym większa prędkość początkowa na tarczy.
            </li>
          </ul>

          <div className="mt-6 bg-slate-950 p-4 rounded-xl border border-slate-800">
            <div className="text-xs font-semibold text-slate-300 mb-2 flex items-center gap-1.5">
              <Navigation size={12} className="text-pink-400 animate-pulse" />
              Sensor Kosmicznego Wiatru:
            </div>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 border border-slate-800 bg-slate-900 rounded-full relative flex items-center justify-center">
                <div
                  className="w-1.5 h-6 bg-pink-500 rounded-full transition-transform duration-300 origin-center"
                  style={{
                    transform: `rotate(${Math.atan2(windY, windX) + Math.PI / 2}rad) scaleY(${Math.min(Math.hypot(windX, windY) * 12, 1.5)})`
                  }}
                />
              </div>
              <div className="text-[10px] font-mono text-slate-500">
                Wiatr X: <span className="text-slate-300">{(windX * 100).toFixed(0)}</span> <br />
                Wiatr Y: <span className="text-slate-300">{(windY * 100).toFixed(0)}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-8 border-t border-slate-800 pt-4 text-center">
          <div className="text-[10px] text-slate-500 leading-normal">
            Stosujemy system fizyki kosmicznej silnika barycentrycznego z dokładnością sub-pikseli.
          </div>
        </div>
      </div>
    </div>
  );
};
