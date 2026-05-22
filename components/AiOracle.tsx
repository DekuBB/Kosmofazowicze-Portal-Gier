'use client';

import React, { useState, useRef, useEffect } from "react";
import { MessageSquare, Send, Bot, Terminal, ShieldAlert, Sparkles, Orbit } from "lucide-react";

interface Message {
  role: "user" | "assistant";
  content: string;
}

export const AiOracle: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "assistant",
      content: "Siema Mordo! 🛰️ Jestem Wyrocznią Kosmofazowiczów, nadaję prosto z orbity Base L2. Masz ochotę na dobrą kosmiczną fazę czy potrzebujesz rady o kodowaniu smart kontraktów lub trików jak wymiatać w Stone Balloon i Clickerze? Pal śmiało, blok czeka co sekundę!"
    }
  ]);

  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const chatEndRef = useRef<HTMLDivElement | null>(null);

  // Auto scroll
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading]);

  const handleSend = async (textToSend: string) => {
    const trimmed = textToSend.trim();
    if (!trimmed || isLoading) return;

    const userMsg: Message = { role: "user", content: trimmed };
    const updatedMessages = [...messages, userMsg];
    
    setMessages(updatedMessages);
    setInput("");
    setIsLoading(true);

    try {
      // Send chat history and current prompt to server-side route
      const response = await fetch("/app/../api/gemini/chat", { // maps reliably to /api/gemini/chat
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: trimmed,
          chatHistory: messages.slice(-5) // Send last 5 statements for context
        })
      });

      const data = await response.json();
      const answer = data.text || "Błąd połączenia z nadajnikiem orbitalnym L2.";

      setMessages(prev => [...prev, { role: "assistant", content: answer }]);
    } catch (error) {
      console.error(error);
      setMessages(prev => [...prev, { role: "assistant", content: "Sorki Mordo, orbitalny szum zagiął sygnał radiowy. Spróbuj jeszcze raz zatwierdzić transakcję!" }]);
    } finally {
      setIsLoading(false);
    }
  };

  const quickPrompts = [
    "Jak zarobić najwięcej KosmoMonet ($KSM)?",
    "Podaj mi cheat-code na lepszą jazdę w Stone Balloon!",
    "Co to jest ta sieć Base i dlaczego latamy onchain?",
    "Opowiedz mi śmieszny kosmiczny żart o gazie (gas fee)!"
  ];

  // Helper function to format basic markdown lists and bold text with spacing
  const formatText = (text: string) => {
    const lines = text.split("\n");
    return lines.map((line, i) => {
      let content = line;
      
      // Parse list bullets
      const isBullet = line.trim().startsWith("- ") || line.trim().startsWith("* ");
      if (isBullet) {
        content = content.replace(/^[-*]\s*/, "• ");
      }

      // Quick regex format bold **some text**
      const boldParts = content.split(/\*\*(.*?)\*\*/g);
      const textNode = boldParts.map((part, index) => {
        if (index % 2 === 1) {
          return <strong key={index} className="text-cyan-300 font-bold">{part}</strong>;
        }
        return part;
      });

      return (
        <p key={i} className={`mb-1.5 leading-relaxed text-slate-200 text-xs sm:text-sm font-sans ${isBullet ? "pl-4 text-cyan-100" : ""}`}>
          {textNode}
        </p>
      );
    });
  };

  return (
    <section className="bg-[#0a0a0a] p-5 rounded-3xl border border-white/10 shadow-xl max-w-4xl mx-auto w-full select-none text-left flex flex-col md:flex-row gap-6 items-stretch">
      
      {/* Dynamic Terminal instructions information sheet */}
      <div className="w-full md:w-64 bg-[#111111] rounded-2xl p-4 border border-white/10 flex flex-col justify-between shrink-0">
        <div>
          <div className="flex items-center gap-2 mb-3 border-b border-white/10 pb-2 text-cyan-400">
            <Terminal className="h-4.5 w-4.5 animate-pulse" />
            <h4 className="text-xs font-mono font-black uppercase tracking-wider">DIAGNOSTKA_WYROCZNI</h4>
          </div>
          <p className="text-[11px] text-gray-400 leading-relaxed font-sans mb-4">
            Orbitalny moduł AI połączony z siecią neuronową Gemini 3.5. Analizuje sprawność gry, obniża opłaty gazu (gas fee) i opowiada kosmiczne opowieści.
          </p>
          <span className="p-0.5 px-2 bg-cyan-950/50 border border-cyan-500/20 text-[9px] font-mono text-cyan-300 rounded block mb-2 w-max leading-none">STATUS: LIVE</span>
          <span className="p-0.5 px-2 bg-purple-950/50 border border-purple-500/20 text-[9px] font-mono text-purple-300 rounded block w-max leading-none">BANDWIDTH: 100 G/s L2</span>
        </div>

        {/* Action quick chips prompts */}
        <div className="mt-6">
          <span className="text-[10px] text-slate-500 font-mono font-bold uppercase block mb-2">Zapytaj Wyrocznię:</span>
          <div className="flex flex-wrap md:flex-col gap-1.5 md:gap-2">
            {quickPrompts.map((p, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => handleSend(p)}
                disabled={isLoading}
                className="text-[10px] sm:text-xs text-left text-gray-400 hover:text-cyan-300 bg-[#050505] hover:bg-[#0a0a0a] border border-white/10 p-2 rounded-xl transition-all font-mono leading-snug cursor-pointer disabled:opacity-50"
              >
                🛰️ {p}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Main chat terminal logs */}
      <div className="flex-1 bg-[#111111] rounded-2xl border border-white/10 p-4 flex flex-col justify-between aspect-[1/1.2] md:aspect-auto md:min-h-[460px]">
        {/* Messages feed */}
        <div className="flex-1 overflow-y-auto space-y-4 mb-4 pr-1 max-h-[360px]">
          {messages.map((m, i) => {
            const isBot = m.role === "assistant";
            return (
              <div key={i} className={`flex gap-3 items-start ${isBot ? "" : "flex-row-reverse"}`}>
                
                {/* Logo Sphere icon */}
                <div className={`h-8 w-8 rounded-lg flex items-center justify-center shrink-0 ${isBot ? "bg-cyan-950 text-cyan-400 border border-cyan-500/25" : "bg-purple-950 text-purple-400 border border-purple-500/25"}`}>
                  {isBot ? <Bot className="h-4.5 w-4.5" /> : <Orbit className="h-4.5 w-4.5" />}
                </div>

                <div className={`p-3 rounded-2xl border max-w-[80%] text-left ${isBot ? "bg-[#050505] border-white/10 text-gray-200" : "bg-cyan-950/30 border-cyan-500/10 text-cyan-100"}`}>
                  {isBot ? (
                    <div>{formatText(m.content)}</div>
                  ) : (
                    <p className="text-xs sm:text-xs font-mono">{m.content}</p>
                  )}
                </div>

              </div>
            );
          })}

          {/* Assistant loader block */}
          {isLoading && (
            <div className="flex gap-3 items-start">
              <div className="h-8 w-8 rounded-lg bg-cyan-950 text-cyan-400 border border-cyan-500/25 flex items-center justify-center animate-spin">
                ☄️
              </div>
              <div className="p-3 bg-slate-900/30 border border-white/5 rounded-2xl flex items-center gap-1.5">
                <span className="text-xs text-cyan-400 animate-pulse font-mono">
                  Skanowanie fal onchain L2...
                </span>
              </div>
            </div>
          )}
          <div ref={chatEndRef} />
        </div>

        {/* Inputs prompt form fields */}
        <div className="border-t border-white/10 pt-3">
          <form
            onSubmit={e => {
              e.preventDefault();
              handleSend(input);
            }}
            className="flex gap-2"
          >
            <input
              type="text"
              placeholder="Napisz do Wyroczni... (np. mordo daj radę do clickera)"
              value={input}
              onChange={e => setInput(e.target.value)}
              disabled={isLoading}
              className="flex-1 bg-[#050505] border border-white/10 rounded-xl px-3 py-2 text-xs sm:text-sm text-white focus:outline-none focus:border-cyan-400 font-mono"
            />
            <button
              type="submit"
              disabled={isLoading || !input.trim()}
              className={`p-2 px-4 rounded-xl flex items-center justify-center transition-colors cursor-pointer ${
                input.trim()
                  ? "bg-white hover:bg-cyan-400 text-black font-extrabold"
                  : "bg-white/5 text-gray-500 cursor-not-allowed"
              }`}
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
        </div>

      </div>

    </section>
  );
};
