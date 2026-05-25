"use client";

import React, { createContext, useContext, useState, useEffect } from "react";
import { GAMES, Game, Achievement } from "../lib/gamesData";
import { db, auth } from "../lib/firebase";
import { signInAnonymously, GoogleAuthProvider, signInWithPopup } from "firebase/auth";
import { 
  doc, 
  getDoc, 
  setDoc, 
  collection, 
  onSnapshot, 
  query, 
  orderBy, 
  limit, 
  getDocFromServer,
  serverTimestamp
} from "firebase/firestore";
import { handleFirestoreError, OperationType } from "../lib/firebaseErrors";

export interface UserProfile {
  isLoggedIn: boolean;
  username: string;
  email: string;
  level: number;
  xp: number;
  balance: number; // $KSM token balance
  badges: string[];
  unlockedAchievements: string[];
  walletConnected: boolean;
  walletAddress: string;
  walletProvider: string;
  activeBoosts?: Record<string, number>; // badgeName -> expiration timestamp
  walletKsmBalance?: number; // Real KSM balance on Base
  inventoryItems?: {
    id: string;
    name: string;
    description: string;
    count: number;
    icon: string;
    type: "consumable" | "charm" | "cosmetic";
    activatedAt?: number;
    expiresAt?: number;
    cost?: number;
  }[];
}

export interface LeaderboardEntry {
  username: string;
  score: number;
  date: string;
  isWeb3: boolean;
  badges?: string[];
}

export interface ReviewEntry {
  id: string;
  username: string;
  rating: number;
  text: string;
  date: string;
  isWeb3: boolean;
}

export interface DailyMission {
  id: string;
  title: string;
  target: number;
  current: number;
  rewardCoins: number;
  rewardXp: number;
  completed: boolean;
  type: string; // "play", "earn_coins", "post_review"
}

export interface ToastNotification {
  id: string;
  title: string;
  desc: string;
  icon: string;
}

export interface BadgeBoost {
  xpBoost: number;       // e.g., 0.10 means +10% XP
  coinBoost: number;     // e.g., 0.15 means +15% KSM coins
  clickBoost: number;    // e.g., 2 means +2 to manual clicks
  boostText: string;
  description: string;
  icon: string;
  colorClass?: string;
  cost?: number;
}

export const BADGE_DEFINITIONS: Record<string, BadgeBoost> = {
  "Pył Kosmiczny": { xpBoost: 0.005, coinBoost: 0.002, clickBoost: 0, boostText: "+0.2% KSM / +0.5% XP", description: "Pierwsze kroki w przestrzeni kosmicznej. Daje mikroskopijne impulsy do urobku. Wymaga aktywacji w Ekwipunku.", icon: "🌌", colorClass: "from-slate-800 to-zinc-900", cost: 30 },
  "Kadet Gwiazd": { xpBoost: 0.008, coinBoost: 0.004, clickBoost: 0, boostText: "+0.4% KSM / +0.8% XP", description: "Certyfikowany eksplorator rubieży. Subtelnie wspomaga Twoje codzienne starania. Wymaga aktywacji w Ekwipunku.", icon: "🛰️", colorClass: "from-slate-700 to-slate-800", cost: 65 },
  "Inżynier Orbit": { xpBoost: 0.012, coinBoost: 0.008, clickBoost: 0, boostText: "+0.8% KSM / +1.2% XP", description: "Planuje trasy stacji kosmicznych onchain. Delikatne usprawnienie techniczne. Wymaga aktywacji w Ekwipunku.", icon: "🔧", colorClass: "from-indigo-950 to-slate-900", cost: 140 },
  "Łowca Satelitów": { xpBoost: 0.018, coinBoost: 0.015, clickBoost: 0, boostText: "+1.5% KSM / +1.8% XP", description: "Tropi uciekające satelity Base. Stabilne zbieranie danych w próżni. Wymaga aktywacji w Ekwipunku.", icon: "📡", colorClass: "from-blue-900 to-slate-900", cost: 290 },

  "Srebrna Proca": { xpBoost: 0, coinBoost: 0.003, clickBoost: 0, boostText: "+0.3% monet $KSM", description: "Osiągnięcie ze Stone Balloon. Dodaje lekki pęd do Twojego balansu.", icon: "🏹" },
  "Gwiazda Oriona": { xpBoost: 0.005, coinBoost: 0, clickBoost: 0, boostText: "+0.5% XP we wszystkich grach", description: "Osiągnięcie z Cosmic Archer. Inspiracja rotacją ciał niebieskich.", icon: "🌌" },
  "Neonowy Celownik": { xpBoost: 0.003, coinBoost: 0.005, clickBoost: 0, boostText: "+0.5% monet $KSM / +0.3% XP", description: "Osiągnięcie z Cosmic Sniper. Absolutna precyzja i wyostrzone zmysły.", icon: "💀" },
  "Mistrz Smart Contractów": { xpBoost: 0, coinBoost: 0.008, clickBoost: 0, boostText: "+0.8% monet $KSM w grach", description: "Osiągnięcie z Base Clicker. Zoptymalizowana prędkość interakcji onchain.", icon: "⚙️" },
  
  "Kosmiczny Weteran": { xpBoost: 0.006, coinBoost: 0, clickBoost: 0, boostText: "+0.6% XP globalnie", description: "Sygnalizuje długie godziny spędzone na rzucaniu wyzwań grawitacji w próżni. Wymaga aktywacji w Ekwipunku.", icon: "🚀", colorClass: "from-purple-900 to-indigo-950", cost: 70 },
  "Władca Klików": { xpBoost: 0, coinBoost: 0, clickBoost: 1, boostText: "+1 do kliknięcia", description: "Zarezerwowany dla twardych minerów dających wysokie transakcje w sieci Base. Wymaga aktywacji w Ekwipunku.", icon: "⚡", colorClass: "from-blue-900 to-sky-955", cost: 180 },
  "Płomień Chwały": { xpBoost: 0, coinBoost: 0.015, clickBoost: 0, boostText: "+1.5% monet $KSM", description: "Prestiżowa odznaka gwarantująca niesamowity blask w galaktyce gier. Wymaga aktywacji w Ekwipunku.", icon: "🔥", colorClass: "from-amber-900 to-rose-950", cost: 350 },
  "Kolekcjoner Galaktyczny": { xpBoost: 0.004, coinBoost: 0.004, clickBoost: 0, boostText: "+0.4% XP i +0.4% monet $KSM", description: "Zbieraj artefakty we wszystkich zakątkach systemu onchain. Wymaga aktywacji w Ekwipunku.", icon: "🎒", colorClass: "from-teal-900 to-emerald-950", cost: 120 },
  "Gwiezdny Inwestor": { xpBoost: 0.008, coinBoost: 0.008, clickBoost: 0, boostText: "+0.8% XP i +0.8% monet $KSM", description: "Świadome inwestowanie czasu i zasobów w ekosystem gier. Wymaga aktywacji w Ekwipunku.", icon: "💎", colorClass: "from-indigo-900 to-cyan-950", cost: 240 },
  "Szerpa Blockchainu": { xpBoost: 0.005, coinBoost: 0.012, clickBoost: 1, boostText: "+1.2% monet / +0.5% XP / +1 klik", description: "Przewodnik po sieciach Layer-2 wprowadzający innych na szczyt. Wymaga aktywacji w Ekwipunku.", icon: "🏔️", colorClass: "from-emerald-900 to-green-950", cost: 480 },
  "Legenda Onchain": { xpBoost: 0.018, coinBoost: 0.018, clickBoost: 1, boostText: "+1.8% monet / +1.8% XP / +1 klik", description: "Dowód nieskazitelnej obecności w systemach highscore Kosmo Games. Wymaga aktywacji w Ekwipunku.", icon: "👑", colorClass: "from-pink-900 to-fuchsia-950", cost: 750 },
  "Megamind L2": { xpBoost: 0.01, coinBoost: 0.022, clickBoost: 1, boostText: "+2.2% monet / +1.0% XP / +1 klik", description: "Dedykowany dla tytanów ulepszeń L2 w sieci Base. Wymaga aktywacji w Ekwipunku.", icon: "🧠", colorClass: "from-blue-900 to-indigo-950", cost: 980 },
  "Anioł Płynności": { xpBoost: 0.015, coinBoost: 0.028, clickBoost: 0, boostText: "+2.8% monet / +1.5% XP", description: "Posiada całe rzeki zasobów, finansując galaktyczny ekosystem. Wymaga aktywacji w Ekwipunku.", icon: "👼", colorClass: "from-sky-900 to-violet-950", cost: 1350 },
  "Astro-Cesarz Base": { xpBoost: 0.035, coinBoost: 0.035, clickBoost: 2, boostText: "+3.5% monet / +3.5% XP / +2 klik", description: "Najbardziej luksusowe trofeum dostępne w Kosmosie. Wymaga aktywacji w Ekwipunku.", icon: "🌌", colorClass: "from-violet-900 via-fuchsia-900 to-rose-955", cost: 2200 }
};

