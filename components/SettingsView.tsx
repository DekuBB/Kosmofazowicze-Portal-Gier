"use client";

import React, { useState } from "react";
import { useGamePlatform } from "../context/GamePlatformContext";
import { Sliders, Settings, Languages, MessageSquare, ShieldCheck, User, Check, Edit2 } from "lucide-react";
import { motion } from "motion/react";

export const SettingsView: React.FC = () => {
  const { user, updateUsername, language, setLanguage } = useGamePlatform();
  const [usernameInput, setUsernameInput] = useState<string>(user.username || "");
  const [nickSuccess, setNickSuccess] = useState<string>("");
  const [nickError, setNickError] = useState<string>("");

  const t = {
    PL: {
      title: "Centrum Konfiguracji Profilu i Opcji",
      subtitle: "Zarządzaj swoją tożsamością onchain, przełączaj języki i uzyskaj natychmiastowe wsparcie u deweloperów Kosmo Games.",
      langLabel: "Język Aplikacji / Translation :",
      contactLabel: "Oficjalny Kontakt Deweloperski",
      supportDesc: "Skontaktuj się bezpośrednio z architektami Kosmo Games w celu zgłoszenia opinii, propozycji współpracy lub zgłoszenia bugów:",
      tgLink: "Telegram deweloperski : @DekuB_b",
      tgTitle: "TG SUPPORT",
      profileTitle: "Kreator Tożsamości Gracza",
      profileDesc: "Twój unikalny pseudonim będzie wyświetlany we wszystkich publicznych tabelach wyników oraz w sekcjach opinii onchain.",
      placeholder: "Wpisz nowy pseudonim gracza...",
      updateBtn: "Zapisz nowy alias 💾",
      safetyNotice: "Wszystkie Twoje osiągnięcia i stan konta $KSM zostaną bezproblemowo przypisane do nowo utworzonej tożsamości."
    },
    EN: {
      title: "Profile Configurations & Operations Center",
      subtitle: "Manage your onchain gamer identity, pick preferred application languages, and read direct developer support links.",
      langLabel: "Application Language:",
      contactLabel: "Official Developer Contacts",
      supportDesc: "Reach out to the Kosmo Games engineering team directly for feedback, partnerships, or immediate bug resolution:",
      tgLink: "Telegram: @DekuB_b",
      tgTitle: "TG SUPPORT",
      profileTitle: "Gamer Tag Identity Builder",
      profileDesc: "Your unique username alias is broadcasted globally across the dynamic score boards and real-time game reviews.",
      placeholder: "Enter new username...",
      updateBtn: "Save New Alias 💾",
      safetyNotice: "All unlocked achievements, stats, and $KSM balances remain associated with this local user identity."
    }
  }[language || "PL"];

  const handleUpdateNickname = async (e: React.FormEvent) => {
    e.preventDefault();
    setNickError("");
    setNickSuccess("");

    if (!usernameInput.trim()) {
      setNickError(language === "PL" ? "Pseudonim nie może być pusty!" : "Username cannot be empty!");
      return;
    }

    if (usernameInput.trim().length < 3) {
      setNickError(language === "PL" ? "Pseudonim musi mieć co najmniej 3 znaki!" : "Username must have at least 3 characters!");
      return;
    }

    const success = await updateUsername(usernameInput.trim());
    if (success) {
      setNickSuccess(language === "PL" ? "Pseudonim pomyślnie zaktualizowany!" : "Username updated successfully!");
    } else {
      setNickError(language === "PL" ? "Błąd przy zmianie nazwy. Spróbuj ponownie." : "Error modifying username. Try again.");
    }
  };

  return (
    <div id="settings-view-wrapper" className="grid grid-cols-1 md:grid-cols-2 gap-6 text-left">
      {/* Col 1: Change Username (Gamer Tag Creator) */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 md:p-8 space-y-4">
        <div className="flex items-center gap-2 border-l-2 border-indigo-500 pl-3">
          <User className="text-indigo-400" size={16} />
          <h4 className="text-sm font-bold text-white uppercase tracking-wider">{t.profileTitle}</h4>
        </div>
        <p className="text-xs text-slate-400 leading-relaxed">{t.profileDesc}</p>

        <form onSubmit={handleUpdateNickname} className="space-y-4">
          <div className="space-y-1.5">
            <input
              type="text"
              placeholder={t.placeholder}
              value={usernameInput}
              onChange={(e) => setUsernameInput(e.target.value)}
              maxLength={25}
              className="w-full bg-slate-950 border border-slate-800 hover:border-slate-755 focus:border-indigo-505 focus:outline-none focus:ring-1 focus:ring-indigo-500 text-slate-100 placeholder-slate-600 px-4 py-3 rounded-2xl text-xs font-mono font-bold"
            />
          </div>

          {/* Feedback labels */}
          {nickError && (
            <p className="text-[11px] text-rose-400 font-bold leading-normal">{nickError}</p>
          )}

          {nickSuccess && (
            <p className="text-[11px] text-emerald-400 font-bold leading-normal flex items-center gap-1">
              <Check size={12} /> {nickSuccess}
            </p>
          )}

          <button
            type="submit"
            className="w-full bg-indigo-600 hover:bg-indigo-500 text-white text-[11px] font-bold uppercase tracking-wider py-3.5 px-4 rounded-2xl transition-all cursor-pointer active:scale-[0.99]"
          >
            {t.updateBtn}
          </button>
        </form>

        <div className="bg-slate-950 p-3 rounded-xl border border-slate-850 flex gap-2 items-start mt-4">
          <ShieldCheck className="text-emerald-500 shrink-0 mt-0.5" size={13} />
          <p className="text-[10px] text-slate-500 leading-normal">{t.safetyNotice}</p>
        </div>
      </div>

      {/* Col 2: Language & Technical Support info */}
      <div className="space-y-6">
        {/* Language selector box */}
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 md:p-8 space-y-4">
          <div className="flex items-center gap-2 border-l-2 border-pink-500 pl-3">
            <Languages className="text-pink-400" size={16} />
            <h4 className="text-sm font-bold text-white uppercase tracking-wider">{t.langLabel}</h4>
          </div>

          <div className="flex gap-3">
            <button
              onClick={() => setLanguage("PL")}
              className={`flex-1 flex items-center justify-center gap-2 py-3 px-4 rounded-2xl border font-bold text-xs cursor-pointer transition-all ${
                language === "PL"
                  ? "bg-slate-950 border-pink-500 text-white shadow-md ring-1 ring-pink-500/10"
                  : "bg-slate-950/40 border-slate-800 text-slate-400 hover:text-slate-200"
              }`}
            >
              <span className="text-lg">🇵🇱</span> Polski (Polish)
            </button>

            <button
              onClick={() => setLanguage("EN")}
              className={`flex-1 flex items-center justify-center gap-2 py-3 px-4 rounded-2xl border font-bold text-xs cursor-pointer transition-all ${
                language === "EN"
                  ? "bg-slate-950 border-pink-505 text-white shadow-md ring-1 ring-pink-500/10"
                  : "bg-slate-950/45 border-slate-800 text-slate-400 hover:text-slate-200"
              }`}
            >
              <span className="text-lg">🇬🇧</span> English
            </button>
          </div>
        </div>

        {/* Technical help section */}
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 md:p-8 space-y-4">
          <div className="flex items-center gap-2 border-l-2 border-yellow-500 pl-3">
            <MessageSquare className="text-yellow-400" size={16} />
            <h4 className="text-sm font-bold text-white uppercase tracking-wider">{t.contactLabel}</h4>
          </div>
          <p className="text-xs text-slate-400 leading-relaxed">{t.supportDesc}</p>

          <div className="bg-slate-955/60 border border-slate-850 p-3.5 rounded-2xl flex items-center justify-between text-xs">
            <span className="font-mono text-slate-450">{t.tgLink}</span>
            <a
              href="https://t.me/DekuB_b"
              target="_blank"
              rel="noopener noreferrer"
              className="bg-sky-600 hover:bg-sky-500 text-white font-mono font-bold text-[9px] uppercase px-3 py-1.5 rounded-xl transition-all"
            >
              {t.tgTitle}
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SettingsView;
