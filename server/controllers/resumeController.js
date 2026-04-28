const Resume = require('../models/Resume');
const { parseFile } = require('../utils/fileParser');
const { analyzeResume, matchJobDescription } = require('../services/aiService');

const uploadAndAnalyze = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded' });
    }

    const { mimetype, buffer } = req.file;
    const extractedText = await parseFile(buffer, mimetype);

    let analysisResult;
    try {
        analysisResult = await analyzeResume(extractedText);
    } catch (aiError) {
        // Fallback for demo if API key not present or fails
        console.error(aiError);
        analysisResult = {
            score: 70,
            scoreExplanation: "Fallback score due to AI service unavailability.",
            skills: ["JavaScript", "React", "Node.js"],
            experience: [],
            education: [],
            projects: [],
            strengths: ["Clear structure"],
            weaknesses: ["Needs more quantifiable achievements"],
            missingSkills: ["Cloud Technologies"],
            vagueSentences: []
        };
    }

    const resume = await Resume.create({
      extractedText,
      analysisResult,
      score: analysisResult.score || 0
    });

    res.status(201).json(resume);
  } catch (error) {
    console.error('UPLOAD ERROR:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const matchJob = async (req, res) => {
  try {
    const { resumeId, jobDescription } = req.body;
    
    const resume = await Resume.findOne({ _id: resumeId });
    if (!resume) {
      return res.status(404).json({ message: 'Resume not found' });
    }

    let jobMatchResult;
    try {
        jobMatchResult = await matchJobDescription(resume.extractedText, jobDescription);
    } catch (aiError) {
         jobMatchResult = {
            matchPercentage: 50,
            missingSkills: ["Specific required skill"],
            gapAnalysis: "Fallback analysis.",
            suggestions: ["Add more details about the required skills."]
         };
    }

    resume.jobDescription = jobDescription;
    resume.jobMatchResult = jobMatchResult;
    await resume.save();

    res.json(resume);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const getHistory = async (req, res) => {
  try {
    const resumes = await Resume.find({}).sort({ createdAt: -1 });
    res.json(resumes);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const getResume = async (req, res) => {
    try {
        const resume = await Resume.findOne({ _id: req.params.id });
        if (!resume) {
          return res.status(404).json({ message: 'Resume not found' });
        }
        res.json(resume);
    } catch(error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
}

module.exports = { uploadAndAnalyze, matchJob, getHistory, getResume };
