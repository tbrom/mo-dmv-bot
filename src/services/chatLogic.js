export const getInitialMessage = () => {
  return {
    id: 1,
    text: "Hello! I'm your Missouri DMV virtual assistant, powered by Google's Gemini LLM! How can I help you today?",
    sender: 'bot'
  };
};

export const generateResponse = async (inputText, sessionId) => {
  try {
    const response = await fetch('http://localhost:3000/api/chat', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ message: inputText, sessionId }),
    });
    
    if (!response.ok) {
        throw new Error(`API error ${response.status}`);
    }

    const data = await response.json();
    return {
      id: Date.now(),
      sender: 'bot',
      text: data.text || "Sorry, I am having trouble connecting to my brain right now.",
    };
  } catch (err) {
    console.error(err);
    return {
      id: Date.now(),
      sender: 'bot',
      text: "Error connecting to the Express backend API. Please make sure the server is running on port 3000 and the GEMINI_API_KEY is configured.",
    };
  }
};
