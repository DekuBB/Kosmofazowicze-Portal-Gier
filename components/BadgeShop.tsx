"use client";

import React, { useState } from "react";
import { useGamePlatform, BADGE_DEFINITIONS } from "../context/GamePlatformContext";
import { motion, AnimatePresence } from "motion/react";
import { 
  Award, 
  Coins, 
  Gift,
  HelpCircle,
  Sparkles,
  ShoppingBag,
  ShieldAlert,
  Check
} from "lucide-react";

export const BadgeShop: React.FC = () => {
  const { 
    user, 
    purchaseBadge, 
    purchaseInventoryItem, 
    language 
  } = useGamePlatform();

  const [activeSubTab, setActiveSubTab] = useState<"badges_shop" | "items_shop">("badges_shop");
  const [successMsg, setSuccessMsg] = useState<string>("");
  const [errorMsg, setErrorMsg] = useState<string>("");

  const t = {
    PL: {
      title: "Kosmiczny Sklep RPG",
      subtitle: "Nabywaj rzadkie odznaki orbitowe oraz unikalne magiczne czary i przedmioty. Wszystkie boosty zostały zbalansowane, aby walka o $KSM była wymagająca!",
      badgesShopTab: "Odznaki Orbitowe (Wzmocnienia)",
      itemsShopTab: "Przedmioty i Czary",
      buyBtn: "Kup za",
      alreadyOwned: "Już Posiadasz",
      insufficient: "Za mało $KSM!",
      itemBuySuccess: "Pomyślnie zakupiono: ",
      badgeBuySuccess: "Odblokowano nową odznakę do Ekwipunku: ",
      helpText: "Zakupione odznaki i przedmioty trafiają do Twojego osobistego Ekwipunku. Tam musisz je ręcznie aktywować, aby zaczęły działać globalnie przez 12 godzin.",
      costLabel: "Cena rynkowa",
      boostLabel: "Siła Atrybutu",
      ownedQty: "Posiadasz sztuk:",
      noItemsForSale: "Brak przedmiotów w tej chwili."
    },
    EN: {
      title: "Cosmic RPG Storefront",
      subtitle: "Acquire rare orbital badges, magical spells, and consumable items. Boost strengths are lower to keep the general economy challenging!",
      badgesShopTab: "Orbital Badges (Mutipliers)",
      itemsShopTab: "Magic Items & Potions",
      buyBtn: "Purchase for",
      alreadyOwned: "Owned",
      insufficient: "Need $KSM!",
      itemBuySuccess: "Successfully purchased: ",
      badgeBuySuccess: "Unlocked badge inside your RPG Inventory: ",
      helpText: "Bought goods enter your personal Inventory. Unpack or trigger them there manually to activate their dynamic 12-hour attributes.",
      costLabel: "Market cost",
      boostLabel: "Attribute Level",
      ownedQty: "In Inventory:",
      noItemsForSale: "No inventory items for sale right now."
    }
  }[language || "PL"];

  // Filter badges for sale (only non-permanent badges which have a cost declared)
  const badgesForSale = Object.entries(BADGE_DEFINITIONS)
    .filter(([_, value]) => value.cost !== undefined)
    .map(([name, value]) => ({
      name,
      ...value
    }));

  const handlePurchaseBadge = (badgeName: string, cost: number) => {
    setErrorMsg("");
    setSuccessMsg("");
    const success = purchaseBadge(badgeName, cost);
    if (success) {
      setSuccessMsg(`${t.badgeBuySuccess}${badgeName}!`);
      setTimeout(() => setSuccessMsg(""), 4000);
    } else {
      setErrorMsg(language === "PL" ? "Błąd: Niewystarczająca ilość monet $KSM." : "Error: Insufficient $KSM coins.");
      setTimeout(() => setErrorMsg(""), 4500);
    }
  };

  const handlePurchaseItem = (itemId: string, name: string, cost: number) => {
    setErrorMsg("");
    setSuccessMsg("");
    const success = purchaseInventoryItem(itemId, cost);
    if (success) {
      setSuccessMsg(`${t.itemBuySuccess}${name}!`);
      setTimeout(() => setSuccessMsg(""), 4000);
    } else {
      setErrorMsg(language === "PL" ? "Błąd: Niewystarczająca ilość monet $KSM." : "Error: Insufficient $KSM coins.");
      setTimeout(() => setErrorMsg(""), 4500);
    }
  };

  return (
    <div id="badge-shop-container" className="space-y-6 text-left">
      {/* Visual Store Header with Balance Widget */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 md:p-8 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-tr from-pink-500/10 to-purple-500/10 rounded-2xl flex items-center justify-center border border-pink-500/20 text-xl">
              🛒
            </div>
            <div>
              <h3 className="text-xl font-bold tracking-tight text-white flex items-center gap-2">
                {t.title}
              </h3>
              <p className="text-xs text-slate-400 mt-1 leading-relaxed max-w-xl">
                {t.subtitle}
              </p>
            </div>
          </div>

          <div className="self-start md:self-center bg-slate-950/80 border border-slate-850 px-4 py-3 rounded-2xl flex items-center gap-2 shadow font-mono">
            <Coins size={15} className="text-yellow-500 animate-pulse" />
            <div className="text-right">
              <span className="text-[9px] text-slate-500 block uppercase font-bold">Saldo Portfela</span>
              <span className="text-sm font-black text-white">{Math.floor(user.balance)} $KSM</span>
            </div>
          </div>
        </div>

        {/* Feedback Messages */}
        <AnimatePresence>
          {successMsg && (
            <motion.div
              initial={{ opacity: 0, y: -5 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="bg-emerald-950/35 border border-emerald-500/30 text-emerald-400 p-3.5 rounded-2xl text-xs font-mono font-bold flex items-center gap-2"
            >
              <Check size={14} className="animate-bounce shrink-0" />
              <span>{successMsg}</span>
            </motion.div>
          )}

          {errorMsg && (
            <motion.div
              initial={{ opacity: 0, y: -5 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="bg-red-950/30 border border-red-500/20 text-red-400 p-3.5 rounded-2xl text-xs font-mono font-bold flex items-center gap-2"
            >
              <ShieldAlert size={14} className="shrink-0 animate-pulse" />
              <span>{errorMsg}</span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Internal Shop Navigation */}
      <div className="flex bg-slate-950 p-1.5 rounded-2xl border border-slate-800/80">
        <button
          onClick={() => { setActiveSubTab("badges_shop"); }}
          className={`flex-1 py-2.5 px-4 rounded-xl text-xs font-bold transition-all cursor-pointer flex justify-center items-center gap-2 ${
            activeSubTab === "badges_shop"
              ? "bg-gradient-to-r from-pink-500 to-indigo-505 bg-indigo-600 text-white shadow-md font-extrabold"
              : "text-slate-400 hover:text-slate-205 hover:bg-slate-900/40"
          }`}
        >
          <Award size={14} /> {t.badgesShopTab}
        </button>

        <button
          onClick={() => { setActiveSubTab("items_shop"); }}
          className={`flex-1 py-2.5 px-4 rounded-xl text-xs font-bold transition-all cursor-pointer flex justify-center items-center gap-2 ${
            activeSubTab === "items_shop"
              ? "bg-gradient-to-r from-pink-500 to-indigo-505 bg-indigo-600 text-white shadow-md font-extrabold"
              : "text-slate-400 hover:text-slate-205 hover:bg-slate-900/40"
          }`}
        >
          <ShoppingBag size={14} /> {t.itemsShopTab}
        </button>
      </div>

      {/* Shop sub-section panels */}
      <AnimatePresence mode="wait">
        {activeSubTab === "badges_shop" ? (
          <motion.div
            key="badges-shop-grid"
            initial={{ opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -5 }}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4"
          >
            {badgesForSale.map((product) => {
              const owned = user.badges.includes(product.name);
              const cannotAfford = user.balance < product.cost;

              return (
                <div
                  key={product.name}
                  id={`shop-badge-${product.name}`}
                  className={`bg-slate-900 border rounded-3xl p-5 flex flex-col justify-between transition-all ${
                    owned
                      ? "border-slate-800 opacity-70"
                      : "border-slate-800/60 hover:border-slate-705 shadow-sm"
                  }`}
                >
                  <div className="space-y-3.5">
                    {/* Badge top elements */}
                    <div className="flex items-center justify-between">
                      <div className="w-12 h-12 bg-slate-950 border border-slate-850 rounded-2xl flex items-center justify-center text-3xl shadow select-none">
                        {product.icon}
                      </div>

                      <div className="text-right">
                        <span className="text-[8px] text-slate-500 block uppercase font-mono">{t.costLabel}</span>
                        <span className="text-xs font-bold text-yellow-450 font-mono flex items-center gap-0.5 justify-end">
                          {product.cost} $KSM
                        </span>
                      </div>
                    </div>

                    <div className="text-left space-y-1">
                      <h4 className="font-bold text-xs text-slate-100">{product.name}</h4>
                      <span className="text-[9px] text-pink-400 font-mono font-black uppercase tracking-wider block">
                        {product.boostText}
                      </span>
                      <p className="text-[10px] text-slate-400 mt-1 lines-clamp-3 leading-normal">
                        {product.description}
                      </p>
                    </div>
                  </div>

                  {/* Purchase action */}
                  <div className="mt-5 pt-3.5 border-t border-slate-850 flex items-center justify-between">
                    <span className="text-[9px] text-slate-500 font-bold font-mono">Booster 12H</span>
                    {owned ? (
                      <span className="text-[10px] bg-slate-950 text-slate-500 font-bold border border-slate-850 px-2.5 py-1.5 rounded-xl block select-none">
                        {t.alreadyOwned}
                      </span>
                    ) : (
                      <button
                        onClick={() => handlePurchaseBadge(product.name, product.cost)}
                        className={`text-[10px] font-black uppercase px-4 py-2 rounded-xl transition-all cursor-pointer ${
                          cannotAfford
                            ? "bg-slate-850 text-slate-500 cursor-not-allowed border border-slate-800/80"
                            : "bg-indigo-600 hover:bg-indigo-500 text-white active:scale-95"
                        }`}
                      >
                        {cannotAfford ? t.insufficient : `${t.buyBtn} ${product.cost} $KSM`}
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </motion.div>
        ) : (
          <motion.div
            key="items-shop-grid"
            initial={{ opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -5 }}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4"
          >
            {user.inventoryItems && user.inventoryItems.map((item) => {
              const cannotAfford = user.balance < item.cost;
              const savedQty = item.count;

              return (
                <div
                  key={item.id}
                  id={`shop-item-${item.id}`}
                  className="bg-slate-900 border border-slate-800/60 hover:border-slate-705 rounded-3xl p-5 flex flex-col justify-between transition-all"
                >
                  <div className="space-y-3.5">
                    <div className="flex items-center justify-between">
                      <div className="w-12 h-12 bg-slate-900 border border-slate-850 text-2xl rounded-2xl flex items-center justify-center shadow select-none">
                        {item.icon}
                      </div>

                      <div className="text-right">
                        <span className="text-[8px] text-slate-500 block uppercase font-mono font-bold">{t.costLabel}</span>
                        <span className="text-xs font-bold text-yellow-450 font-mono flex items-center gap-0.5 justify-end">
                          {item.cost} $KSM
                        </span>
                      </div>
                    </div>

                    <div className="text-left">
                      <h4 className="font-bold text-xs text-slate-100 capitalize">{item.name}</h4>
                      <span className="text-[9px] text-slate-500 font-mono font-bold">
                        {t.ownedQty} {savedQty} szt.
                      </span>
                      <p className="text-[10px] text-slate-400 mt-2 min-h-[42px] leading-relaxed">
                        {item.description}
                      </p>
                    </div>
                  </div>

                  <div className="mt-5 pt-3.5 border-t border-slate-850 flex items-center justify-between">
                    <span className="text-[10px] text-slate-500 font-semibold font-mono uppercase">
                      {item.type === "consumable" ? "Jednorazowy" : "Trwały element"}
                    </span>
                    <button
                      onClick={() => handlePurchaseItem(item.id, item.name, item.cost)}
                      className={`text-[10px] font-black uppercase px-4 py-2 rounded-xl transition-all cursor-pointer ${
                        cannotAfford
                          ? "bg-slate-850 text-slate-500 cursor-not-allowed border border-slate-850"
                          : "bg-indigo-600 hover:bg-indigo-505 bg-indigo-600 text-white active:scale-95 shadow"
                      }`}
                    >
                      {cannotAfford ? t.insufficient : `${t.buyBtn} ${item.cost} $KSM`}
                    </button>
                  </div>
                </div>
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Helpful Hint banner */}
      <div className="bg-slate-950 p-4 rounded-2xl border border-slate-850 flex gap-2.5 items-start">
        <HelpCircle className="text-indigo-400 shrink-0 mt-0.5" size={15} />
        <p className="text-[11px] text-slate-450 leading-relaxed">
          {t.helpText}
        </p>
      </div>
    </div>
  );
};

export default BadgeShop;
