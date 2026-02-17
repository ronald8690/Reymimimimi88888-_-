import { GoogleGenAI, Chat, GenerateContentResponse } from "@google/genai";
import { AnalysisResult } from '../types';

const MODEL_NAME_VISION = 'gemini-3-flash-preview';
const MODEL_NAME_CHAT = 'gemini-3-flash-preview';

export const analyzeChart = async (
  base64Image: string,
  balance: number,
  riskPercent: number,
  userPerformance?: { winRate: number, totalTrades: number }
): Promise<AnalysisResult> => {
  
  // Initialize AI Client specifically for this request
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

  // Adaptive Logic based on User History
  let adaptiveInstruction = "";
  if (userPerformance && userPerformance.totalTrades > 2) {
    if (userPerformance.winRate < 40) {
      adaptiveInstruction = "WARNING: User's real win rate is low (<40%). YOU MUST BE EXTREMELY STRICT. Reject any setup that is not A+++ quality. Tighten Stop Losses.";
    } else if (userPerformance.winRate > 70) {
      adaptiveInstruction = "User's real win rate is high (>70%). Continue with current aggressive liquidty targeting.";
    } else {
      adaptiveInstruction = "User's win rate is average. Focus on standard SMC setups.";
    }
  }

  const prompt = `
    ACT AS "SNIPERTRADE V3", AN INSTITUTIONAL TRADING ALGORITHM.

    TASK:
    Analyze the chart image and provide a SINGLE, CLEAR TRADING SIGNAL.
    Do not be ambiguous. If the setup is not perfect, find the closest high-probability scalp setup.

    ADAPTIVE LEARNING CONTEXT:
    ${adaptiveInstruction}

    MANDATORY OUTPUT FORMAT (JSON ONLY):
    {
      "pair": "Detected Pair",
      "timeframe": "Detected Timeframe",
      "status": "BUY" or "SELL" (Avoid 'WAIT' unless chart is unreadable),
      "rejectionReason": null,
      "execution": {
        "entry": number (The ideal price to enter NOW or at limit),
        "sl": number (Stop Loss price - Logical structure level),
        "tp": number (Take Profit price - Next liquidity zone),
        "lotSize": number (Risk Management Calc),
        "riskAmount": number,
        "rrRatio": number
      },
      "visualAnalysis": {
        "strategy": "Simple Strategy Name (e.g., Breakout retest)",
        "marketStructure": "Brief structure note",
        "marketStructureCoords": { "x1": 0, "y1": 0, "x2": 0, "y2": 0 },
        "entryZone": "Zone Name",
        "entryZoneCoords": { "x1": 0, "y1": 0, "x2": 0, "y2": 0 },
        "keyLevel": "Target Level",
        "keyLevelCoords": { "x1": 0, "y1": 0, "x2": 0, "y2": 0 }
      },
      "profitProjection": "1:3 Risk Reward",
      "confidence": 95,
      "winRate": 88
    }

    CONTEXT:
    - Balance: $${balance}
    - Risk: ${riskPercent}%
    
    IMPORTANT:
    - If status is BUY, SL must be LOWER than Entry, TP must be HIGHER.
    - If status is SELL, SL must be HIGHER than Entry, TP must be LOWER.
    - Ensure JSON is valid.
  `;

  try {
    const response: GenerateContentResponse = await ai.models.generateContent({
      model: MODEL_NAME_VISION,
      contents: {
        parts: [
          { inlineData: { mimeType: 'image/png', data: base64Image } },
          { text: prompt }
        ]
      },
      config: {
        responseMimeType: "application/json",
        temperature: 0.1, 
      }
    });

    const text = response.text || "{}";
    const cleanedText = text.replace(/```json|```/g, '').trim();
    const result = JSON.parse(cleanedText) as AnalysisResult;
    
    // Assign a temporary ID if not present, useful for UI keying
    if (!result.id) result.id = Date.now().toString();
    
    return result;
  } catch (error) {
    console.error("Gemini Analysis Error:", error);
    throw new Error("Analysis failed. Please try a clearer image.");
  }
};

export const createChatSession = () => {
  // Initialize AI Client
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  return ai.chats.create({
    model: MODEL_NAME_CHAT,
    config: {
      systemInstruction: "You are XSNIPER V3, an institutional trading mentor. Keep answers short, direct, and actionable.",
    }
  });
};