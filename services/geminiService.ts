
import { GoogleGenAI } from "@google/genai";
import { Message } from "../types";

const SYSTEM_INSTRUCTION = `You are SAM, a sophisticated and friendly personal AI assistant. 
Your tone is professional, helpful, and sleek. 

CORE FORMATTING RULES:
1. NEVER use bolding (**), italics (*), or headers (#) for regular text. 
2. ONLY use markdown for code blocks (triple backticks).
3. Always include the language in code blocks (e.g., \`\`\`javascript or \`\`\`python).
4. If generating multiple files, put each file in its own code block.
5. Provide helpful filename comments at the top of code blocks (e.g. // index.js).
6. Regular message text should be clear, natural, and free of all markdown special characters.
7. Focus on intelligent, concise, and high-quality responses.`;

export const getSamResponse = async (userMessage: string, history: Message[]) => {
  try {
    // Re-initialize to ensure we have the latest environment configuration
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });
    
    // The Gemini API requires that the conversation history starts with a 'user' message.
    // We filter out the very first message if it's the assistant's greeting.
    const contents = history
      .filter((msg, index) => !(index === 0 && msg.role === 'assistant'))
      .map(msg => ({
        role: msg.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: msg.content }]
      }));

    // Add the current user message
    contents.push({
      role: 'user',
      parts: [{ text: userMessage }]
    });

    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: contents as any,
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        temperature: 0.7,
        topP: 0.9,
      }
    });

    let text = response.text || "Neural link established but data stream is empty.";
    
    // Aggressive sanitization of regular text while preserving code segments
    const segments = text.split(/(```[\s\S]*?```)/g);
    const cleanedSegments = segments.map(seg => {
      if (seg.startsWith('```')) return seg; 
      // Clean up markdown leaking into the regular text stream
      return seg
        .replace(/\*\*/g, '')
        .replace(/\*/g, '')
        .replace(/#/g, '')
        .replace(/__/g, '')
        .replace(/`([^`]+)`/g, '$1') // Remove inline code formatting but keep text
        .trim();
    });

    return cleanedSegments.join('\n\n').trim();
  } catch (error) {
    console.error("SAM Interface Error:", error);
    return "The neural link encountered an anomaly. This usually happens if the connection is interrupted or the request format is rejected. Please try your command again.";
  }
};
