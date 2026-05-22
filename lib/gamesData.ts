export interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  points: number;
  unlockedAt?: string;
}

export interface Game {
  id: string;
  title: string;
  slug: string;
  category: string;
  isWeb3: boolean;
  isHot?: boolean;
  description: string;
  howToPlay: string;
  stats: {
    plays: number;
    rating: number;
    likes: number;
  };
  achievements: Achievement[];
}

export const GAMES: Game[] = [
  {
    id: "stone-balloon",
    title: "Stone Balloon PRO",
    slug: "stone-balloon",
    category: "Arcade",
    isWeb3: true,
    isHot: true,
    description: "Leć kamiennym balonem przez niebezpieczny pas asteroid pasu Base! Omijaj kosmiczne skały, kontroluj temperaturę palnika i zbieraj cenne KosmoMonety ($KSM) krążące w przestrzeni L2.",
    howToPlay: "Używaj Strzałek w Lewo/Prawo lub ekranowych przycisków, aby skręcać. Trzymaj Strzałkę w Górę / Space lub przycisk palnika, aby unosić się w powietrzu. Unikaj zderzeń ze skałami i zbieraj błyszczące monety!",
    stats: {
      plays: 14205,
      rating: 4.8,
      likes: 954
    },
    achievements: [
      { id: "sb-first-flight", title: "Pierwszy Lot", description: "Wystartuj balonem w kosmiczną przestrzeń", icon: "🚀", points: 10 },
      { id: "sb-coin-miner", title: "Górnik Base", description: "Zbierz 15 monet w trakcie jednego lotu", icon: "🪙", points: 20 },
      { id: "sb-survivor", title: "Kosmiczny Weteran", description: "Zdobądź ponad 1000 punktów", icon: "💎", points: 30 }
    ]
  },
  {
    id: "cosmic-archer",
    title: "Cosmic Archer",
    slug: "cosmic-archer",
    category: "Akcja",
    isWeb3: false,
    description: "Zostań legendarnym kosmicznym łucznikiem chroniącym portal Base! Odpieraj fale nadlatujących wirusów oraz błędów sieciowych za pomocą precyzyjnych strzałów z plazmowego łuku.",
    howToPlay: "Klikaj/dotykaj i przeciągaj, aby celować i strzelać plazmowymi strzałami. Trafiaj w kolorowe rdzenie wirusów zanim uderzą w dół ekranu!",
    stats: {
      plays: 8943,
      rating: 4.6,
      likes: 541
    },
    achievements: [
      { id: "ca-marksman", title: "Sokole Oko", description: "Zniszcz 5 przeciwników pod rząd bez chybienia", icon: "🎯", points: 15 },
      { id: "ca-defender", title: "Obrońca Base", description: "Przetrwaj 2 minuty nieustannego ataku", icon: "🛡️", points: 25 },
      { id: "ca-conqueror", title: "Pogromca Błędów", description: "Zdobądź ponad 2000 punktów", icon: "👾", points: 40 }
    ]
  },
  {
    id: "cosmic-sniper",
    title: "Cosmic Sniper",
    slug: "cosmic-sniper",
    category: "Akcja",
    isWeb3: true,
    isHot: true,
    description: "Zostań legendarnym strzelcem wyborowym w cybernetycznym pasie L2 sieci Base! Wykorzystaj nowoczesną lunetę snajperską z hybrydowym namierzaniem, ładuj potężne pociski magnetyczne i eliminuj bossów w ich czułych punktach z zabójczym mnożnikiem Combo.",
    howToPlay: "Najedź wskaźnikiem na wroga, aby aktywować automatyczne namierzanie celownika snajperskiego, a następnie kliknij aby wystrzelić pocisk rakietowy. Wykorzystaj unikalne ulepszenia spowolnienia czasu (Matrix Focus) oraz eliminacje multi-kill!",
    stats: {
      plays: 12530,
      rating: 4.9,
      likes: 832
    },
    achievements: [
      { id: "cs-headshot", title: "Zimna Krew", description: "Zlikwiduj bossa jednym, czystym strzałem snajperskim", icon: "👁️", points: 20 },
      { id: "cs-ghost", title: "Duch z Base L2", description: "Osiągnij Combo mnożnik x10 bez żadnej pomyłki", icon: "👻", points: 30 },
      { id: "cs-legend", title: "Pętla Snajperska", description: "Zdobądź 4000 punktów w jednej kampanii", icon: "🔱", points: 45 }
    ]
  },
  {
    id: "base-clicker",
    title: "Base Yield Clicker",
    slug: "base-clicker",
    category: "Clicker",
    isWeb3: true,
    isHot: true,
    description: "Wydobywaj KosmoMonety za pomocą jednego kliknięcia! Rozwijaj cyfrową infrastrukturę, buduj serwerownie, zatrudniaj programistów smart kontraktów, stawiaj węzły L2 i generuj gigantyczny pasywny yield $KSM onchain.",
    howToPlay: "Klikaj wielką monetę Base pośrodku, aby generować KosmoMonety ręcznie. Kupuj ulepszenia z panelu po prawej, aby zwiększyć mnożnik kliknięcia lub generować monety automatycznie co sekundę!",
    stats: {
      plays: 23110,
      rating: 4.9,
      likes: 1890
    },
    achievements: [
      { id: "bc-first-click", title: "Pierwszy Blask", description: "Kliknij monetę po raz pierwszy", icon: "✨", points: 5 },
      { id: "bc-capitalist", title: "Inwestor L2", description: "Zakup pierwsze ulepszenie infrastruktury", icon: "🏗️", points: 15 },
      { id: "bc-yield-king", title: "Król Plonów", description: "Osiągnij generowanie powyżej 100 $KSM na sekundę", icon: "👑", points: 35 }
    ]
  }
];
