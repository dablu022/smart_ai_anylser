const { GoogleGenerativeAI } = require('@google/generative-ai');

const genAI = new GoogleGenerativeAI('AIzaSyBo06WrVS4QmP1sgx3Q6jR2Y5x0800t2pw');

async function testModels() {
    try {
        const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models?key=AIzaSyBo06WrVS4QmP1sgx3Q6jR2Y5x0800t2pw`);
        const data = await response.json();
        const geminiModels = data.models.filter(m => m.name.includes('gemini'));
        console.log("Gemini Models:", geminiModels.map(m => m.name));
    } catch (e) {
        console.error(e);
    }
}
testModels();
