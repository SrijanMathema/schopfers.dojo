
import { GoogleGenAI, Type } from "@google/genai";

// Always use named parameter and direct environment variable access
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const getSmartSubstitutionAdvice = async (exerciseName: string) => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `User is performing ${exerciseName} but needs more information or a different alternative. Give 2-3 sentences of coaching advice on form and suggest one more unique alternative exercise.`,
      config: {
        temperature: 0.7,
      }
    });
    // response.text is a property, not a method
    return response.text;
  } catch (error) {
    console.error("Gemini Error:", error);
    return "Keep focusing on progressive overload and strict form!";
  }
};

export const analyzeProgress = async (history: any) => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Based on this workout history: ${JSON.stringify(history)}, give a very short motivational insight about their strength progress.`,
      config: {
        temperature: 0.5,
      }
    });
    // response.text is a property, not a method
    return response.text;
  } catch (error) {
    return "Consistency is key to results. Keep moving!";
  }
};
