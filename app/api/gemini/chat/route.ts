import { NextResponse } from "next/server";
import { GoogleGenAI } from "@google/genai";

export async function POST(req: Request) {
  try {
    const { username, level, balance, badges, unlockedAchievements } = await req.json();

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { response: "Brak skonfigurowanego klucza API (GEMINI_API_KEY) w panelu Settings > Secrets. Proszę go dodać, aby uruchomić Wyrocznię AI!" },
        { status: 200 } // Return status 200 with fallback so the app does not crash
      );
    }

    // Initialize modern @google/genai SDK with AIStudio-build header telemetry
    const ai = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build"
        }
      }
    });

    const systemPrompt = `Jesteś zaawansowaną Wyrocznią AI o nazwie "Kosmo Oracle v3" dla platformy gier Web3.
Twoim celem jest analizowanie statystyk gracza, dawanie mu unikalnych, zabawnych i zindywidualizowanych porad, prognoz finansowych "onchain" na sieci Base (w humorystycznym tonie) oraz sprytnych technik polepszania wyników w grach.

Zwróć odpowiedź w języku POLSKIM w ładnie sformatowanych akapitach. Dodaj odrobinę klimatu sci-fi i gamingowej terminologii blockchain (np. smart kontrakty, transakcje rollup, gas fee, byki, delfiny).

Dane gracza do analizy:
- Nazwa użytkownika: ${username}
- Poziom gracza: ${level}
- Saldo monet $KSM: ${balance} KSM
- Kupione prestiżowe odznaki: ${badges?.join(", ") || "brak"}
- Odblokowane osiągnięcia: ${unlockedAchievements?.join(", ") || "brak"}`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: [
        { role: "user", parts: [{ text: systemPrompt }] }
      ]
    });

    const responseText = response.text || "Wyrocznia milczy... Spróbuj ponownie za chwilę.";

    return NextResponse.json({ response: responseText });
  } catch (error: any) {
    console.error("Gemini API Error:", error);
    return NextResponse.json(
      { response: `Wyrocznia napotkała błąd przesyłu danych: ${error?.message || error}` },
      { status: 500 }
    );
  }
}
