const express = require("express");
const router = express.Router();
const { analyzeResume } = require("../utils/nlp"); // Import NLP functions

// POST route to analyze resume and job description
router.post("/analyze", async (req, res) => {
  try {
    const { resumeText, jobDescriptionText } = req.body;

    if (!resumeText || !jobDescriptionText) {
      return res
        .status(400)
        .json({ error: "Resume and job description text are required." });
    }

    // Perform NLP analysis and generate suggestions
    const analysisResult = await analyzeResume(resumeText, jobDescriptionText);
    // console.log(analysisResult)
    res.status(200).json(analysisResult);
  } catch (error) {
    console.error("Error analyzing resume:", error);
    res.status(500).json({ error: "Failed to analyze resume." });
  }
});

module.exports = router;
