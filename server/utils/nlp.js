// server/utils/nlp.js
const { Groq } = require("groq-sdk");
require('dotenv').config()

const groqApiKey = process.env.GROQ_API_KEY;

if (!groqApiKey) {
  console.error(
    "Error: GROQ_API_KEY environment variable not set. Groq integration will not work."
  );
}

const groq = groqApiKey ? new Groq({ apiKey: groqApiKey }) : null;

async function analyzeResume(resumeText, jobDescriptionText) {
  if (!groq) {
    return {
      missingKeywords: [],
      suggestions: [
        "Groq API key not configured. Using basic keyword matching.",
      ],
      debug: { groqEnabled: false },
    };
  }

  try {
    // Define a prompt for Groq to extract key skills and identify missing ones.
    const prompt = `
        I have a resume and a job description.  Please extract the key skills mentioned in the job description and compare them to the skills listed or implied in the resume.

        Job Description:
        ${jobDescriptionText}

        Resume:
        ${resumeText}

        Based on the information provided, identify the top 5 skills from the job description that are missing or underemphasized in the resume.  Provide specific suggestions on how to improve the resume to better match the job description.  Format your response as a list of concise suggestions. Try to make the response in markdown language
        `;

    const chatCompletion = await groq.chat.completions.create({
      model: "llama3-70b-8192", // Or another appropriate Groq model
      messages: [{ role: "user", content: prompt }],
      max_tokens: 5000, // Adjust as needed
      temperature: 0.7, // Adjust for desired creativity
    });

    const groqResponse = chatCompletion.choices[0].message.content;
    // console.log(groqResponse)
    // Process Groq's response to extract suggestions.  This assumes Groq returns a list-like format.
    const suggestions = groqResponse
      .split("\n")
      .filter((line) => line.trim() !== "")
      .map((line) => line.trim()); // Clean up the suggestions

    // console.log(suggestions)
    return {
      missingKeywords: [], // Groq handles the keyword identification
      suggestions: suggestions,
      debug: {
        groqEnabled: true,
        groqResponse: groqResponse, // Include raw response for debugging
        prompt: prompt,
      },
    };
  } catch (error) {
    console.error("Error calling Groq API:", error);
    return {
      missingKeywords: [],
      suggestions: [
        "Error communicating with Groq API.  Please check your API key and internet connection.",
      ],
      debug: {
        groqEnabled: true,
        groqError: error.message,
      },
    };
  }
}

module.exports = { analyzeResume };