export interface GamePlatformContextProps {
  user: UserProfile;
  leaderboards: Record<string, LeaderboardEntry[]>;
  reviews: Record<string, ReviewEntry[]>;
  dailyMissions: DailyMission[];
  globalSoundEnabled: boolean;
  mounted: boolean;
  activeToasts: ToastNotification[];
  removeToast: (id: string) => void;
  loginClassic: (username: string, email: string) => Promise<void>;
  loginWeb3: (address: string, provider: string) => Promise<void>;
  loginGoogle: () => Promise<void>;
  logout: () => Promise<void>;
  addXp: (amount: number) => boolean;
  addCoins: (amount: number) => void;
  submitScore: (gameSlug: string, score: number) => void;
  unlockAchievement: (gameSlug: string, achievementId: string) => boolean;
  updateUsername: (newUsername: string) => Promise<boolean>; // Do zmiany profilu
  submitReview: (gameSlug: string, rating: number, text: string) => void;
  purchaseBadge: (badgeName: string, cost: number) => boolean;
  incrementMissionProgress: (type: string, amount: number) => void;
  toggleGlobalSound: () => void;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  // New Inventory and Activation Methods
  activateBoost: (badgeName: string) => void;
  purchaseInventoryItem: (itemId: string, cost: number) => boolean;
  activateInventoryItem: (itemId: string) => void;
  swapToWallet: (ksmAmount: number) => boolean;
  language: "PL" | "EN";
  setLanguage: (lang: "PL" | "EN") => void;
}

