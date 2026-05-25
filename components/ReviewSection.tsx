"use client";

import React, { useState } from "react";
import { useGamePlatform } from "../context/GamePlatformContext";
import { GAMES } from "../lib/gamesData";
import { MessageSquare, Star, Send, ShieldCheck } from "lucide-react";

export const ReviewSection: React.FC = () => {
  const { reviews, submitReview, user } = useGamePlatform();
  const [activeSlug, setActiveSlug] = useState<string>("stone-balloon");

  const [rating, setRating] = useState<number>(5);
  const [reviewText, setReviewText] = useState<string>("");
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>("");

  const currentReviews = reviews[activeSlug] || [];

  const filteredReviews = currentReviews.filter(r => 
    r.username.toLowerCase().includes(searchQuery.toLowerCase()) ||
    r.text.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handlePostReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewText.trim()) return;

    setSubmitting(true);
    await new Promise((resolve) => setTimeout(resolve, 300)); // smooth visual wait
    submitReview(activeSlug, rating, reviewText);
    setReviewText("");
    setRating(5);
    setSubmitting(false);
  };

  return (
    <div id="review-section-container" className="bg-slate-900 border border-slate-800 rounded-3xl p-6 md:p-8">
      
      {/* Header and Selecting Selector */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <div>
          <h3 className="text-xl font-extrabold tracking-tight text-white flex items-center gap-2">
            <MessageSquare className="text-indigo-400" size={20} /> Recenzje Społeczności (Reviews)
          </h3>
          <p className="text-xs text-slate-400 mt-1">
            Zostaw opinię dla deweloperów i pomagaj kształtować ekosystem onchain gier.
          </p>
        </div>

        <div className="flex flex-wrap gap-1 bg-slate-950 p-1.5 rounded-2xl border border-slate-800/80">
          {GAMES.map(g => (
            <button
              key={g.slug}
              onClick={() => setActiveSlug(g.slug)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                activeSlug === g.slug 
                  ? "bg-slate-800 text-white shadow-sm" 
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              {g.name.split(" (")[0]}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Write a comment form */}
        <div className="bg-slate-950 border border-slate-800 rounded-2xl p-5 h-full">
          <h4 className="font-bold text-xs text-slate-300 mb-4 flex items-center gap-2 uppercase tracking-wide">
            Dodaj Recenzję:
          </h4>

          <form onSubmit={handlePostReview} className="space-y-4">
            
            {/* Interactive Stars Selector */}
            <div>
              <label className="block text-[10px] text-slate-500 font-mono mb-1.5">OCENA:</label>
              <div className="flex gap-1.5">
                {[1, 2, 3, 4, 5].map(starNum => (
                  <button
                    key={starNum}
                    type="button"
                    onClick={() => setRating(starNum)}
                    className="p-1 cursor-pointer transition-all hover:scale-110"
                  >
                    <Star
                      className={`w-6 h-6 ${
                        starNum <= rating 
                          ? "text-yellow-400 fill-yellow-400" 
                          : "text-slate-700 hover:text-slate-600"
                      }`}
                    />
                  </button>
                ))}
              </div>
            </div>

            {/* Content Textarea */}
            <div>
              <label className="block text-[10px] text-slate-500 font-mono mb-1.5">TREŚĆ OPINII:</label>
              <textarea
                value={reviewText}
                onChange={(e) => setReviewText(e.target.value)}
                maxLength={450}
                required
                rows={4}
                placeholder="Rzuciło mnie na kolana! System fizyki..."
                className="w-full bg-slate-900 border border-slate-800 rounded-xl p-3 text-xs md:text-sm text-slate-200 focus:outline-none focus:border-indigo-500 transition-all resize-none placeholder:text-slate-600"
              />
            </div>

            {/* Validation warning */}
            <div className="flex items-center gap-1.5 text-[9px] text-slate-500 leading-tight">
              <ShieldCheck className="text-indigo-400 shrink-0" size={12} />
              Podpis zostanie automatycznie zweryfikowany z autoryzacją sesji profilu gracza.
            </div>

            <button
              id="btn-submit-review"
              type="submit"
              disabled={submitting || !reviewText.trim()}
              className="w-full py-2 px-4 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 transition-all text-white max-lg:text-xs font-semibold rounded-xl flex items-center justify-center gap-2 cursor-pointer shadow-lg shadow-indigo-600/10"
            >
              <Send size={14} />
              {submitting ? "Księgowanie..." : "Wyślij Recenzję"}
            </button>
          </form>
        </div>

        {/* Community List feeds */}
        <div className="lg:col-span-2 flex flex-col gap-3">
          {/* SEARCH BAR */}
          <div className="relative">
            <input
              type="text"
              placeholder="🔍 Szukaj opinii lub autorów w czasie rzeczywistym..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-slate-200 focus:outline-none focus:border-indigo-500 transition-all placeholder:text-slate-600 font-sans shadow-sm"
            />
            {searchQuery && (
              <button 
                onClick={() => setSearchQuery("")}
                className="absolute right-3 top-2.5 text-slate-500 hover:text-slate-300 text-xs font-mono"
              >
                wyczyść
              </button>
            )}
          </div>

          <div className="space-y-3 h-[278px] overflow-y-auto pr-2 bg-slate-950/20 rounded-2xl p-4 border border-slate-800/40">
            {filteredReviews.length === 0 ? (
              <div className="text-center py-12 flex flex-col items-center justify-center text-slate-500 h-full">
                <MessageSquare size={28} className="text-slate-700 mb-2 animate-pulse" />
                <p className="text-xs font-mono">Brak dopasowanych wpisów.</p>
                <p className="text-[10px] text-slate-600 mt-1">Spróbuj wpisać inne słowa kluczowe lub zostaw pierwszą recenzję!</p>
              </div>
            ) : (
              filteredReviews.map(r => (
                <div key={r.id} className="p-4 bg-slate-950 border border-slate-800/80 rounded-xl flex flex-col gap-2">
                <div className="w-full flex justify-between items-center text-xs">
                  <div className="flex items-center gap-1.5 font-bold text-slate-200">
                    <span>{r.username}</span>
                    {r.isWeb3 && (
                      <span className="text-[8px] bg-blue-500/10 border border-blue-500/15 px-1 rounded text-sky-400 font-semibold font-mono uppercase">
                        Web3
                      </span>
                    )}
                  </div>
                  
                  <div className="flex gap-0.5">
                    {Array.from({ length: 5 }).map((_, sIdx) => (
                      <Star
                        key={sIdx}
                        className={`w-3 h-3 ${
                          sIdx < r.rating 
                            ? "text-yellow-400 fill-yellow-400" 
                            : "text-slate-800"
                        }`}
                      />
                    ))}
                  </div>
                </div>

                <p className="text-xs text-slate-400 leading-relaxed italic pr-2">
                  &ldquo;{r.text}&rdquo;
                </p>

                <div className="w-full text-[9px] text-right text-slate-600 font-mono">
                  Zapisano: {r.date}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  </div>
  );
};
export default ReviewSection;
