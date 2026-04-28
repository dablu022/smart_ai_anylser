const mongoose = require('mongoose');

const resumeSchema = mongoose.Schema({
  fileUrl: { type: String },
  extractedText: { type: String, required: true },
  analysisResult: { type: Object },
  score: { type: Number },
  jobDescription: { type: String },
  jobMatchResult: { type: Object }
}, { timestamps: true });

const Resume = mongoose.model('Resume', resumeSchema);
module.exports = Resume;