const DEFAULT_USER: UserProfile = {
  isLoggedIn: false,
  username: "KosmoRewolucjonista",
  email: "gracz@web3.pl",
  level: 1,
  xp: 0,
  balance: 10,
  badges: [],
  unlockedAchievements: [],
  walletConnected: false,
  walletAddress: "",
  walletProvider: "",
  activeBoosts: {},
  walletKsmBalance: 0.0,
  inventoryItems: [
    { id: "sonda_nano", name: "Sonda Zwiadowcza Nano", description: "Lokalny boost +0.3% do monet $KSM we wszystkich grach na 12h.", count: 1, icon: "🛰️", type: "charm", cost: 20 },
    { id: "krysztal_l2", name: "Kryształ Materii L2", description: "Zwiększa pozyskiwanie punktów doświadczenia globalnie o +0.8% na 12h.", count: 2, icon: "🔮", type: "charm", cost: 35 },
    { id: "mini_kondensator", name: "Mini Kondensator KSM", description: "Drobna akumulacja i przyspieszenie urobku o +1.1% monet na 12h.", count: 0, icon: "🔋", type: "charm", cost: 45 },
    { id: "lucky_charm", name: "Talizman Szczęśliwego Koziorożca", description: "Zwiększa losowe zyski monet we wszystkich grach o 1.2% na 12h.", count: 1, icon: "🍀", type: "charm", cost: 55 },
    { id: "xp_potion", name: "Super Mikstura Doświadczenia", description: "Daje natychmiastowo +120 XP do Twojego poziomu w Kosmo Games.", count: 1, icon: "🧪", type: "consumable", cost: 30 },
    { id: "nano_drill", name: "Nanowiertło Górnicze", description: "Zwiększa bazową moc kliknięć w Base Generator o +2 przez 12h.", count: 0, icon: "🦾", type: "charm", cost: 65 },
    { id: "energy_shield", name: "Kosmiczna Tarcza Magnetyczna", description: "Chroni przed kolizjami i stabilizuje grawitację na 12h.", count: 1, icon: "🛡️", type: "cosmetic", cost: 25 },
    { id: "cyber_lens", name: "Soczewka Celownika Holo-X", description: "Większe okno perfekcyjnej synchronizacji w Cosmic Sniper / Archer przez 12h.", count: 0, icon: "🎯", type: "charm", cost: 80 },
    { id: "time_warper", name: "Zaginacz Czasoprzestrzeni", description: "Zwiększa limit czasu w grach o dodatkowe 3 sekundy przez najbliższe 12h.", count: 0, icon: "⏳", type: "charm", cost: 90 },
    { id: "double_drop_charm", name: "Talizman Podwójnej Puli", description: "Daje 2.2% szans na podwojenie otrzymanego $KSM we wszystkich grach przez 12h.", count: 0, icon: "🎰", type: "charm", cost: 160 }
  ]
};

const GamePlatformContext = createContext<GamePlatformContextProps | undefined>(undefined);

export function generateNewMissions(): DailyMission[] {
  return [
    {
      id: "mission_play_balloon",
      title: "Balonowa Grawitacja",
      target: 2,
      current: 0,
      rewardCoins: 3,
      rewardXp: 15,
      completed: false,
      type: "play_balloon"
    },
    {
      id: "mission_play_archer",
      title: "Salwa z Łuku",
      target: 2,
      current: 0,
      rewardCoins: 3,
      rewardXp: 15,
      completed: false,
      type: "play_archer"
    },
    {
      id: "mission_play_sniper",
      title: "Kosmiczny Strzelec",
      target: 2,
      current: 0,
      rewardCoins: 3,
      rewardXp: 15,
      completed: false,
      type: "play_sniper"
    },
    {
      id: "mission_play_clicker",
      title: "Zasilenie Generatora",
      target: 1,
      current: 0,
      rewardCoins: 2,
      rewardXp: 10,
      completed: false,
      type: "play_clicker"
    },
    {
      id: "mission_earn_small",
      title: "Mały Urobek KSM",
      target: 5,
      current: 0,
      rewardCoins: 4,
      rewardXp: 20,
      completed: false,
      type: "earn_coins"
    },
    {
      id: "mission_earn_medium",
      title: "Górnik Planetarny",
      target: 15,
      current: 0,
      rewardCoins: 8,
      rewardXp: 40,
      completed: false,
      type: "earn_coins"
    },
    {
      id: "mission_review",
      title: "Słowo Kosmonauty",
      target: 1,
      current: 0,
      rewardCoins: 2,
      rewardXp: 10,
      completed: false,
      type: "post_review"
    },
    {
      id: "mission_oracle",
      title: "Pytanie do Wyroczni",
      target: 1,
      current: 0,
      rewardCoins: 2,
      rewardXp: 10,
      completed: false,
      type: "ask_oracle"
    },
    {
      id: "mission_highScore_check",
      title: "Próg Onchain",
      target: 350,
      current: 0,
      rewardCoins: 5,
      rewardXp: 25,
      completed: false,
      type: "high_score_achieved"
    },
    {
      id: "mission_activate_item",
      title: "Aktywacja Wyposażenia",
      target: 1,
      current: 0,
      rewardCoins: 2,
      rewardXp: 10,
      completed: false,
      type: "activate_item"
    },
    {
      id: "mission_swap_action",
      title: "Ruch Onchain",
      target: 1,
      current: 0,
      rewardCoins: 3,
      rewardXp: 15,
      completed: false,
      type: "swap_action"
    },
    {
      id: "mission_level_xp",
      title: "Weteran Doświadczenia",
      target: 80,
      current: 0,
      rewardCoins: 5,
      rewardXp: 30,
      completed: false,
      type: "gain_xp"
    }
  ];
}

// Helper to recursively remove all undefined values from Firestore payloads
export function sanitizePayload(data: any): any {
  return JSON.parse(JSON.stringify(data, (key, value) => {
    return value === undefined ? null : value;
  }));
}

