// backend/services/aiService.js
const { GoogleGenerativeAI } = require("@google/generative-ai");

// --- FIX: This section initializes the AI model. It must be present. ---
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

/**
 * Generates quiz questions based on a user's request using the AI model.
 * @param {string} userRequest - The user-provided prompt, e.g., "5 hard questions about the solar system".
 * @returns {Promise<Array<Object>>} - A promise that resolves to an array of question objects.
 */
const generateQuestions = async (userRequest) => {
  const finalPrompt = `
    Based on the following user request, create a set of multiple-choice questions.
    User Request: "${userRequest}"

    IMPORTANT: Provide the output in a strict JSON array format. Do not include any text, code block markers, or explanations outside of the raw JSON array.
    Each object in the array must have this exact structure:
    {
      "question": "The question text",
      "options": ["Option A", "Option B", "Option C", "Option D"],
      "correctAnswer": "The exact text of the correct option"
    }
  `;

  try {
    // This line uses the 'model' variable defined at the top of the file
    const result = await model.generateContent(finalPrompt);
    const response = await result.response;
    let text = response.text();

    text = text.replace(/```json/g, "").replace(/```/g, "").trim();

    const questions = JSON.parse(text);
    return questions;
  } catch (error) {
    console.error("AI question generation failed:", error);
    throw new Error("Failed to generate questions from AI service. The AI may have returned an invalid format.");
  }
};

module.exports = { generateQuestions };