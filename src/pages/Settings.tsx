import React from 'react';
import { useStore } from '../store';
import { Trash2, AlertTriangle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function Settings() {
  const { clearPlan, resetProgress, currentPlan } = useStore();
  const navigate = useNavigate();

  const handleClearPlan = () => {
    if (window.confirm("Are you sure you want to delete your current study plan? You will lose progress for this specific course.")) {
      clearPlan();
      navigate('/');
    }
  };

  const handleResetAll = () => {
    if (window.confirm("WARNING: This will delete ALL your data, including your streaks and rewards. This action cannot be undone. Are you absolutely sure?")) {
      resetProgress();
      navigate('/');
    }
  };

  return (
    <div className="animate-fade-in" style={{ maxWidth: '600px', margin: '0 auto' }}>
      <h1 style={{ marginBottom: '0.5rem' }}>Settings</h1>
      <p style={{ color: 'var(--text-secondary)', marginBottom: '2rem' }}>Manage your account data and application settings.</p>

      <div className="glass-panel" style={{ marginBottom: '2rem' }}>
        <h2 style={{ fontSize: '1.5rem', marginBottom: '1.5rem' }}>Data Management</h2>
        
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1rem', background: 'var(--bg-secondary)', borderRadius: 'var(--border-radius-sm)' }}>
            <div>
              <h3 style={{ fontSize: '1.1rem', marginBottom: '0.25rem' }}>Clear Current Plan</h3>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Deletes the active syllabus plan so you can start a new one.</p>
            </div>
            <button 
              className="btn btn-secondary" 
              onClick={handleClearPlan}
              disabled={!currentPlan}
              style={{ color: currentPlan ? 'var(--warning)' : 'var(--text-muted)' }}
            >
              <Trash2 size={18} /> Clear Plan
            </button>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1rem', background: 'rgba(239, 68, 68, 0.1)', border: '1px solid rgba(239, 68, 68, 0.2)', borderRadius: 'var(--border-radius-sm)' }}>
            <div>
              <h3 style={{ fontSize: '1.1rem', marginBottom: '0.25rem', color: 'var(--danger)' }}>Reset All Progress</h3>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Deletes everything: plan, streaks, and badges.</p>
            </div>
            <button 
              className="btn" 
              onClick={handleResetAll}
              style={{ background: 'var(--danger)', color: 'white' }}
            >
              <AlertTriangle size={18} /> Reset Data
            </button>
          </div>
        </div>
      </div>
      
      <div className="glass-panel">
        <h2 style={{ fontSize: '1.5rem', marginBottom: '1rem' }}>About</h2>
        <p style={{ color: 'var(--text-secondary)', lineHeight: '1.6' }}>
          AI Study Planner v1.0 <br />
          Built to help you structure your learning and stay motivated through gamification and intelligent topic breakdowns.
        </p>
      </div>
    </div>
  );
}
