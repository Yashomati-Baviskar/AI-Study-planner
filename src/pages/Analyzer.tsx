import React, { useState } from 'react';
import { analyzeSyllabus } from '../lib/groq';
import { useStore, StudyPlan } from '../store';
import { useNavigate } from 'react-router-dom';
import { Wand2, Loader2 } from 'lucide-react';

export default function Analyzer() {
  const [syllabus, setSyllabus] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [error, setError] = useState('');
  const setSyllabusPlan = useStore(state => state.setSyllabusPlan);
  const navigate = useNavigate();

  const handleAnalyze = async () => {
    if (!syllabus.trim()) {
      setError('Please enter your syllabus first.');
      return;
    }

    setIsAnalyzing(true);
    setError('');

    try {
      const generatedPlan = await analyzeSyllabus(syllabus);
      
      // Ensure the generated plan matches our StudyPlan interface
      const newPlan: StudyPlan = {
        title: generatedPlan.title || 'Custom Study Plan',
        syllabus: syllabus,
        createdAt: new Date().toISOString(),
        dailyPlans: generatedPlan.dailyPlans.map((dp: any) => ({
          ...dp,
          quizCompleted: false,
          topics: dp.topics.map((t: any) => ({ ...t, completed: false }))
        }))
      };

      setSyllabusPlan(newPlan);
      navigate('/');
    } catch (err: any) {
      setError(err.message || 'Failed to analyze syllabus. Please try again.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="animate-fade-in" style={{ maxWidth: '800px', margin: '0 auto' }}>
      <h1 style={{ marginBottom: '1rem' }}>Syllabus Analyzer</h1>
      <p style={{ color: 'var(--text-secondary)', marginBottom: '2rem' }}>
        Paste your syllabus or study topics below. Our AI will analyze it and create a customized, day-by-day learning plan with examples and quizzes.
      </p>

      <div className="glass-panel">
        <textarea
          className="input-field"
          rows={10}
          placeholder="E.g., Introduction to Machine Learning. Week 1: Supervised vs Unsupervised Learning. Week 2: Linear Regression and Gradient Descent..."
          value={syllabus}
          onChange={(e) => setSyllabus(e.target.value)}
          style={{ resize: 'vertical', marginBottom: '1.5rem', minHeight: '200px' }}
        />

        {error && (
          <div style={{ color: 'var(--danger)', marginBottom: '1rem', padding: '1rem', background: 'rgba(239, 68, 68, 0.1)', borderRadius: 'var(--border-radius-sm)' }}>
            {error}
          </div>
        )}

        <button 
          className="btn btn-primary" 
          onClick={handleAnalyze}
          disabled={isAnalyzing}
          style={{ width: '100%', padding: '1rem' }}
        >
          {isAnalyzing ? (
            <>
              <Loader2 className="animate-spin" style={{ animation: 'spin 1s linear infinite' }} /> 
              Analyzing & Structuring Plan...
            </>
          ) : (
            <>
              <Wand2 /> Generate My Study Plan
            </>
          )}
        </button>
        
        <style>{`
          @keyframes spin { 100% { transform: rotate(360deg); } }
        `}</style>
      </div>
    </div>
  );
}
