import type {Metadata} from 'next';
import './globals.css'; // Global styles
import { GamePlatformProvider } from '../context/GamePlatformContext';

export const metadata: Metadata = {
  title: 'Kosmofazowicze - Kosmiczny Portal Gier Base Web3',
  description: 'Zagraj w niesamowite kosmiczne gry, zdobywaj KosmoMonety ($KSM) oraz bierz udział w onchainowych wyzwaniach na sieci Base.',
};

export default function RootLayout({children}: {children: React.ReactNode}) {
  return (
    <html lang="pl">
      <body suppressHydrationWarning>
        <GamePlatformProvider>
          {children}
        </GamePlatformProvider>
      </body>
    </html>
  );
}
