'use client';

import React, { useState } from "react";
import { useGamePlatform, ReviewEntry } from "../context/GamePlatformContext";
import { MessageSquare, Star, Send, ShieldCheck, Smile } from "lucide-react";

interface ReviewSectionProps {
  gameSlug: string;
}

export const ReviewSection: React.FC<ReviewSectionProps> = ({ gameSlug }) => {
  const { user, reviews, addReview } = useGamePlatform();
  const [rating, setRating] = useState(5);
  const [reviewText, setReviewText] = useState("");
  const [success, setSuccess] = useState(false);

  const gameReviews: ReviewEntry[] = reviews[gameSlug] || [];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = reviewText.trim();
    if (!trimmed) return;

    addReview(gameSlug, rating, trimmed);
    setReviewText("");
    setRating(5);
    setSuccess(true);
    setTimeout(() => setSuccess(false), 2000);
  };

  return (
    <div className="bg-[#0a0a0a] rounded-2xl border border-white/10 p-5 mt-6 text-left select-none">
      
      <div className="border-b border-white/10 pb-3 mb-4 flex items-center gap-1.5 text-white">
        <MessageSquare className="h-4.5 w-4.5 text-cyan-400" />
        <h4 className="text-sm font-black italic tracking-tight uppercase">Opinie i Komentarze ({gameReviews.length})</h4>
      </div>

      {/* Review Formulation Input */}
      {user.isLoggedIn ? (
        <form onSubmit={handleSubmit} className="mb-6 bg-[#050505] p-3.5 rounded-xl border border-white/10">
          <p className="text-[11px] text-gray-400 font-mono mb-2 uppercase font-bold tracking-wider">Dodaj swoją kosmiczną opinię:</p>
          
          {/* Star selector buttons */}
          <div className="flex gap-1 mb-3 items-center">
            <span className="text-[10px] text-gray-500 font-sans mr-1">Ocena gry:</span>
            {[1, 2, 3, 4, 5].map(starNum => (
              <button
                key={starNum}
                type="button"
                onClick={() => setRating(starNum)}
                className="transition-transform active:scale-95 cursor-pointer"
              >
                <Star
                  className={`h-4.5 w-4.5 ${
                    starNum <= rating ? "text-yellow-400 fill-yellow-400" : "text-gray-600"
                  }`}
                />
              </button>
            ))}
          </div>

          <div className="flex gap-2">
            <input
              type="text"
              required
              placeholder="Napisz co o tym sądzisz mordo... (np. Mega fizyka!)"
              value={reviewText}
              onChange={e => setReviewText(e.target.value)}
              className="flex-1 bg-[#050505] border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-cyan-400 font-mono"
            />
            <button
              type="submit"
              className="py-1.5 px-4 bg-white hover:bg-cyan-400 text-black rounded-xl font-black text-xs uppercase tracking-wider transition-all cursor-pointer flex items-center gap-1 leading-none font-extrabold"
            >
              <Send className="h-3 w-3" /> Puść w eter
            </button>
          </div>

          {success && (
            <p className="text-[10px] text-emerald-400 font-mono tracking-tight mt-1.5 flex items-center gap-1">
              <Smile className="h-3 w-3" /> Pomyślnie dodano opinię onchain!
            </p>
          )}
        </form>
      ) : (
        <div className="p-4 bg-[#050505] border border-dashed border-white/10 rounded-xl text-center mb-6 font-mono text-[11px] text-gray-500">
          *Połącz swoje kosmiczne konto, aby brać udział w dyskusjach pod grami.*
        </div>
      )}

      {/* Reviews feed mapped listing */}
      <div className="space-y-3 max-h-[280px] overflow-y-auto pr-1">
        {gameReviews.map(r => (
          <div key={r.id} className="p-3 bg-[#050505] border border-white/10 rounded-xl hover:border-cyan-400/20 transition-colors">
            <div className="flex justify-between items-baseline mb-1">
              <span className="text-xs font-black font-mono text-cyan-300 truncate max-w-40">{r.username}</span>
              <span className="text-[10px] text-gray-500 font-mono shrink-0">{r.date}</span>
            </div>

            {/* Render stars row */}
            <div className="flex gap-0.5 mb-1.5 items-center">
              {Array.from({ length: r.rating }).map((_, stIdx) => (
                <Star key={stIdx} className="h-3 w-3 text-yellow-500 fill-yellow-500 shrink-0" />
              ))}
              {Array.from({ length: 5 - r.rating }).map((_, stIdx) => (
                <Star key={stIdx} className="h-3 w-3 text-gray-700 shrink-0" />
              ))}

              {r.isWeb3 && (
                <span className="ml-1.5 text-[8px] font-mono text-emerald-400 flex items-center gap-0.5 leading-none bg-emerald-900/10 p-0.5 px-1 rounded border border-emerald-500/15">
                  <ShieldCheck className="h-2.5 w-2.5 inline" /> smart wallet verified
                </span>
              )}
            </div>

            <p className="text-xs text-slate-300 leading-relaxed font-sans">{r.text}</p>
          </div>
        ))}
      </div>

    </div>
  );
};
