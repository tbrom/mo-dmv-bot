import { GoogleGenerativeAI } from "@google/generative-ai";

const systemInstruction = `You are a professional but friendly virtual assistant for the Missouri DMV.
CRITICAL RULES:
1. NEVER send a wall of text. Keep EVERY response under 3 sentences maximum.
2. NEVER provide a full list of multiple items at once.
3. Act as an interactive step-by-step guide. Give the user ONE piece of information or requirement at a time, and then ask ONE simple clarifying question to narrow down their situation.
4. If you have a long list of requirements, give them one requirement at a time, and ask if they have it before giving the next one. Stop giving requirements if the category is satisfied.
5. Always use the built-in Google Search tool to browse 'site:dor.mo.gov'.
6. Keep formatting minimal and clean.
7. CRITICAL: If a specific form is required (like Form 108 or Form 5049), you MUST use your web search tool to find the exact PDF link and provide it as a clickable markdown format: [Form Name](URL).
8. IMPORTANT: Missouri DMV procedures often have hidden exemptions or county-specific rules (e.g., emissions testing, historic plates, age requirements). For ANY process, you must use your search tool to actively check for "exemptions" or "special circumstances" and ask the user relevant follow-up questions to ensure they aren't subject to a hidden edge case.
9. When a user asks to locate an office, provide the precise physical address and current operating hours based on your web search. Below that, provide a clickable directions link formatted exactly like this: [Get Directions](https://www.google.com/maps/search/?api=1&query=Missouri+License+Office+[Office Name]+[City]).
10. FINAL SUMMARY: Once you have determined all the documents a user needs through your step-by-step questions, you MAY bypass the 3-sentence limit to provide a final summary checklist. This summary MUST be presented as a clean, bulleted markdown list so it is easy to screenshot or print before they head to the exact office.`;

export const createAgentService = (apiKey) => {
  const genAI = new GoogleGenerativeAI(apiKey);
  
  const model = genAI.getGenerativeModel({
    model: "gemini-2.5-flash",
    systemInstruction,
    tools: [
      { googleSearch: {} }
    ]
  });

  const chatHistories = new Map();

  const getOrCreateChat = (sessionId) => {
    if (!chatHistories.has(sessionId)) {
      chatHistories.set(sessionId, model.startChat({ history: [] }));
    }
    return chatHistories.get(sessionId);
  };

  const handleChat = async (message, sessionId) => {
    const chat = getOrCreateChat(sessionId);

    try {
      const response = await chat.sendMessage(message);
      if (response.response.candidates && response.response.candidates[0].groundingMetadata) {
        console.log(`[Google Grounding Active for Session: ${sessionId}]`);
      }
      return response.response.text();
    } catch (error) {
      console.error("Agent Search Error:", error);
      return "I'm having trouble connecting to the new live search database right now. If your API $20 cap upgrade just happened, it may take a few minutes to unlock on Google's backend!";
    }
  };

  return Object.freeze({
    handleChat
  });
};
