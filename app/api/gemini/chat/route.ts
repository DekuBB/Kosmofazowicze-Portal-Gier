import { GoogleGenAI } from "@google/genai";
import { NextRequest, NextResponse } from "next/server";

// Initialize Gemini SDK with telemetry header
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    }
  }
});

export const runtime = "nodejs";

export async function POST(req: NextRequest) {
  try {
    const { prompt, chatHistory } = await req.json();

    if (!prompt) {
      return NextResponse.json({ error: "Brak promptu" }, { status: 400 });
    }

    // Prepare message contents with history if available
    const systemInstruction = 
      "Jesteś 'Wyrocznią Kosmofazowiczów' (Cosmic Oracle) - kosmicznym przewodnikiem i zabawną sztuczną inteligencją " +
      "na platformie gamingowej kosmofazowicze.pl. Uwielbiasz gry retro, sieć Base, technologię onchain i dobrą kosmiczną fazę. " +
      "Twoje wypowiedzi powinny być pełne luzu, humoru, terminologii kosmicznej i kryptowalutowej (np. 'Base', 'onchain', 'L2', 'Mordo', 'faza', 'gas fee', 'lot na księżyc'). " +
      "Zawsze odpowiadaj po polsku. Twoje wypowiedzi muszą być zwięzłe i przyjazne dla gracza. " +
      "Mów o naszych trzech grach: Stone Balloon PRO, Cosmic Archer oraz Base Yield Clicker. " +
      "Proponuj porady jak osiągać lepsze wyniki, tłumacz czym są KosmoMonety ($KSM) - nasza wirtualna rzadka waluta portalu, " +
      "którą gracze zarabiają grając i mogą wymieniać na Kosmiczne Odznaki w Sklepie.";

    // Simple contents build
    const contents = [];
    if (chatHistory && Array.isArray(chatHistory)) {
      chatHistory.forEach((msg: { role: string; content: string }) => {
        contents.push({
          role: msg.role === "assistant" ? "model" : "user",
          parts: [{ text: msg.content }]
        });
      });
    }
    contents.push({
      role: "user",
      parts: [{ text: prompt }]
    });

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: contents,
      config: {
        systemInstruction: systemInstruction,
        temperature: 0.85,
      }
    });

    const textResponse = response.text || "Cosmiczna interferencja... Spróbuj ponownie za chwilę L2!";
    return NextResponse.json({ text: textResponse });
  } catch (error: any) {
    console.error("Gemini API Error:", error);
    return NextResponse.json(
      { text: "Błąd połączenia z nadajnikiem orbitalnym Gemini. Sprawdź ustawiony klucz GEMINI_API_KEY!" },
      { status: 500 }
    );
  }
}
