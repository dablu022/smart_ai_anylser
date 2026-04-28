const { GoogleGenerativeAI } = require('@google/generative-ai');

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || 'dummy_key');

const analyzeResume = async (resumeText) => {
  try {
        const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });
    const prompt = `
      You are an expert ATS (Applicant Tracking System) and senior technical recruiter.
      Analyze the following resume text and provide a structured JSON response. Do NOT include markdown formatting like \`\`\`json. Return ONLY valid JSON.
      Extract structured data: skills, experience, education, projects.
      Provide a resume score from 0 to 100 based on impact, clarity, and completeness.
      Identify strengths, weaknesses, and missing critical skills.
      Highlight up to 3 vague or weak sentences and suggest improvements.
      
      Resume Text:
      ${resumeText}
      
      Expected JSON Format:
      {
        "score": 85,
        "scoreExplanation": "Brief explanation of the score.",
        "skills": ["skill1", "skill2"],
        "experience": [{"role": "", "company": "", "duration": "", "description": ""}],
        "education": [{"degree": "", "institution": "", "year": ""}],
        "projects": [{"name": "", "description": ""}],
        "strengths": ["strength1", "strength2"],
        "weaknesses": ["weakness1"],
        "missingSkills": ["missing1"],
        "vagueSentences": [{"original": "", "suggestion": ""}]
      }
    `;

    const result = await model.generateContent(prompt);
    const responseText = result.response.text().replace(/\`\`\`json/g, '').replace(/\`\`\`/g, '');
    return JSON.parse(responseText);
  } catch (error) {
    console.error('AI Analysis Error:', error);
    throw new Error('Failed to analyze resume with AI');
  }
};

const matchJobDescription = async (resumeText, jobDescription) => {
  try {
        const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });
    const prompt = `
      You are an expert technical recruiter matching a resume against a job description.
      Analyze the resume against the job description using semantic similarity and deep understanding, not just keyword matching.
      Provide a structured JSON response. Do NOT include markdown formatting like \`\`\`json. Return ONLY valid JSON.
      
      Resume Text:
      ${resumeText}
      
      Job Description:
      ${jobDescription}
      
      Expected JSON Format:
      {
        "matchPercentage": 75,
        "missingSkills": ["skill1", "skill2"],
        "gapAnalysis": "Detailed explanation of gaps.",
        "suggestions": ["Suggestion 1", "Suggestion 2"]
      }
    `;

    const result = await model.generateContent(prompt);
    const responseText = result.response.text().replace(/\`\`\`json/g, '').replace(/\`\`\`/g, '');
    return JSON.parse(responseText);
  } catch (error) {
    console.error('AI Match Error:', error);
    throw new Error('Failed to match job description with AI');
  }
};

const chatWithAI = async (resumeData, userMessage) => {
    try {
            const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });
        const prompt = `
          You are an AI resume assistant. You help users improve their resumes.
          Here is the parsed data of the user's resume: ${JSON.stringify(resumeData)}
          
          User asks: ${userMessage}
          
          Provide a helpful, concise, and professional response to the user's query based on their resume context.
        `;
        const result = await model.generateContent(prompt);
        return result.response.text();
    } catch(error) {
        console.error('AI Chat Error:', error);
        throw new Error('Failed to chat with AI');
    }
}

module.exports = { analyzeResume, matchJobDescription, chatWithAI };
