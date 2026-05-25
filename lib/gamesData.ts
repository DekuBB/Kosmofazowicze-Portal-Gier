export interface Game {
  slug: string;
  name: string;
  category: string;
  description: string;
  longDescription: string;
  coinYieldRate: number; // KSM coins earned per points unit
  achievements: Achievement[];
  tips: string[];
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  rewardPoints: number; // XP reward
  badgeName?: string;
  icon: string;
}

export const GAMES: Game[] = [
  {
    slug: "stone-balloon",
    name: "Kamienny Balon (Stone Balloon)",
    category: "Zręcznościowe (Arcade)",
    description: "Klasyczna gra zręcznościowa. Rzucaj kamieniami, aby zestrzelić wznoszące się balony i zyskać monety $KSM!",
    longDescription: "Zostałeś wysłany na kosmiczną stację balonową! Twoim zadaniem jest strzelanie kamieniami z procy do kolorowych, napompowanych helem balonów. Każdy balon ma inną prędkość i unikalne właściwości. Poluj na złote balony, aby zyskać podwójne punkty, unikaj czarnych ładunków i zdobywaj nagrody onchain w ekosystemie Kosmo!",
    coinYieldRate: 0.8,
    tips: [
      "Przyciskaj i celuj dokładnie przed poruszający się balon.",
      "Czerwone balony dają 10 punktów, a złote aż 50!",
      "Niebieskie balony spowalniają czas rzutu na 5 sekund."
    ],
    achievements: [
      {
        id: "sb_first_pop",
        title: "Pierwszy Huk",
        description: "Zestrzeliłeś swój pierwszy balon.",
        rewardPoints: 10,
        icon: "🎈"
      },
      {
        id: "sb_sniper",
        title: "Snajper Balonowy",
        description: "Osiągnij wynik powyżej 300 punktów w jednej rozgrywce.",
        rewardPoints: 40,
        badgeName: "Srebrna Proca",
        icon: "🏹"
      },
      {
        id: "sb_gold_hunter",
        title: "Łowca Złota",
        description: "Zestrzel rzadki złoty balon.",
        rewardPoints: 25,
        icon: "🪙"
      }
    ]
  },
  {
    slug: "cosmic-archer",
    name: "Kosmiczny Łucznik (Cosmic Archer)",
    category: "Akcja / Fizyka",
    description: "Grawitacja kosmosu zmienia trajektorię strzał. Trafiaj w tarcze poruszające się na orbicie!",
    longDescription: "Uwolnij swój instynkt łucznika w próżni kosmicznej. Obliczaj kąt i siłę naciągu cięciwy, biorąc pod uwagę rotacyjne działanie grawitacji. Im bliżej środka tarczy trafisz, tym większy mnożnik punktów otrzymujesz. Idealny sprawdzian wyczucia fizyki w 3D!",
    coinYieldRate: 1.0,
    tips: [
      "Kosmiczny wiatr stale zmienia kierunek. Obserwuj wskaźnik na górze ekranu.",
      "Strzał w sam środek (Bullseye!) daje natychmiastowy mnożnik combo x3.",
      "Możesz odbijać strzały od górnej i dolnej granicy ekranu."
    ],
    achievements: [
      {
        id: "ca_bullseye",
        title: "Sokole Oko",
        description: "Traf bezpośrednio w dziesiątkę (Bullseye!).",
        rewardPoints: 15,
        icon: "🎯"
      },
      {
        id: "ca_master",
        title: "Mistrz Grawitacji",
        description: "Zdobądź 500 punktów w warunkach anomalii kosmicznej.",
        rewardPoints: 50,
        badgeName: "Gwiazda Oriona",
        icon: "🌌"
      }
    ]
  },
  {
    slug: "cosmic-sniper",
    name: "Kosmiczny Snajper (Cosmic Sniper)",
    category: "Refleks / Czas",
    description: "Skanuj sektory kosmiczne w poszukiwaniu anomalii i likwiduj cele, zanim uciekną w nadprzestrzeń.",
    longDescription: "Obejmij stery wieżyczki snajperskiej dalekiego zasięgu. Ekran radaru ujawnia szybko poruszające się obiekty zagrożenia. Musisz wykazać się stalowym refleksem, dopasowując ruchome kręgi celownika z sygnaturą energetyczną i odpalać działa impulsowe w ułamku sekundy. Szybkość to klucz!",
    coinYieldRate: 1.2,
    tips: [
      "Nie strzelaj na oślep! Każde chybienie resetuje twój mnożnik serii trafień.",
      "Czerwone cele oznaczają wysokie zagrożenie i dają najwięcej punktów.",
      "Klikaj zaraz po dopasowaniu zielonej strefy celownika (Perfekcyjny Strzał)."
    ],
    achievements: [
      {
        id: "cs_speed_demon",
        title: "Demon Szybkości",
        description: "Zlikwiduj cel w czasie poniżej 0.5 sekundy od jego pojawienia się.",
        rewardPoints: 20,
        icon: "⚡"
      },
      {
        id: "cs_legendary",
        title: "Legendarny Likwidator",
        description: "Osiągnij streak 15 perfect-shotów pod rząd.",
        rewardPoints: 60,
        badgeName: "Neonowy Celownik",
        icon: "💀"
      }
    ]
  },
  {
    slug: "base-clicker",
    name: "Base Generator (Base Clicker)",
    category: "Klikacz / Web3",
    description: "Wytwarzaj monety klikając na logo Base. Kupuj generatory i automatyzuj wydobycie $KSM!",
    longDescription: "Zanurz się w urok radosnego kapitalizmu web3. Klikaj bezpośrednio na wirujący rdzeń blockchainu Base, wydobywając kropelki surowego $KSM. Zakupuj inteligentne kontrakty, uruchamiaj zdecentralizowane boty wydobywcze (zk-miners) i buduj pasywnego giga-imperium onchain w sieci Base!",
    coinYieldRate: 0.1, // Points are clicks/production directly yielding KSM!
    tips: [
      "Inwestuj najpierw w tańsze ulepszenia przyspieszające klikanie automatyczne (L2 Rollups).",
      "Kiedy na ekranie mignie iskra transakcji, kliknij ją szybko, aby zdobyć darmowy booster x10!",
      "Zintegrowanie konta web3 (Portfela) automatycznie dodaje +15% pasywnej wydajności!"
    ],
    achievements: [
      {
        id: "bc_clicker_100",
        title: "Entuzjasta Gazu",
        description: "Kliknij rdzeń Base 100 razy ręcznie.",
        rewardPoints: 10,
        icon: "🖱️"
      },
      {
        id: "bc_miner",
        title: "Szybki Rollup",
        description: "Aktywuj 5 automatycznych botów wydobywczych L2.",
        rewardPoints: 30,
        badgeName: "Mistrz Smart Contractów",
        icon: "⚙️"
      },
      {
        id: "bc_whale",
        title: "Płetwal Portfela",
        description: "Osiągnij pasywną produkcję na poziomie 50 $KSM na sekundę.",
        rewardPoints: 100,
        icon: "🐳"
      }
    ]
  }
];
