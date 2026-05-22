'use client';

import React, { createContext, useContext, useState, useEffect } from "react";
import { GAMES, Game, Achievement } from "../lib/gamesData";

export interface UserProfile {
  isLoggedIn: boolean;
  username: string;
  email: string;
  level: number;
  xp: number;
  balance: number; // in $KSM
  badges: string[];
  unlockedAchievements: string[]; // Achievement IDs
  walletConnected: boolean;
  walletAddress: string;
  walletProvider: string;
}

export interface ReviewEntry {
  id: string;
  username: string;
  rating: number;
  text: string;
  date: string;
  isWeb3: boolean;
}

export interface LeaderboardEntry {
  username: string;
  score: number;
  date: string;
  isWeb3: boolean;
}

export interface DailyMission {
  id: string;
  title: string;
  description: string;
  targetCount: number;
  currentCount: number;
  rewardCoins: number;
  rewardXp: number;
  completed: boolean;
}

export interface GamePlatformContextType {
  user: UserProfile;
  leaderboards: Record<string, LeaderboardEntry[]>;
  reviews: Record<string, ReviewEntry[]>;
  games: Game[];
  loginClassic: (username: string, email: string) => void;
  loginWeb3: (address: string, provider: string) => void;
  logout: () => void;
  addCoins: (amount: number) => { gained: number; leveledUp: boolean };
  deductCoins: (amount: number) => boolean;
  addXp: (amount: number) => boolean;
  saveHighscore: (gameSlug: string, score: number) => { isNewPersonalBest: boolean; isNewGlobalRecord: boolean };
  unlockAchievement: (gameSlug: string, achievementId: string) => boolean;
  addReview: (gameSlug: string, rating: number, text: string) => void;
  buyBadge: (badgeId: string, cost: number) => boolean;
  
  // Nowe właściwości globalnych dźwięków i misji codziennych
  globalSoundEnabled: boolean;
  toggleGlobalSound: () => void;
  dailyMissions: DailyMission[];
  incrementMissionProgress: (missionIdType: string, amount?: number) => void;
  refreshMissions: () => void;
}

const GamePlatformContext = createContext<GamePlatformContextType | undefined>(undefined);

// Initial mock leaderboards for that "active lobby" feeling
const INITIAL_LEADERBOARDS: Record<string, LeaderboardEntry[]> = {
  "stone-balloon": [
    { username: "BaseGigaChad", score: 2450, date: "2026-05-21", isWeb3: true },
    { username: "Kosmobolek", score: 1820, date: "2026-05-22", isWeb3: false },
    { username: "CryptoZosia", score: 1450, date: "2026-05-20", isWeb3: true },
    { username: "EtherSurfer", score: 980, date: "2026-05-18", isWeb3: false },
    { username: "L2Explorer", score: 420, date: "2026-05-22", isWeb3: true }
  ],
  "cosmic-archer": [
    { username: "SpaceSniper", score: 4100, date: "2026-05-19", isWeb3: false },
    { username: "BaseGigaChad", score: 3200, date: "2026-05-22", isWeb3: true },
    { username: "LaserEye", score: 2850, date: "2026-05-21", isWeb3: true },
    { username: "KSM_Hoarder", score: 1900, date: "2026-05-15", isWeb3: false },
    { username: "Web3Nerd", score: 1100, date: "2026-05-22", isWeb3: true }
  ],
  "cosmic-sniper": [
    { username: "Onchain_Duch", score: 5800, date: "2026-05-22", isWeb3: true },
    { username: "BaseGigaChad", score: 4600, date: "2026-05-21", isWeb3: true },
    { username: "SniperMaster", score: 3400, date: "2026-05-22", isWeb3: false },
    { username: "SolidityDev", score: 2100, date: "2026-05-20", isWeb3: true }
  ],
  "base-clicker": [
    { username: "KSM_Hoarder", score: 15470200, date: "2026-05-22", isWeb3: false },
    { username: "BaseGigaChad", score: 5410800, date: "2026-05-21", isWeb3: true },
    { username: "EtherSurfer", score: 1205300, date: "2026-05-20", isWeb3: false },
    { username: "SolidityDev", score: 954000, date: "2026-05-22", isWeb3: true },
    { username: "Kosmobolek", score: 432000, date: "2026-05-22", isWeb3: false }
  ]
};

