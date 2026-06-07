// services/llmService.js
// Prefer routing LLM calls through the backend before production use.
// EXPO_PUBLIC_* values are bundled into the app and are not secret.
const GEMINI_API_KEY = process.env.EXPO_PUBLIC_GEMINI_API_KEY;

const GEMINI_API_ENDPOINT = `https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key=${GEMINI_API_KEY}`;

export const generateWorkoutSuggestion = async (goal, time, level) => {
  if (!GEMINI_API_KEY) {
    throw new Error('Gemini is not configured. Set EXPO_PUBLIC_GEMINI_API_KEY for local experiments or move LLM calls to the backend.');
  }

  const prompt = `Generate a ${level} level workout suggestion for ${goal} in ${time} minutes.
  Include:
  - a short description of the workout type
  - 3-5 exercises with sets and reps/duration
  - a quick safety tip.
  Format the response as clear, readable text.`;

  try {
    const response = await fetch(GEMINI_API_ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        contents: [{
          parts: [{
            text: prompt
          }]
        }],
        generationConfig: {
          temperature: 0.7,
          topK: 40,
          topP: 0.95,
          maxOutputTokens: 200,
        },
      }),
    });

    if (!response.ok) {
      const errorData = await response.json();
      console.error("Gemini API Error: ", errorData);
      throw new Error(`Gemini API request failed: ${response.status} - ${errorData.error.message || 'Unknown error'}`);
    }

    const data = await response.json();
    if (data.candidates && data.candidates.length > 0 && data.candidates[0].content && data.candidates[0].content.parts && data.candidates[0].content.parts.length > 0) {
      return data.candidates[0].content.parts[0].text;
    } else {
      console.warn("Gemini API response format unexpected:", data);
      return "No suggestion found. Please try a different prompt.";
    }

  } catch (error) {
    console.error("LLM Service Error: ", error);
    throw new Error(`Could not generate workout suggestion: ${error.message}`);
  }
};
