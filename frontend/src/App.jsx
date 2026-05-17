import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Briefcase, Users, Star, UserPlus, Sparkles, Loader } from 'lucide-react';
import './index.css';

const API_URL = 'http://localhost:5001/api';

function App() {
  const [activeTab, setActiveTab] = useState('add-candidate');
  const [candidates, setCandidates] = useState([]);
  const [shortlisted, setShortlisted] = useState([]);
  const [aiRecommendation, setAiRecommendation] = useState('');
  const [loading, setLoading] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);

  // Form states
  const [candidateForm, setCandidateForm] = useState({
    name: '', email: '', skills: '', experience: '', projects: ''
  });
  const [jobForm, setJobForm] = useState({
    requiredSkills: '', minExperience: ''
  });

  useEffect(() => {
    if (activeTab === 'candidates' || activeTab === 'shortlist') {
      fetchCandidates();
    }
  }, [activeTab]);

  const fetchCandidates = async () => {
    try {
      const res = await axios.get(`${API_URL}/candidates`);
      setCandidates(res.data);
    } catch (error) {
      console.error('Error fetching candidates:', error);
    }
  };

  const handleAddCandidate = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const formattedSkills = candidateForm.skills.split(',').map(s => s.trim()).filter(s => s);
      await axios.post(`${API_URL}/candidates`, {
        ...candidateForm,
        skills: formattedSkills,
        experience: Number(candidateForm.experience)
      });
      alert('Candidate added successfully!');
      setCandidateForm({ name: '', email: '', skills: '', experience: '', projects: '' });
      setActiveTab('candidates');
    } catch (error) {
      alert('Failed to add candidate.');
      console.error(error);
    }
    setLoading(false);
  };

  const handleShortlist = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const requiredSkills = jobForm.requiredSkills.split(',').map(s => s.trim()).filter(s => s);
      const res = await axios.post(`${API_URL}/match`, {
        requiredSkills,
        minExperience: Number(jobForm.minExperience)
      });
      setShortlisted(res.data);
      setAiRecommendation(''); // reset AI
      setActiveTab('shortlist');
    } catch (error) {
      alert('Failed to shortlist candidates.');
      console.error(error);
    }
    setLoading(false);
  };

  const getAiRecommendation = async () => {
    setAiLoading(true);
    try {
      const requiredSkills = jobForm.requiredSkills.split(',').map(s => s.trim()).filter(s => s);
      const res = await axios.post(`${API_URL}/ai/shortlist`, {
        requiredSkills,
        minExperience: Number(jobForm.minExperience),
        candidates: shortlisted.slice(0, 5) // Send top 5 to AI
      });
      setAiRecommendation(res.data.recommendation);
    } catch (error) {
      alert('Failed to get AI recommendation. Make sure API key is set.');
      console.error(error);
    }
    setAiLoading(false);
  };

  return (
    <div className="app-container">
      <header className="header">
        <h1>TalentIQ</h1>
        <p>AI-Powered Candidate Shortlisting System</p>
      </header>

      <div className="tabs">
        <button 
          className={`tab ${activeTab === 'add-candidate' ? 'active' : ''}`}
          onClick={() => setActiveTab('add-candidate')}
        >
          <UserPlus size={18} style={{ display: 'inline', marginRight: '8px', verticalAlign: 'middle' }} />
          Add Candidate
        </button>
        <button 
          className={`tab ${activeTab === 'match-job' ? 'active' : ''}`}
          onClick={() => setActiveTab('match-job')}
        >
          <Briefcase size={18} style={{ display: 'inline', marginRight: '8px', verticalAlign: 'middle' }} />
          Match Job
        </button>
        <button 
          className={`tab ${activeTab === 'candidates' ? 'active' : ''}`}
          onClick={() => setActiveTab('candidates')}
        >
          <Users size={18} style={{ display: 'inline', marginRight: '8px', verticalAlign: 'middle' }} />
          All Candidates
        </button>
        <button 
          className={`tab ${activeTab === 'shortlist' ? 'active' : ''}`}
          onClick={() => setActiveTab('shortlist')}
        >
          <Star size={18} style={{ display: 'inline', marginRight: '8px', verticalAlign: 'middle' }} />
          Shortlist Results
        </button>
      </div>

      <main className="fade-in">
        {activeTab === 'add-candidate' && (
          <div className="glass-card" style={{ maxWidth: '600px', margin: '0 auto' }}>
            <h2>Candidate Profile</h2>
            <form onSubmit={handleAddCandidate} style={{ marginTop: '1.5rem' }}>
              <div className="form-group">
                <label>Full Name</label>
                <input 
                  type="text" className="form-control" required
                  value={candidateForm.name} onChange={e => setCandidateForm({...candidateForm, name: e.target.value})}
                  placeholder="e.g. John Doe"
                />
              </div>
              <div className="form-group">
                <label>Email Address</label>
                <input 
                  type="email" className="form-control" required
                  value={candidateForm.email} onChange={e => setCandidateForm({...candidateForm, email: e.target.value})}
                  placeholder="john@example.com"
                />
              </div>
              <div className="form-group">
                <label>Skills (comma separated)</label>
                <input 
                  type="text" className="form-control" required
                  value={candidateForm.skills} onChange={e => setCandidateForm({...candidateForm, skills: e.target.value})}
                  placeholder="React, Node.js, MongoDB"
                />
              </div>
              <div className="form-group">
                <label>Years of Experience</label>
                <input 
                  type="number" step="0.1" className="form-control" required
                  value={candidateForm.experience} onChange={e => setCandidateForm({...candidateForm, experience: e.target.value})}
                  placeholder="e.g. 2.5"
                />
              </div>
              <div className="form-group">
                <label>Bio / Projects</label>
                <textarea 
                  className="form-control" rows="3"
                  value={candidateForm.projects} onChange={e => setCandidateForm({...candidateForm, projects: e.target.value})}
                  placeholder="Briefly describe past projects or bio..."
                ></textarea>
              </div>
              <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={loading}>
                {loading ? <Loader className="spin" /> : 'Save Candidate Profile'}
              </button>
            </form>
          </div>
        )}

        {activeTab === 'match-job' && (
          <div className="glass-card" style={{ maxWidth: '600px', margin: '0 auto' }}>
            <h2>Job Requirements</h2>
            <form onSubmit={handleShortlist} style={{ marginTop: '1.5rem' }}>
              <div className="form-group">
                <label>Required Skills (comma separated)</label>
                <input 
                  type="text" className="form-control" required
                  value={jobForm.requiredSkills} onChange={e => setJobForm({...jobForm, requiredSkills: e.target.value})}
                  placeholder="e.g. React, Node.js"
                />
              </div>
              <div className="form-group">
                <label>Minimum Experience (Years)</label>
                <input 
                  type="number" step="0.1" className="form-control" required
                  value={jobForm.minExperience} onChange={e => setJobForm({...jobForm, minExperience: e.target.value})}
                  placeholder="e.g. 2"
                />
              </div>
              <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={loading}>
                {loading ? <Loader className="spin" /> : 'Find Matching Candidates'}
              </button>
            </form>
          </div>
        )}

        {activeTab === 'candidates' && (
          <div className="dashboard-grid">
            {candidates.length === 0 ? (
              <p style={{ color: 'var(--text-secondary)' }}>No candidates found. Add some profiles first.</p>
            ) : (
              candidates.map(c => (
                <div key={c._id} className="candidate-item">
                  <div className="candidate-header">
                    <span className="candidate-name">{c.name}</span>
                    <span style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>{c.experience} Yrs</span>
                  </div>
                  <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>{c.email}</p>
                  <div className="skills-list">
                    {c.skills.map((s, i) => <span key={i} className="skill-tag">{s}</span>)}
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {activeTab === 'shortlist' && (
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
              <h2>Shortlisted Candidates</h2>
              {shortlisted.length > 0 && (
                <button onClick={getAiRecommendation} className="btn btn-primary" disabled={aiLoading}>
                  {aiLoading ? <Loader className="spin" /> : <><Sparkles size={18} /> Get AI Insights</>}
                </button>
              )}
            </div>
            
            {aiRecommendation && (
              <div className="glass-card fade-in" style={{ marginBottom: '2rem', border: '1px solid #8b5cf6' }}>
                <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem', color: '#a78bfa' }}>
                  <Sparkles size={20} /> AI Recommendation
                </h3>
                <div style={{ whiteSpace: 'pre-wrap', color: 'var(--text-primary)', fontSize: '0.95rem' }}>
                  {aiRecommendation}
                </div>
              </div>
            )}

            <div className="dashboard-grid">
              {shortlisted.length === 0 ? (
                <p style={{ color: 'var(--text-secondary)' }}>No candidates match the criteria or run a match first.</p>
              ) : (
                shortlisted.map((c, idx) => (
                  <div key={c._id} className="candidate-item fade-in" style={{ animationDelay: `${idx * 0.1}s` }}>
                    <div className="candidate-header">
                      <span className="candidate-name">#{idx + 1} {c.name}</span>
                      <span className="match-score">{(c.matchScore * 100).toFixed(0)}% Match</span>
                    </div>
                    <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>Exp: {c.experience} Yrs | Meets Req: {c.meetsExperience ? 'Yes' : 'No'}</p>
                    <div className="skills-list">
                      {c.skills.map((s, i) => {
                        const isMatched = c.matchedSkills && c.matchedSkills.some(ms => ms.toLowerCase() === s.toLowerCase());
                        return (
                          <span key={i} className="skill-tag" style={isMatched ? { background: 'rgba(16, 185, 129, 0.2)', color: '#10b981', borderColor: 'rgba(16, 185, 129, 0.3)' } : {}}>
                            {s}
                          </span>
                        );
                      })}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

export default App;
