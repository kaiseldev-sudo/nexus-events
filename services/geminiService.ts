import { GoogleGenAI, Type } from "@google/genai";
import { AIPromptRequest } from "../types";

const apiKey = process.env.API_KEY || '';
const ai = new GoogleGenAI({ apiKey });

export interface TagSuggestion {
    tag: string;
    confidence: number;
}

export const generateEventDescription = async (details: AIPromptRequest): Promise<string> => {
  try {
    const prompt = `
      You are a professional copywriter for a futuristic event platform called "Nexus".
      Write a compelling, exciting, and modern event description (max 150 words) for the following event:
      
      Event Title: ${details.title}
      Date: ${details.date}
      Location: ${details.location}
      Category: ${details.category}
      Desired Vibe: ${details.vibe}

      The description should highlight the unique experience and encourage people to join. 
      Do not include markdown formatting like **bold** or # headers, just plain text paragraphs.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });

    return response.text || "Join us for an unforgettable experience.";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "Experience the future at this event. Join us for a day of innovation and connection.";
  }
};

export const suggestEventTags = async (description: string): Promise<TagSuggestion[]> => {
    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: `Generate 5 short, punchy hashtags/keywords for an event with this description: "${description}". For each tag, provide a confidence score (0-100) representing its relevance.`,
            config: {
                responseMimeType: "application/json",
                responseSchema: {
                    type: Type.ARRAY,
                    items: {
                        type: Type.OBJECT,
                        properties: {
                            tag: { type: Type.STRING },
                            confidence: { type: Type.NUMBER }
                        },
                        required: ["tag", "confidence"]
                    }
                }
            }
        });
        
        const text = response.text || "[]";
        const tags = JSON.parse(text) as TagSuggestion[];
        return tags.slice(0, 5);
    } catch (error) {
        console.error("AI Tag Suggestion Error:", error);
        return [
            { tag: "Innovation", confidence: 95 },
            { tag: "Future", confidence: 88 },
            { tag: "Community", confidence: 82 }
        ];
    }
}