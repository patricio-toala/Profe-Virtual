import { GoogleGenAI } from "@google/genai";
import { Message } from "../types";
import { SYSTEM_PROMPT } from "../constants";

// Initialize Gemini Client
// Note: The API key is expected to be in process.env.API_KEY as per instructions.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const sendMessageToGemini = async (history: Message[], userMessage: string): Promise<string> => {
  try {
    // Construct the conversation history for the model
    // We filter out any potential error messages from the UI history before sending to model
    const contents = history
      .filter(msg => msg.role === 'user' || msg.role === 'model')
      .map((msg) => ({
        role: msg.role,
        parts: [{ text: msg.text }],
      }));

    // Add the new user message
    contents.push({
      role: 'user',
      parts: [{ text: userMessage }],
    });

    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-preview',
      contents: contents,
      config: {
        systemInstruction: SYSTEM_PROMPT,
        thinkingConfig: { thinkingBudget: 1024 }, // Enable thinking for better pedagogical reasoning
        temperature: 0.7,
      },
    });

    return response.text || "Lo siento, no pude generar una respuesta en este momento.";
  } catch (error) {
    console.error("Error communicating with Gemini:", error);
    throw new Error("Hubo un error al conectar con el profesor virtual.");
  }
};
