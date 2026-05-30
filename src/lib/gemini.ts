import { useStore } from '../store';

/**
 * Helper to perform HTTP post requests to Gemini API using v1beta
 */
async function callGemini(prompt: string, jsonMode: boolean = false): Promise<any> {
  const apiKey = useStore.getState().apiKey;
  if (!apiKey) {
    throw new Error("Please configure your Gemini API Key in Settings first.");
  }

  const modelName = useStore.getState().modelName || 'gemini-1.5-pro';
  
  // v1beta is required for dynamic next-gen models like gemini-2.5-flash and handles JSON mode perfectly
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${modelName}:generateContent?key=${apiKey}`;

  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        contents: [
          {
            parts: [{ text: prompt }]
          }
        ],
        generationConfig: jsonMode ? {
          responseMimeType: "application/json"
        } : undefined
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      const errMsg = data.error?.message || `API request failed with status ${response.status}`;
      throw new Error(errMsg);
    }

    if (!data.candidates || data.candidates.length === 0) {
      throw new Error("No response candidates returned by Gemini.");
    }

    const responseText = data.candidates[0].content.parts[0].text;

    if (jsonMode) {
      try {
        return JSON.parse(responseText);
      } catch (parseErr) {
        console.error("Gemini returned invalid JSON:", responseText);
        throw new Error("Failed to parse AI response as valid JSON.");
      }
    }

    return responseText;
  } catch (err: any) {
    console.error("Gemini API Error:", err);
    throw new Error(err.message || "An unexpected error occurred while communicating with Gemini API.");
  }
}

/**
 * Analyzes syllabus and creates an structured day-by-day plan of exactly durationDays
 */
export const analyzeSyllabus = async (syllabusText: string, durationDays: number = 4) => {
  const prompt = `You are an expert curriculum designer and AI tutor.
Your goal is to take the following syllabus text or study topics and break them down into a highly structured day-by-day learning plan spanning exactly ${durationDays} days.

Syllabus Text:
"""
${syllabusText}
"""

Format the response as a single valid JSON object containing:
- "title": A catchy, high-yield title for this study plan.
- "dailyPlans": An array of exactly ${durationDays} daily plan objects.
  Each daily plan object must contain:
  - "day": The sequential day number (starting at 1).
  - "topics": An array of 1 to 3 topic objects for that day.
    Each topic object must contain:
    - "id": A unique string ID (e.g. "d1-t1", "d1-t2").
    - "title": A clear topic name.
    - "description": A detailed educational breakdown of this topic in GitHub-flavored Markdown. Explain core concepts deeply, clearly, and engagingly. Include bullet points, numbered guides, or explanations. Avoid brief placeholders.
    - "examples": An array of 1 to 3 practical, concrete real-world examples or code snippets demonstrating the topic.
    - "completed": false (boolean).

Generate highly structured, premium-quality content for each day so that the student learns the concepts thoroughly.
Do not include any outer markdown formatting, only valid raw JSON matching this schema.`;

  return await callGemini(prompt, true);
};

/**
 * Generates 5 conceptual multiple-choice quiz questions based on completed topics
 */
export const generateQuiz = async (topics: any[]) => {
  const prompt = `You are an expert AI tutor. Generate a highly effective conceptual daily quiz based on the following topics:
${JSON.stringify(topics)}

Create exactly 5 high-quality multiple-choice questions testing core concepts, edge cases, and practical understanding of these topics.

Format the response as a single valid JSON object containing:
- "questions": An array of exactly 5 question objects.
  Each question object must contain:
  - "id": A unique string ID (e.g. "q1", "q2").
  - "questionText": The text of the question.
  - "options": An array of exactly 4 plausible choices.
  - "correctAnswerIndex": The 0-based index of the correct option (0, 1, 2, or 3).
  - "explanation": A detailed, clear explanation explaining *why* the correct answer is correct and why the others are not, formatted in plain text.

Do not include any outer markdown, only valid raw JSON.`;

  return await callGemini(prompt, true);
};

/**
 * Generates 6-8 digital flashcards for active recall study based on daily topics
 */
export const generateFlashcards = async (topics: any[]) => {
  const prompt = `You are an expert AI tutor designed to create active-recall study aids.
Generate exactly 6 to 8 digital flashcards for the following topics:
${JSON.stringify(topics)}

Each flashcard should target a core concept, key term, formula, or coding pattern. The "front" should be a clear, direct question or term. The "back" should be a concise but thorough definition, explanation, or code snippet.

Format the response as a single valid JSON object containing:
- "flashcards": An array of flashcard objects.
  Each flashcard object must contain:
  - "id": A unique string ID (e.g., "fc1", "fc2").
  - "front": The text for the front of the card.
  - "back": The text for the back of the card.

Do not include any outer markdown, only valid raw JSON.`;

  return await callGemini(prompt, true);
};

/**
 * Answers student questions inside the chat tutor component
 */
export const askQuestion = async (topicTitle: string, question: string) => {
  const prompt = `You are an expert, encouraging, and friendly AI Tutor. The student is learning about "${topicTitle}" and has asked this question:
"${question}"

Provide a deep, engaging, and clear explanation using analogies, real-world examples, and code snippets where appropriate. Format your response beautifully in GitHub-flavored Markdown. Keep your tone encouraging and helpful.`;

  return await callGemini(prompt, false);
};
