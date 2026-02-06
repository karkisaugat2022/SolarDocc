
import { GoogleGenAI } from "@google/genai";

// Standard model selection for complex analysis and technical diagnostics
const ANALYSIS_MODEL = 'gemini-3-pro-preview';
const CHAT_MODEL = 'gemini-3-pro-preview';

export const analyzePanelImage = async (thermalBase64: string, visualBase64?: string): Promise<string | undefined> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  const prompt = `You are a professional Solar PV Inspector. Analyze these images of a solar panel installation.
  ${visualBase64 ? 'Image 1 is THERMAL (IR). Image 2 is VISUAL (RGB).' : 'This is a THERMAL (IR) image.'}
  
  TASK:
  1. Identify technical defects (Hotspots, Diode failures, Cracks, Soiling).
  2. Cross-reference: If there is a hotspot on thermal, check if it corresponds to bird droppings or shadows on the visual image.
  
  Respond in this EXACT format:
  ### ANALYSIS REPORT
  - **PRIMARY FINDING**: [Main issue]
  - **SEVERITY**: [Critical/High/Medium/Low]
  - **DELTA T**: [Approx temperature difference in °C if applicable]
  - **VISUAL EVIDENCE**: [Briefly compare RGB vs Thermal]
  - **RECOMMENDATION**: [Technical action]
  - **EXPLANATION**: [Technical reasoning]`;

  const parts: any[] = [
    { inlineData: { mimeType: 'image/jpeg', data: thermalBase64 } }
  ];

  if (visualBase64) {
    parts.push({ inlineData: { mimeType: 'image/jpeg', data: visualBase64 } });
  }

  parts.push({ text: prompt });

  // Use the recommended contents structure (Content object with parts array)
  const response = await ai.models.generateContent({
    model: ANALYSIS_MODEL,
    contents: { parts }
  });

  return response.text;
};

// Fixed history parameter type: changed parts from tuple [{ text: string }] to array { text: string }[] 
// to satisfy standard array mapping and prevent "Target requires 1 element" errors.
export const chatWithAI = async (message: string, history: { role: 'user' | 'model', parts: { text: string }[] }[]): Promise<string | undefined> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  const chat = ai.chats.create({
    model: CHAT_MODEL,
    history: history as any, // Casting to any to ensure compatibility with SDK internal Content type
    config: {
      systemInstruction: 'You are SolarDoc Expert, a specialist in photovoltaic systems and maintenance. Provide technical and professional advice.',
    }
  });
  
  const response = await chat.sendMessage({ message });
  return response.text;
};
