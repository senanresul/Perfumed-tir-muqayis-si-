
import { GoogleGenAI, Type } from "@google/genai";
import { ComparisonResult } from "../types";

export const comparePerfumes = async (
  p1: string, 
  p2: string, 
  img1?: string, 
  img2?: string
): Promise<ComparisonResult> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
  
  const prompt = `İki ətiri ("${p1}" və "${p2}") ətraflı şəkildə Azərbaycan dilində müqayisə et. 
  Bütün sahələri (notlar, tövsiyələr, təsvirlər) YALNIZ Azərbaycan dilində yaz. 
  Məlumatlara aşağıdakıları daxil et:
  1. Hər iki ətir üçün tam notlar və performans göstəriciləri (1-10 arası).
  2. Bu iki ətirin bir-birinə nə qədər bənzədiyini faizlə (0-100%).
  3. Bənzərliyin SƏBƏBİ (Nəyə görə bir-birinə bənzəyirlər? Ortaq notlar və ya DNA haqqında qısa izah).
  4. Məşhur əttarların bu ətirlər haqqında verdiyi rəylər.
  5. Alternativ seçimlər: Bu ətirləri bəyənən biri üçün başqa hansı 2 ətir tövsiyə olunur və niyə?`;

  const parts: any[] = [{ text: prompt }];

  if (img1) {
    parts.push({
      inlineData: {
        mimeType: "image/jpeg",
        data: img1.split(',')[1]
      }
    });
    parts.push({ text: `Birinci ətirin fotosu: ${p1}` });
  }

  if (img2) {
    parts.push({
      inlineData: {
        mimeType: "image/jpeg",
        data: img2.split(',')[1]
      }
    });
    parts.push({ text: `İkinci ətirin fotosu: ${p2}` });
  }

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: [{ parts }],
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          perfume1: {
            type: Type.OBJECT,
            properties: {
              brand: { type: Type.STRING },
              name: { type: Type.STRING },
              year: { type: Type.STRING },
              concentration: { type: Type.STRING },
              family: { type: Type.STRING },
              topNotes: { type: Type.ARRAY, items: { type: Type.STRING } },
              heartNotes: { type: Type.ARRAY, items: { type: Type.STRING } },
              baseNotes: { type: Type.ARRAY, items: { type: Type.STRING } },
              performance: {
                type: Type.OBJECT,
                properties: {
                  longevity: { type: Type.NUMBER },
                  sillage: { type: Type.NUMBER },
                  projection: { type: Type.NUMBER }
                },
                required: ["longevity", "sillage", "projection"]
              },
              bestUsed: {
                type: Type.OBJECT,
                properties: {
                  seasons: { type: Type.ARRAY, items: { type: Type.STRING } },
                  timeOfDay: { type: Type.STRING },
                  occasion: { type: Type.STRING }
                },
                required: ["seasons", "timeOfDay", "occasion"]
              }
            },
            required: ["brand", "name", "year", "concentration", "family", "topNotes", "heartNotes", "baseNotes", "performance", "bestUsed"]
          },
          perfume2: {
            type: Type.OBJECT,
            properties: {
              brand: { type: Type.STRING },
              name: { type: Type.STRING },
              year: { type: Type.STRING },
              concentration: { type: Type.STRING },
              family: { type: Type.STRING },
              topNotes: { type: Type.ARRAY, items: { type: Type.STRING } },
              heartNotes: { type: Type.ARRAY, items: { type: Type.STRING } },
              baseNotes: { type: Type.ARRAY, items: { type: Type.STRING } },
              performance: {
                type: Type.OBJECT,
                properties: {
                  longevity: { type: Type.NUMBER },
                  sillage: { type: Type.NUMBER },
                  projection: { type: Type.NUMBER }
                },
                required: ["longevity", "sillage", "projection"]
              },
              bestUsed: {
                type: Type.OBJECT,
                properties: {
                  seasons: { type: Type.ARRAY, items: { type: Type.STRING } },
                  timeOfDay: { type: Type.STRING },
                  occasion: { type: Type.STRING }
                },
                required: ["seasons", "timeOfDay", "occasion"]
              }
            },
            required: ["brand", "name", "year", "concentration", "family", "topNotes", "heartNotes", "baseNotes", "performance", "bestUsed"]
          },
          differenceSummary: { type: Type.STRING },
          recommendation: { type: Type.STRING },
          similarityPercentage: { type: Type.NUMBER },
          similarityReason: { type: Type.STRING },
          expertOpinions: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                perfumer: { type: Type.STRING },
                quote: { type: Type.STRING }
              },
              required: ["perfumer", "quote"]
            }
          },
          alternativeRecommendations: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                name: { type: Type.STRING },
                reason: { type: Type.STRING }
              },
              required: ["name", "reason"]
            }
          }
        },
        required: ["perfume1", "perfume2", "differenceSummary", "recommendation", "similarityPercentage", "similarityReason", "expertOpinions", "alternativeRecommendations"]
      }
    }
  });

  try {
    return JSON.parse(response.text.trim()) as ComparisonResult;
  } catch (error) {
    console.error("JSON parsing error:", error);
    throw new Error("Məlumat emal edilərkən xəta baş verdi.");
  }
};