export const GamePlatformProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserProfile>(DEFAULT_USER);
  const [leaderboards, setLeaderboards] = useState<Record<string, LeaderboardEntry[]>>({});
  const [reviews, setReviews] = useState<Record<string, ReviewEntry[]>>({});
  const [dailyMissions, setDailyMissions] = useState<DailyMission[]>([]);
  const [globalSoundEnabled, setGlobalSoundEnabled] = useState<boolean>(true);
  const [mounted, setMounted] = useState<boolean>(false);
  const [activeToasts, setActiveToasts] = useState<ToastNotification[]>([]);
  const [activeTab, setActiveTab] = useState<string>("arcade");

  const removeToast = (id: string) => {
    setActiveToasts((prev) => prev.filter((t) => t.id !== id));
  };

  // Sound toggler
  const toggleGlobalSound = () => {
    setGlobalSoundEnabled((prev) => {
      const newVal = !prev;
      localStorage.setItem("kosmo_sound_enabled", JSON.stringify(newVal));
      return newVal;
    });
  };

  // Synchronize dynamic daily missions list progress tracking
  const incrementMissionProgress = (type: string, amount: number) => {
    setDailyMissions((prev) => {
      const todayStr = new Date().toISOString().split("T")[0];
      const copy = prev.map((m) => {
        if (m.type === type && !m.completed) {
          const nextVal = Math.min(m.current + amount, m.target);
          const nowCompleted = nextVal >= m.target;
          if (nowCompleted) {
            // Instantly award user on the client side
            addXp(m.rewardXp);
            setTimeout(() => {
              addCoins(m.rewardCoins);
            }, 10);
          }
          return {
            ...m,
            current: nextVal,
            completed: nowCompleted
          };
        }
        return m;
      });
      localStorage.setItem("kosmo_daily_missions", JSON.stringify(copy));
      localStorage.setItem("kosmo_mission_date", todayStr);
      
      // Also write back user metrics sync to Firestore
      const currentFbUser = auth.currentUser;
      if (currentFbUser) {
        const userRef = doc(db, "users", currentFbUser.uid);
        getDoc(userRef).then(snap => {
          if (snap.exists()){
            const data = snap.data();
            const payload = sanitizePayload({
              ...data,
              dailyMissions: copy,
              missionDate: todayStr
            });
            setDoc(userRef, {
              ...payload,
              updatedAt: serverTimestamp()
            }, { merge: true });
          }
        });
      }
      return copy;
    });
  };

  // Load from LocalStorage and sync with Firebase once component mounts
  useEffect(() => {
    const testConnection = async () => {
      try {
        await getDocFromServer(doc(db, "test", "connection"));
      } catch (error) {
        if (error instanceof Error && error.message.includes("offline")) {
          console.error("Please check your Firebase configuration.");
        }
      }
    };
    testConnection();

    // Authentication state connection
    const unsubscribeAuth = auth.onAuthStateChanged(async (fbUser) => {
      if (fbUser) {
        const userRef = doc(db, "users", fbUser.uid);
        try {
          const snap = await getDoc(userRef);
          if (snap.exists()) {
            const data = snap.data();
            const savedItems = data.inventoryItems || [];
            const defaultItems = DEFAULT_USER.inventoryItems || [];
            const mergedItems = defaultItems.map(defItem => {
              const match = savedItems.find((s: any) => s.id === defItem.id);
              return match ? { ...defItem, count: match.count ?? defItem.count, activatedAt: match.activatedAt, expiresAt: match.expiresAt } : defItem;
            });

            const cloudUser: UserProfile = {
              isLoggedIn: true,
              username: data.username || "",
              email: data.email || "",
              level: data.level || 1,
              xp: data.xp || 0,
              balance: data.balance || 10,
              badges: data.badges || [],
              unlockedAchievements: data.unlockedAchievements || [],
              walletConnected: data.walletConnected || false,
              walletAddress: data.walletAddress || "",
              walletProvider: data.walletProvider || "",
              activeBoosts: data.activeBoosts || {},
              inventoryItems: mergedItems,
              walletKsmBalance: data.walletKsmBalance || 0.0
            };
            setUser(cloudUser);

            // Sync daily missions
            if (data.dailyMissions && data.missionDate) {
              const todayStr = new Date().toISOString().split("T")[0];
              if (data.missionDate === todayStr) {
                setDailyMissions(data.dailyMissions);
                localStorage.setItem("kosmo_daily_missions", JSON.stringify(data.dailyMissions));
                localStorage.setItem("kosmo_mission_date", todayStr);
              }
            }
          } else {
            // Seed a fresh profile
            const localSaved = localStorage.getItem("kosmo_user");
            let initialUser = DEFAULT_USER;
            if (localSaved) {
              try { initialUser = JSON.parse(localSaved); } catch (e) { console.error(e); }
            }
            const todayStr = new Date().toISOString().split("T")[0];
            const savedItems = initialUser.inventoryItems || [];
            const defaultItems = DEFAULT_USER.inventoryItems || [];
            const mergedItems = defaultItems.map(defItem => {
              const match = savedItems.find((s: any) => s.id === defItem.id);
              return match ? { ...defItem, count: match.count ?? defItem.count, activatedAt: match.activatedAt, expiresAt: match.expiresAt } : defItem;
            });

            const setupUser: UserProfile = {
              ...initialUser,
              email: initialUser.email || fbUser.email || "gracz@web3.pl",
              activeBoosts: initialUser.activeBoosts || {},
              inventoryItems: mergedItems
            };

            const payload = sanitizePayload({
              username: setupUser.username || "KosmoRewolucjonista",
              email: setupUser.email || "gracz@web3.pl",
              level: setupUser.level ?? 1,
              xp: setupUser.xp ?? 0,
              balance: setupUser.balance ?? 10,
              badges: setupUser.badges || [],
              unlockedAchievements: setupUser.unlockedAchievements || [],
              walletConnected: setupUser.walletConnected ?? false,
              walletAddress: setupUser.walletAddress || "",
              walletProvider: setupUser.walletProvider || "",
              activeBoosts: setupUser.activeBoosts || {},
              inventoryItems: setupUser.inventoryItems || [],
              dailyMissions: dailyMissions.length > 0 ? dailyMissions : generateNewMissions(),
              missionDate: todayStr
            });

            await setDoc(userRef, {
              ...payload,
              updatedAt: serverTimestamp()
            });
            setUser(setupUser);
          }
        } catch (e) {
          console.error("Firebase load initial profile error:", e);
        }
      } else {
        // Log in anonymously by default
        signInAnonymously(auth).catch(err => {
          console.warn(
            "Wskazówka: Logowanie anonimowe jest wyłączone lub niedostępne w konsoli Firebase. " +
            "Platforma gier działa stabilnie w bezpiecznym trybie zapisu lokalnego (Local Backup Storage).",
            err
          );
        });
      }
    });

    // Real-time scores synced from Firestore
    const gameSlugs = ["stone-balloon", "cosmic-archer", "cosmic-sniper", "base-clicker"];
    const lbsUnsubscribes = gameSlugs.map(slug => {
      const q = query(
        collection(db, "leaderboards", slug, "scores"),
        orderBy("score", "desc"),
        limit(7)
      );
      return onSnapshot(q, (snapshot) => {
        const scores: LeaderboardEntry[] = [];
        snapshot.forEach(docSnap => {
          const d = docSnap.data();
          scores.push({
            username: d.username,
            score: d.score,
            date: d.date,
            isWeb3: d.isWeb3 || false,
            badges: d.badges || []
          });
        });
        setLeaderboards(prev => ({
          ...prev,
          [slug]: scores
        }));
      }, (error) => {
        console.warn(`Scores sync failed representing path leaderboards/${slug}/scores`, error);
      });
    });

    // Real-time reviews synced from Firestore
    const reviewsUnsubscribes = gameSlugs.map(slug => {
      const q = query(
        collection(db, "reviews", slug, "entries"),
        orderBy("createdAt", "desc"),
        limit(15)
      );
      return onSnapshot(q, (snapshot) => {
        const entries: ReviewEntry[] = [];
        snapshot.forEach(docSnap => {
          const d = docSnap.data();
          entries.push({
            id: d.id,
            username: d.username,
            rating: d.rating,
            text: d.text,
            date: d.date,
            isWeb3: d.isWeb3 || false
          });
        });
        setReviews(prev => ({
          ...prev,
          [slug]: entries
        }));
      }, (error) => {
        console.warn(`Reviews sync failed representing path reviews/${slug}/entries`, error);
      });
    });

    // Load sound settings initially
    const savedSound = localStorage.getItem("kosmo_sound_enabled");
    if (savedSound !== null) {
      try { setGlobalSoundEnabled(JSON.parse(savedSound)); } catch (e) { console.error(e); }
    }

    // Load local micro backup of daily missions
    const savedMissions = localStorage.getItem("kosmo_daily_missions");
    const savedMissionDate = localStorage.getItem("kosmo_mission_date");
    const todayStr = new Date().toISOString().split("T")[0];
    if (savedMissions && savedMissionDate === todayStr) {
      try { setDailyMissions(JSON.parse(savedMissions)); } catch (e) { console.error(e); }
    } else {
      const fresh = generateNewMissions();
      setDailyMissions(fresh);
      localStorage.setItem("kosmo_daily_missions", JSON.stringify(fresh));
      localStorage.setItem("kosmo_mission_date", todayStr);
    }

    // Hydration ready
    setMounted(true);

    return () => {
      unsubscribeAuth();
      lbsUnsubscribes.forEach(un => un());
      reviewsUnsubscribes.forEach(un => un());
    };
  }, []);

  // Save changes locally and to Firestore asynchronously
  const saveUserData = async (updatedUser: UserProfile) => {
    setUser(updatedUser);
    if (typeof window !== "undefined") {
      localStorage.setItem("kosmo_user", JSON.stringify(updatedUser));
    }

    const currentFbUser = auth.currentUser;
    if (currentFbUser) {
      const todayStr = new Date().toISOString().split("T")[0];
      try {
        const payload = sanitizePayload({
          username: updatedUser.username || "KosmoRewolucjonista",
          email: updatedUser.email || "gracz@web3.pl",
          level: updatedUser.level ?? 1,
          xp: updatedUser.xp ?? 0,
          balance: updatedUser.balance ?? 10,
          badges: updatedUser.badges || [],
          unlockedAchievements: updatedUser.unlockedAchievements || [],
          walletConnected: updatedUser.walletConnected ?? false,
          walletAddress: updatedUser.walletAddress || "",
          walletProvider: updatedUser.walletProvider || "",
          activeBoosts: updatedUser.activeBoosts || {},
          inventoryItems: updatedUser.inventoryItems || [],
          walletKsmBalance: updatedUser.walletKsmBalance ?? 0.0,
          dailyMissions: dailyMissions || [],
          missionDate: localStorage.getItem("kosmo_mission_date") || todayStr
        });

        await setDoc(doc(db, "users", currentFbUser.uid), {
          ...payload,
          updatedAt: serverTimestamp()
        }, { merge: true });
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, `users/${currentFbUser.uid}`);
      }
    }
  };

  const loginClassic = async (username: string, email: string) => {
    const updatedUser = {
      ...user,
      isLoggedIn: true,
      username: username || "KosmoRewolucjonista",
      email: email || "gracz@web3.pl"
    };
    await saveUserData(updatedUser);
  };

  const loginWeb3 = async (address: string, provider: string) => {
    const shortAddress = address.slice(0, 6) + "..." + address.slice(-4);
    const updatedUser = {
      ...user,
      isLoggedIn: true,
      walletConnected: true,
      username: `Web3_${shortAddress}`,
      walletAddress: address,
      walletProvider: provider || "Coinbase Wallet"
    };
    await saveUserData(updatedUser);
  };

  const logout = async () => {
    try {
      await auth.signOut();
    } catch (e) {
      console.error(e);
    }
    setUser(DEFAULT_USER);
    if (typeof window !== "undefined") {
      localStorage.removeItem("kosmo_user");
    }
    try {
      await signInAnonymously(auth);
    } catch (e) {
      console.warn("Logowanie anonimowe po wylogowaniu pominięte (funkcja wyłączona w konsoli):", e);
    }
  };

  const loginGoogle = async () => {
    try {
      const provider = new GoogleAuthProvider();
      await signInWithPopup(auth, provider);
    } catch (e) {
      console.error("Błąd uwierzytelniania Google Auth:", e);
    }
  };

  const addXp = (amount: number): boolean => {
    let leveledUp = false;
    
    // Calculate total XP boost multiplier from active/achievement badges
    let xpMultiplier = 1.0;
    user.badges.forEach((b) => {
      const def = BADGE_DEFINITIONS[b];
      if (def) {
        if (def.cost !== undefined) {
          const expiry = user.activeBoosts?.[b];
          if (expiry && Date.now() < expiry) {
            xpMultiplier += def.xpBoost;
          }
        } else {
          xpMultiplier += def.xpBoost;
        }
      }
    });

    // Check if Kryształ Materii L2 is active in inventoryItems (+0.8% xp boost!)
    const krysztalL2 = user.inventoryItems?.find(it => it.id === "krysztal_l2");
    if (krysztalL2 && krysztalL2.expiresAt && Date.now() < krysztalL2.expiresAt) {
      xpMultiplier += 0.008;
    }

    const finalAmount = Math.max(1, Math.round(amount * xpMultiplier));

    setUser((curr) => {
      let nextXp = curr.xp + finalAmount;
      let nextLevel = curr.level;
      let xpNeeded = nextLevel * 1500;

      while (nextXp >= xpNeeded) {
        nextXp -= xpNeeded;
        nextLevel += 1;
        leveledUp = true;
        xpNeeded = nextLevel * 1500;
      }

      const updated = {
        ...curr,
        xp: nextXp,
        level: nextLevel
      };
      
      // Save changes async
      saveUserData(updated);
      return updated;
    });

    // If leveled up, trigger a visual popup toast!
    if (leveledUp) {
      const tid = `level_${Date.now()}_${Math.random().toString(36).substring(2, 5)}`;
      setActiveToasts((prev) => [
        ...prev,
        {
          id: tid,
          title: "Nowy Poziom!",
          desc: `Gratulacje! Awansowałeś na poziom ${user.level + 1}!`,
          icon: "⭐"
        }
      ]);
      setTimeout(() => {
        setActiveToasts((prev) => prev.filter((t) => t.id !== tid));
      }, 4500);
    }

    return leveledUp;
  };

  const addCoins = (amount: number) => {
    // Only apply boosts for positive balance changes
    let coinMultiplier = 1.0;
    user.badges.forEach((b) => {
      const def = BADGE_DEFINITIONS[b];
      if (def) {
        if (def.cost !== undefined) {
          const expiry = user.activeBoosts?.[b];
          if (expiry && Date.now() < expiry) {
            coinMultiplier += def.coinBoost;
          }
        } else {
          coinMultiplier += def.coinBoost;
        }
      }
    });

    // Check if the lucky charm is active in inventoryItems
    const luckyCharm = user.inventoryItems?.find(it => it.id === "lucky_charm");
    if (luckyCharm && luckyCharm.expiresAt && Date.now() < luckyCharm.expiresAt) {
      coinMultiplier += 0.012; // 1.2% lucky charm boost!
    }

    // Check if Sonda Zwiadowcza Nano is active
    const sondaNano = user.inventoryItems?.find(it => it.id === "sonda_nano");
    if (sondaNano && sondaNano.expiresAt && Date.now() < sondaNano.expiresAt) {
      coinMultiplier += 0.003; // +0.3% boost!
    }

    // Check if Mini Kondensator is active
    const miniKondensator = user.inventoryItems?.find(it => it.id === "mini_kondensator");
    if (miniKondensator && miniKondensator.expiresAt && Date.now() < miniKondensator.expiresAt) {
      coinMultiplier += 0.011; // +1.1% boost!
    }

    // Check if double drop charm is active in inventoryItems
    const doubleCharm = user.inventoryItems?.find(it => it.id === "double_drop_charm");
    let hasDoubleResult = false;
    if (doubleCharm && doubleCharm.expiresAt && Date.now() < doubleCharm.expiresAt) {
      if (Math.random() < 0.022) { // 2.2% chance of double drop
        hasDoubleResult = true;
      }
    }

    let finalCoins = Math.floor(amount);
    if (amount > 0) {
      finalCoins = Math.floor(amount * coinMultiplier);
      if (hasDoubleResult) {
        finalCoins = finalCoins * 2;
        // Trigger a nice toast immediately
        const tid = `double_drop_${Date.now()}`;
        setTimeout(() => {
          setActiveToasts((prev) => [
            ...prev,
            {
              id: tid,
              title: "🍀 SZCZĘŚLIWY TRAF! 🍀",
              desc: "Talizman Podwójnej Puli zadziałał! Podwojono zarobione monety!",
              icon: "🎰"
            }
          ]);
        }, 100);
        setTimeout(() => {
          setActiveToasts((prev) => prev.filter((t) => t.id !== tid));
        }, 4500);
      }
    }

    const xpGained = Math.max(0, Math.floor(finalCoins * 1.5)); // balanced passive gain
    
    setUser((curr) => {
      let nextXp = curr.xp + xpGained;
      let nextLevel = curr.level;
      let xpNeeded = nextLevel * 1500;

      while (nextXp >= xpNeeded) {
        nextXp -= xpNeeded;
        nextLevel += 1;
        xpNeeded = nextLevel * 1500;
      }

      const updated = {
        ...curr,
        xp: nextXp,
        level: nextLevel,
        balance: curr.balance + finalCoins
      };

      saveUserData(updated);
      return updated;
    });

    if (finalCoins > 0) {
      incrementMissionProgress("earn_coins", finalCoins);
    }
  };

  const submitScore = (gameSlug: string, score: number) => {
    if (score <= 0) return;

    // Check personal best
    const personalRecord = localStorage.getItem(`pb_${gameSlug}`);
    const prVal = personalRecord ? parseInt(personalRecord) : 0;
    if (score > prVal) {
      localStorage.setItem(`pb_${gameSlug}`, score.toString());
    }

    // Server-side Highscore Persistence
    const currentFbUser = auth.currentUser;
    if (currentFbUser) {
      const scoreId = `score_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
      setDoc(doc(db, "leaderboards", gameSlug, "scores", scoreId), {
        username: user.username || "Anon_Gamer",
        score: score,
        date: new Date().toISOString().split("T")[0],
        isWeb3: user.walletConnected,
        userId: currentFbUser.uid,
        badges: user.badges || [],
        createdAt: serverTimestamp()
      }).catch(err => {
        handleFirestoreError(err, OperationType.CREATE, `leaderboards/${gameSlug}/scores/${scoreId}`);
      });
    }

    // Award bonus XP and $KSM tokens (NERFED YIELDS: ciężka walka o przetrwanie!)
    const coinsReward = Math.min(Math.floor(score / 350), 3);
    if (coinsReward > 0) {
      addCoins(coinsReward);
    } else {
      addXp(Math.max(1, Math.floor(score / 15)));
    }

    // Increment play missions
    incrementMissionProgress("play", 1);
  };

  const unlockAchievement = (gameSlug: string, achievementId: string): boolean => {
    if (user.unlockedAchievements.includes(achievementId)) return false;

    // Award bonus points
    const game = GAMES.find((g) => g.slug === gameSlug);
    const ach = game?.achievements.find((a) => a.id === achievementId);
    const rewardPoints = ach?.rewardPoints || 25;

    const updatedUser = {
      ...user,
      unlockedAchievements: [...user.unlockedAchievements, achievementId]
    };

    const bonusXp = rewardPoints * 5;
    saveUserData({
      ...updatedUser,
      xp: updatedUser.xp + bonusXp,
      balance: updatedUser.balance + rewardPoints
    });

    // PUSH NOTIFICATION POP-UP TOAST
    const tid = `ach_${Date.now()}_${Math.random().toString(36).substring(2, 5)}`;
    setActiveToasts((prev) => [
      ...prev,
      {
        id: tid,
        title: ach?.title ? `Osiągnięcie: ${ach.title}` : "Odblokowano osiągnięcie!",
        desc: ach?.description || "Wykonałeś specjalne wyzwanie w grze!",
        icon: ach?.icon || "🏆"
      }
    ]);

    // Auto remove after 4.5s
    setTimeout(() => {
      setActiveToasts((prev) => prev.filter((t) => t.id !== tid));
    }, 4500);

    return true;
  };

  const updateUsername = async (newUsername: string): Promise<boolean> => {
    if (!newUsername || newUsername.trim().length === 0 || newUsername.length > 100) return false;
    const cleaned = newUsername.trim();
    const updatedUser = {
      ...user,
      username: cleaned
    };
    await saveUserData(updatedUser);
    return true;
  };

  const submitReview = (gameSlug: string, rating: number, text: string) => {
    const currentFbUser = auth.currentUser;
    if (currentFbUser) {
      const entryId = `rev_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
      setDoc(doc(db, "reviews", gameSlug, "entries", entryId), {
        id: entryId,
        username: user.username || "Gracz_Anonimowy",
        rating: rating,
        text: text,
        date: new Date().toISOString().split("T")[0],
        isWeb3: user.walletConnected,
        userId: currentFbUser.uid,
        createdAt: serverTimestamp()
      }).then(() => {
        incrementMissionProgress("post_review", 1);
      }).catch(err => {
        handleFirestoreError(err, OperationType.CREATE, `reviews/${gameSlug}/entries/${entryId}`);
      });
    }
  };

  const purchaseBadge = (badgeName: string, cost: number): boolean => {
    if (user.balance < cost || user.badges.includes(badgeName)) return false;

    const updatedUser = {
      ...user,
      balance: user.balance - cost,
      badges: [...user.badges, badgeName]
    };

    saveUserData(updatedUser);
    addXp(120); // Extra validation XP bonus

    // PUSH PURCHASING BRAND NEW POP-UP TOAST
    const tid = `badge_${Date.now()}_${Math.random().toString(36).substring(2, 5)}`;
    const badgeDef = BADGE_DEFINITIONS[badgeName];
    setActiveToasts((prev) => [
      ...prev,
      {
        id: tid,
        title: "Kupiono ulepszenie!",
        desc: `Pomyślnie wyposażono ${badgeName}. Aktywuj ten boost w Ekwipunku na 12 godzin!`,
        icon: badgeDef?.icon || "🛡️"
      }
    ]);
    setTimeout(() => {
      setActiveToasts((prev) => prev.filter((t) => t.id !== tid));
    }, 4500);

    return true;
  };

  const activateBoost = (badgeName: string) => {
    if (!user.badges.includes(badgeName)) return;

    const expiryTime = Date.now() + 12 * 60 * 60 * 1000; // 12h from now
    const updatedBoosts = {
      ...(user.activeBoosts || {}),
      [badgeName]: expiryTime
    };

    const updatedUser = {
      ...user,
      activeBoosts: updatedBoosts
    };

    saveUserData(updatedUser);

    const tid = `act_${Date.now()}`;
    const def = BADGE_DEFINITIONS[badgeName];
    setActiveToasts((prev) => [
      ...prev,
      {
        id: tid,
        title: "Aktywowano Boost!",
        desc: `Zyskujesz bonus ${badgeName} na kolejne 12 godzin!`,
        icon: def?.icon || "⚡"
      }
    ]);
    setTimeout(() => {
      setActiveToasts((prev) => prev.filter((t) => t.id !== tid));
    }, 4500);
  };

  const purchaseInventoryItem = (itemId: string, cost: number): boolean => {
    if (user.balance < cost) return false;

    const updatedItems = (user.inventoryItems || []).map(item => {
      if (item.id === itemId) {
        return { ...item, count: item.count + 1 };
      }
      return item;
    });

    const exists = (user.inventoryItems || []).some(item => item.id === itemId);
    if (!exists) {
      const rawDefault = DEFAULT_USER.inventoryItems?.find(it => it.id === itemId);
      if (rawDefault) {
        updatedItems.push({ ...rawDefault, count: 1 });
      }
    }

    const updatedUser = {
      ...user,
      balance: user.balance - cost,
      inventoryItems: updatedItems
    };

    saveUserData(updatedUser);

    const tid = `buy_item_${Date.now()}`;
    const theItem = updatedItems.find(it => it.id === itemId);
    setActiveToasts((prev) => [
      ...prev,
      {
        id: tid,
        title: "Kupiono Przedmiot!",
        desc: `Dodano do ekwipunku: ${theItem?.name || itemId}.`,
        icon: theItem?.icon || "📦"
      }
    ]);
    setTimeout(() => {
      setActiveToasts((prev) => prev.filter((t) => t.id !== tid));
    }, 4500);

    return true;
  };

  const activateInventoryItem = (itemId: string) => {
    const item = (user.inventoryItems || []).find(it => it.id === itemId);
    if (!item || item.count <= 0) return;

    let updatedItems = (user.inventoryItems || []).map(it => {
      if (it.id === itemId) {
        if (it.type === "consumable") {
          return { ...it, count: it.count - 1 };
        } else {
          return {
            ...it,
            count: it.count - 1,
            activatedAt: Date.now(),
            expiresAt: Date.now() + 12 * 60 * 60 * 1000
          };
        }
      }
      return it;
    });

    const tid = `use_item_${Date.now()}`;
    let toastTitle = "Użyto Przedmiotu!";
    let toastDesc = `Aktywowano ${item.name} na 12 godzin!`;
    let xpBonus = 0;

    if (item.id === "xp_potion") {
      xpBonus = 500;
      toastTitle = "Wypito Miksturę!";
      toastDesc = "Otrzymałeś dodatkowe +500 XP!";
    }

    const updatedUser = {
      ...user,
      inventoryItems: updatedItems
    };

    saveUserData(updatedUser);
    
    if (xpBonus > 0) {
      setTimeout(() => {
        addXp(xpBonus);
      }, 100);
    }

    setActiveToasts((prev) => [
      ...prev,
      {
        id: tid,
        title: toastTitle,
        desc: toastDesc,
        icon: item.icon
      }
    ]);
    setTimeout(() => {
      setActiveToasts((prev) => prev.filter((t) => t.id !== tid));
    }, 4500);
  };

  // Language management
  const [language, setLangState] = useState<"PL" | "EN">("PL");
  useEffect(() => {
    if (typeof window !== "undefined") {
      const savedLang = localStorage.getItem("kosmo_language");
      if (savedLang === "PL" || savedLang === "EN") {
        setLangState(savedLang);
      }
    }
  }, []);

  const setLanguage = (lang: "PL" | "EN") => {
    setLangState(lang);
    if (typeof window !== "undefined") {
      localStorage.setItem("kosmo_language", lang);
    }
  };

  // 500:1 Wallet Swap method
  const swapToWallet = (ksmAmount: number): boolean => {
    if (user.balance < ksmAmount || ksmAmount < 500) return false;
    const realKsmReceived = ksmAmount / 500;
    const updatedUser = {
      ...user,
      balance: user.balance - ksmAmount,
      walletKsmBalance: (user.walletKsmBalance || 0.0) + realKsmReceived
    };
    saveUserData(updatedUser);
    
    // Add success toast
    const tid = `wallet_swap_${Date.now()}`;
    const title = language === "PL" ? "Swap udany!" : "Swap successful!";
    const desc = language === "PL"
      ? `Przetransferowano ${ksmAmount} $KSM platformy na +${realKsmReceived.toFixed(2)} Real $KSM w Twoim portfelu 500:1!`
      : `Transferred ${ksmAmount} platform $KSM to +${realKsmReceived.toFixed(2)} Real $KSM in your wallet 500:1!`;

    setActiveToasts((prev) => [
      ...prev,
      {
        id: tid,
        title,
        desc,
        icon: "🔗"
      }
    ]);
    setTimeout(() => {
      setActiveToasts((prev) => prev.filter((t) => t.id !== tid));
    }, 4500);

    return true;
  };

  return (
    <GamePlatformContext.Provider
      value={{
        user,
        leaderboards,
        reviews,
        dailyMissions,
        globalSoundEnabled,
        mounted,
        activeToasts,
        removeToast,
        loginClassic,
        loginWeb3,
        loginGoogle,
        logout,
        addXp,
        addCoins,
        submitScore,
        unlockAchievement,
        updateUsername,
        submitReview,
        purchaseBadge,
        incrementMissionProgress,
        toggleGlobalSound,
        activeTab,
        setActiveTab,
        activateBoost,
        purchaseInventoryItem,
        activateInventoryItem,
        swapToWallet,
        language,
        setLanguage
      }}
    >
      {children}
    </GamePlatformContext.Provider>
  );
};

export const useGamePlatform = () => {
  const context = useContext(GamePlatformContext);
  if (context === undefined) {
    throw new Error("useGamePlatform must be used within a GamePlatformProvider");
  }
  return context;
};