// Initial mock reviews to welcome users
const INITIAL_REVIEWS: Record<string, ReviewEntry[]> = {
  "stone-balloon": [
    { id: "1", username: "Kosmobolek", rating: 5, text: "Fizyka sterowania jest genialna! Trzeba uważać na wiatr i palnik. Mega wciąga na telefonie.", date: "2026-05-21", isWeb3: false },
    { id: "2", username: "BaseGigaChad", rating: 5, text: "Szybki lot, dobre tempo, zbieranie tokenów $KSM to mistrzostwo. Onchain meta jest silna!", date: "2026-05-20", isWeb3: true }
  ],
  "cosmic-archer": [
    { id: "1", username: "SpaceSniper", rating: 4, text: "Bardzo ładne efekty wybuchów plazmy. Trochę trudno na wyższych falach, ale o to chodzi!", date: "2026-05-19", isWeb3: false },
    { id: "2", username: "LaserEye", rating: 5, text: "Topowa gierka do pogrania wieczorem. Klasyka w świetnym wydaniu kosmicznym.", date: "2026-05-22", isWeb3: true }
  ],
  "cosmic-sniper": [
    { id: "1", username: "SniperMaster", rating: 5, text: "Matryca Focus i system Combo robią ogromną różnicę! Gra się dużo lepiej i płynniej niż w rzucanie łukiem.", date: "2026-05-22", isWeb3: false },
    { id: "2", username: "Onchain_Duch", rating: 5, text: "Lubię ten kosmiczny klimat lunety z neonowym podglądem. Super upgrade klasyka!", date: "2026-05-21", isWeb3: true }
  ],
  "base-clicker": [
    { id: "1", username: "KSM_Hoarder", rating: 5, text: "Moje palce bolą od klikania, ale odblokowanie infrastruktury Solidity Deva dało kopa! 10/10.", date: "2026-05-22", isWeb3: false },
    { id: "2", username: "SolidityDev", rating: 5, text: "Prawdziwy symulator programisty na Base. Yield leci sam!", date: "2026-05-21", isWeb3: true }
  ]
};

const DEFAULT_USER: UserProfile = {
  isLoggedIn: false,
  username: "",
  email: "",
  level: 1,
  xp: 0,
  balance: 10, // Initial $KSM coins
  badges: [],
  unlockedAchievements: [],
  walletConnected: false,
  walletAddress: "",
  walletProvider: ""
};

const MISSION_POOL: Omit<DailyMission, "currentCount" | "completed">[] = [
  { id: "play_balloon", title: "Lot Balonem 🎈", description: "Wystartuj balonem w Stone Balloon 3 razy", targetCount: 3, rewardCoins: 15, rewardXp: 55 },
  { id: "play_archer", title: "Kosmiczna Strzała 🏹", description: "Zagraj w Cosmic Archer 2 razy", targetCount: 2, rewardCoins: 12, rewardXp: 40 },
  { id: "play_sniper", title: "Neonowy Celownik 🎯", description: "Wystartuj w Cosmic Sniper 2 razy", targetCount: 2, rewardCoins: 15, rewardXp: 50 },
  { id: "ask_oracle", title: "Rozmowa z AI 🤖", description: "Zadaj losowe pytanie Wyroczni AI Oracle", targetCount: 1, rewardCoins: 10, rewardXp: 30 },
  { id: "earn_coins", title: "Łowca KosmoMonet 🪙", description: "Zdobądź minimum 30 monet $KSM w grach", targetCount: 30, rewardCoins: 20, rewardXp: 60 }
];

