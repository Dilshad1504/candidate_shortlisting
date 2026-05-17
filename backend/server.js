require('dotenv').config();
const express = require('express');
const cors = require("cors");
const mongoose = require('mongoose');
const cors = require('cors');
const fetch = require('node-fetch');
const Candidate = require('./models/Candidate');

const app = express();
app.use(cors({
  origin: "https://candidate-shortlisting-dvvc.onrender.com"
}));
app.use(cors());
app.use(express.json());
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// MongoDB connection
mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/shortlisting')
  .then(() => console.log('MongoDB connected'))
  .catch(err => console.error('MongoDB connection error:', err));

// 1. Add Candidate
app.post('/api/candidates', async (req, res) => {
  try {
    const { name, email, skills, experience, projects } = req.body;
    const newCandidate = new Candidate({ name, email, skills, experience, projects });
    await newCandidate.save();
    res.status(201).json(newCandidate);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 2. Get All Candidates
app.get('/api/candidates', async (req, res) => {
  try {
    const candidates = await Candidate.find();
    res.status(200).json(candidates);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 3. Shortlist Candidates (Basic Logic)
app.post('/api/match', async (req, res) => {
  try {
    const { requiredSkills, minExperience } = req.body;
    const candidates = await Candidate.find();

    const matchedCandidates = candidates.map(candidate => {
      const matchedSkills = candidate.skills.filter(skill =>
        requiredSkills.map(s => s.toLowerCase()).includes(skill.toLowerCase())
      );
      const score = matchedSkills.length / requiredSkills.length;
      return {
        ...candidate._doc,
        matchScore: score,
        matchedSkills,
        meetsExperience: candidate.experience >= minExperience
      };
    })
    // Optional: filter out completely unmatched or those who don't meet experience
    .filter(c => c.matchScore > 0 || c.meetsExperience)
    .sort((a, b) => {
      if (b.matchScore !== a.matchScore) return b.matchScore - a.matchScore;
      return b.experience - a.experience; // Tie breaker
    });

    res.status(200).json(matchedCandidates);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 4. AI-Based Candidate Suggestion
app.post('/api/ai/shortlist', async (req, res) => {
  try {
    const { requiredSkills, minExperience, candidates } = req.body;

    const candidatesText = candidates.map((c, index) => {
      return `${index + 1}. ${c.name} - Skills: ${c.skills.join(', ')} - Exp: ${c.experience} years - Bio: ${c.projects || 'N/A'}`;
    }).join('\n');

    const promptText = `
    Job requires: ${requiredSkills.join(', ')} (${minExperience}+ years experience)
    
    Candidates:
    ${candidatesText}
    
    Rank candidates based on this requirement and explain why. Output a detailed explanation for each candidate's suitability and an overall recommendation. Give a clear structured response.
    `;

    const openRouterResponse = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${process.env.OPENROUTER_API_KEY}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model: "openai/gpt-4o-mini", // fallback model
        messages: [
          { role: "system", content: "You are an expert technical recruiter." },
          { role: "user", content: promptText }
        ]
      })
    });

    const data = await openRouterResponse.json();
    
    if (data.choices && data.choices.length > 0) {
      res.status(200).json({ recommendation: data.choices[0].message.content });
    } else {
      res.status(500).json({ error: 'Failed to generate AI recommendation', details: data });
    }

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
