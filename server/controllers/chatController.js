const Resume = require('../models/Resume');
const { chatWithAI } = require('../services/aiService');

const chat = async (req, res) => {
    try {
        const { resumeId, message } = req.body;

        const resume = await Resume.findOne({ _id: resumeId });
        if (!resume) {
            return res.status(404).json({ message: 'Resume not found' });
        }

        const aiResponse = await chatWithAI(resume.analysisResult, message);
        
        res.json({ response: aiResponse });
    } catch(error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
}

module.exports = { chat };
