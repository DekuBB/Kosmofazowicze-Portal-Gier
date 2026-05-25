import React from "react";
import type { Metadata } from "next";
import "./globals.css";
import { GamePlatformProvider } from "../context/GamePlatformContext";

export const metadata: Metadata = {
  title: "Kosmo Games Web3 Platform",
  description: "Zagraj w mini-gry, rzucaj wyzwania onchain, zbieraj monety $KSM i wejdź do świata gier Web3 w sieci Base!",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="pl">
      <body className="antialiased min-h-screen bg-slate-950 text-slate-100">
        <GamePlatformProvider>
          {children}
        </GamePlatformProvider>
      </body>
    </html>
  );
}