export const GamePlatformProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserProfile>(DEFAULT_USER);
  const [leaderboards, setLeaderboards] = useState<Record<string, LeaderboardEntry[]>>(INITIAL_LEADERBOARDS);
  const [reviews, setReviews] = useState<Record<string, ReviewEntry[]>>(INITIAL_REVIEWS);
  const [mounted, setMounted] = useState(false);
  
  const [globalSoundEnabled, setGlobalSoundEnabled] = useState(true);
  const [dailyMissions, setDailyMissions] = useState<DailyMission[]>([]);

  // Funkcja generująca nowe misje
  const generateNewMissions = () => {
    const shuffled = [...MISSION_POOL].sort(() => 0.5 - Math.random());
    const selected = shuffled.slice(0, 2).map(m => ({
      ...m,
      currentCount: 0,
      completed: false
    }));
    return selected as DailyMission[];
  };

  const toggleGlobalSound = () => {
    setGlobalSoundEnabled(prev => {
      const next = !prev;
      if (typeof window !== "undefined") {
        localStorage.setItem("kosmo_sound_enabled", JSON.stringify(next));
      }
      return next;
    });
  };

  const refreshMissions = () => {
    const newMissions = generateNewMissions();
    setDailyMissions(newMissions);
    if (typeof window !== "undefined") {
      localStorage.setItem("kosmo_daily_missions", JSON.stringify(newMissions));
      localStorage.setItem("kosmo_mission_date", new Date().toISOString().split("T")[0]);
    }
  };

  const incrementMissionProgress = (missionIdType: string, amount: number = 1) => {
    setDailyMissions(prev => {
      let changed = false;
      const updated = prev.map(m => {
        if (m.id === missionIdType && !m.completed) {
          const nextCount = Math.min(m.targetCount, m.currentCount + amount);
          const isCompletedNow = nextCount >= m.targetCount;
          changed = true;
          if (isCompletedNow) {
            // Bezpieczne rozłożenie nagród na kolejną klatkę
            setTimeout(() => {
              addCoins(m.rewardCoins);
            }, 0);
          }
          return { ...m, currentCount: nextCount, completed: isCompletedNow };
        }
        return m;
      });
      if (changed && typeof window !== "undefined") {
        localStorage.setItem("kosmo_daily_missions", JSON.stringify(updated));
      }
      return updated;
    });
  };

  // Load from LocalStorage once component mounts
  useEffect(() => {
    const savedUser = localStorage.getItem("kosmo_user");
    const savedLbs = localStorage.getItem("kosmo_leaderboards");
    const savedReviews = localStorage.getItem("kosmo_reviews");
    const savedSound = localStorage.getItem("kosmo_sound_enabled");
    const savedMissions = localStorage.getItem("kosmo_daily_missions");
    const savedMissionDate = localStorage.getItem("kosmo_mission_date");

    // Defer state updates to next task queue to satisfy react-hooks/set-state-in-effect
    setTimeout(() => {
      setMounted(true);
      if (savedUser) {
        try { setUser(JSON.parse(savedUser)); } catch (e) { console.error(e); }
      }
      if (savedLbs) {
        try { setLeaderboards(JSON.parse(savedLbs)); } catch (e) { console.error(e); }
      }
      if (savedReviews) {
        try { setReviews(JSON.parse(savedReviews)); } catch (e) { console.error(e); }
      }
      if (savedSound !== null) {
        try { setGlobalSoundEnabled(JSON.parse(savedSound)); } catch (e) { console.error(e); }
      }

      // Inicjalizacja wyzwań daily
      const todayStr = new Date().toISOString().split("T")[0];
      if (savedMissions && savedMissionDate === todayStr) {
        try {
          setDailyMissions(JSON.parse(savedMissions));
        } catch (e) {
          const newMissions = generateNewMissions();
          setDailyMissions(newMissions);
          localStorage.setItem("kosmo_daily_missions", JSON.stringify(newMissions));
          localStorage.setItem("kosmo_mission_date", todayStr);
        }
      } else {
        const newMissions = generateNewMissions();
        setDailyMissions(newMissions);
        localStorage.setItem("kosmo_daily_missions", JSON.stringify(newMissions));
        localStorage.setItem("kosmo_mission_date", todayStr);
      }
    }, 0);
  }, []);

  // Sync to LocalStorage
  const saveUserData = (updatedUser: UserProfile) => {
    setUser(updatedUser);
    if (typeof window !== "undefined") {
      localStorage.setItem("kosmo_user", JSON.stringify(updatedUser));
    }
  };

  const loginClassic = (username: string, email: string) => {
    const updatedUser = {
      ...user,
      isLoggedIn: true,
      username: username || "Gracz_" + Math.floor(Math.random() * 900 + 100),
      email: email || "gracz@web3.pl",
      // Keep existing rewards
    };
    saveUserData(updatedUser);
  };

  const loginWeb3 = (address: string, provider: string) => {
    // Generate web3 username from address snippet e.g. 0x345Ab...
    const shortAddress = address.slice(0, 6) + "..." + address.slice(-4);
    const updatedUser = {
      ...user,
      isLoggedIn: true,
      username: `Onchain_${shortAddress}`,
      email: `${address.toLowerCase()}@base.onchain`,
      walletConnected: true,
      walletAddress: address,
      walletProvider: provider || "Coinbase Wallet"
    };
    saveUserData(updatedUser);
  };

  const logout = () => {
    saveUserData({
      ...DEFAULT_USER,
      // reset completely or reset login but keep state
    });
    // Remove individual sessions
    if (typeof window !== "undefined") {
      localStorage.removeItem("kosmo_user");
    }
  };

  const addXp = (amount: number): boolean => {
    let newXp = user.xp + amount;
    const xpNeeded = user.level * 100;
    let leveledUp = false;
    let newLevel = user.level;

    if (newXp >= xpNeeded) {
      newXp = newXp - xpNeeded;
      newLevel += 1;
      leveledUp = true;
    }

    saveUserData({
      ...user,
      xp: newXp,
      level: newLevel
    });

    return leveledUp;
  };

  const addCoins = (amount: number) => {
    const coinsGained = Math.floor(amount);
    const xpGained = coinsGained * 2; // XP scales with coins gained
    
    let newXp = user.xp + xpGained;
    const xpNeeded = user.level * 100;
    let leveledUp = false;
    let newLevel = user.level;

    if (newXp >= xpNeeded) {
      newXp = newXp - xpNeeded;
      newLevel += 1;
      leveledUp = true;
    }

    const updatedUser = {
      ...user,
      balance: user.balance + coinsGained,
      xp: newXp,
      level: newLevel
    };

    saveUserData(updatedUser);

    // Inkrementuj postęp misji zarobkowej, jeśli zdobyliśmy monety
    if (coinsGained > 0) {
      incrementMissionProgress("earn_coins", coinsGained);
    }

    return { gained: coinsGained, leveledUp };
  };

  const deductCoins = (amount: number): boolean => {
    if (user.balance < amount) return false;
    saveUserData({
      ...user,
      balance: user.balance - amount
    });
    return true;
  };

  const saveHighscore = (gameSlug: string, score: number) => {
    let isNewPersonalBest = false;
    let isNewGlobalRecord = false;

    // Fetch existing entries
    const gameEntries = leaderboards[gameSlug] || [];
    const personalRecord = localStorage.getItem(`pb_${gameSlug}`);
    const prVal = personalRecord ? parseInt(personalRecord) : 0;

    if (score > prVal) {
      isNewPersonalBest = true;
      if (typeof window !== "undefined") {
        localStorage.setItem(`pb_${gameSlug}`, score.toString());
      }
    }

    // Check if score tops global rank 1
    const currentHighVal = gameEntries.length > 0 ? gameEntries[0].score : 0;
    if (score > currentHighVal) {
      isNewGlobalRecord = true;
    }

    // Insert user into standard dashboard of global highscores
    const displayName = user.username || "Anon_Gamer";
    const dateToday = new Date().toISOString().split("T")[0];

    const currentEntries = [...gameEntries];
    
    // Add new result
    currentEntries.push({
      username: displayName,
      score: score,
      date: dateToday,
      isWeb3: user.walletConnected
    });

    // Sort descending and keep top 7
    currentEntries.sort((a, b) => b.score - a.score);
    const topEntries = currentEntries.slice(0, 7);

    const updatedLbs = {
      ...leaderboards,
      [gameSlug]: topEntries
    };

    setLeaderboards(updatedLbs);
    if (typeof window !== "undefined") {
      localStorage.setItem("kosmo_leaderboards", JSON.stringify(updatedLbs));
    }

    // Award bonus XP and $KSM for submitting highscores
    const coinsReward = Math.min(Math.floor(score / 50), 25); // Max 25 KSM reward to balance clicker
    if (coinsReward > 0) {
      addCoins(coinsReward);
    }

    return { isNewPersonalBest, isNewGlobalRecord };
  };

  const unlockAchievement = (gameSlug: string, achievementId: string): boolean => {
    if (user.unlockedAchievements.includes(achievementId)) return false;

    // Find the achievement points
    const gameObj = GAMES.find(g => g.slug === gameSlug);
    const ach = gameObj?.achievements.find(a => a.id === achievementId);
    const rewardPoints = ach?.points || 10;

    const updatedUser = {
      ...user,
      unlockedAchievements: [...user.unlockedAchievements, achievementId]
    };

    setUser(updatedUser);
    // Let this trigger a coins reward as well
    const bonusXp = rewardPoints * 5;
    saveUserData({
      ...updatedUser,
      balance: updatedUser.balance + rewardPoints,
      xp: updatedUser.xp + bonusXp
    });

    // Handle standard level up checking manually
    // Just to keep consistent
    setTimeout(() => {
      // Small trigger checks
    }, 100);

    return true;
  };

  const addReview = (gameSlug: string, rating: number, text: string) => {
    const currentReviews = reviews[gameSlug] || [];
    const dateStr = new Date().toISOString().split("T")[0];
    
    const newRev: ReviewEntry = {
      id: Math.random().toString(),
      username: user.username || "Gracz_Anonimowy",
      rating: rating,
      text: text,
      date: dateStr,
      isWeb3: user.walletConnected
    };

    const updatedReviews = {
      ...reviews,
      [gameSlug]: [newRev, ...currentReviews]
    };

    setReviews(updatedReviews);
    if (typeof window !== "undefined") {
      localStorage.setItem("kosmo_reviews", JSON.stringify(updatedReviews));
    }
  };

  const buyBadge = (badgeId: string, cost: number): boolean => {
    if (user.balance < cost) return false;
    if (user.badges.includes(badgeId)) return false;

    const updatedUser = {
      ...user,
      balance: user.balance - cost,
      badges: [...user.badges, badgeId]
    };

    saveUserData(updatedUser);
    addXp(120); // Massive XP for owning a gorgeous badge
    return true;
  };

  return (
    <GamePlatformContext.Provider
      value={{
        user,
        leaderboards,
        reviews,
        games: GAMES,
        loginClassic,
        loginWeb3,
        logout,
        addCoins,
        deductCoins,
        addXp,
        saveHighscore,
        unlockAchievement,
        addReview,
        buyBadge,
        globalSoundEnabled,
        toggleGlobalSound,
        dailyMissions,
        incrementMissionProgress,
        refreshMissions
      }}
    >
      {mounted && children}
    </GamePlatformContext.Provider>
  );
};

export const useGamePlatform = () => {
  const context = useContext(GamePlatformContext);
  if (!context) {
    throw new Error("useGamePlatform must be used within a GamePlatformProvider");
  }
  return context;
};
