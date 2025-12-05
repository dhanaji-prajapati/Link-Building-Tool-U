import { GoogleGenAI, Type } from "@google/genai";

// We strictly avoid asking for API Key in UI, but check if it exists in env (or simulate for demo purposes if not)
const apiKey = process.env.API_KEY || ''; 

// If no key is present, we will gracefully degrade or mock the response in the UI layer
// but here we define the real service logic.

export const analyzeBacklinkOpportunity = async (url: string, category: string) => {
  if (!apiKey) {
    console.warn("Gemini API Key not found. Returning mock analysis.");
    return {
      score: 85,
      reasoning: "Mock analysis: Domain looks relevant to the category. Good authority signals.",
      suggestedTypes: ["Guest Post", "Resource Page"]
    };
  }

  try {
    const ai = new GoogleGenAI({ apiKey });
    const model = "gemini-2.5-flash";
    
    const prompt = `
      Analyze the potential value of a backlink from the website "${url}" for a project in the "${category}" category.
      Provide a relevance score (0-100), a short reasoning summary, and suggested backlink types.
      Respond in JSON format.
    `;

    const response = await ai.models.generateContent({
      model,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            score: { type: Type.NUMBER },
            reasoning: { type: Type.STRING },
            suggestedTypes: { 
              type: Type.ARRAY, 
              items: { type: Type.STRING } 
            }
          }
        }
      }
    });

    return JSON.parse(response.text);
  } catch (error) {
    console.error("Gemini analysis failed", error);
    throw error;
  }
};
