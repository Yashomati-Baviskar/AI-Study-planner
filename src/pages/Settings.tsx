import React, { useState } from 'react';
import { useStore } from '../store';
import { Trash2, AlertTriangle, Key, Eye, EyeOff, CheckCircle, XCircle, Loader2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function Settings() {
  const { clearPlan, resetProgress, currentPlan, apiKey, setApiKey, modelName, setModelName } = useStore();
  const navigate = useNavigate();

  const [keyInput, setKeyInput] = useState(apiKey || '');
  const [showKey, setShowKey] = useState(false);
  const [isTesting, setIsTesting] = useState(false);
  const [testResult, setTestResult] = useState<{ success: boolean; message: string } | null>(null);

  // Standard models list
  const standardModels = ['gemini-1.5-flash', 'gemini-1.5-pro', 'gemini-2.5-flash', 'gemini-2.0-flash', 'gemini-1.5-flash-8b'];

  const [selectedModel, setSelectedModel] = useState(() => {
    return standardModels.includes(modelName) ? modelName : 'custom';
  });
  const [customModel, setCustomModel] = useState(() => {
    return standardModels.includes(modelName) ? '' : modelName;
  });

  const handleSaveSettings = () => {
    setApiKey(keyInput.trim() || null);
    const targetModel = selectedModel === 'custom' ? customModel.trim() : selectedModel;
    if (targetModel) {
      setModelName(targetModel);
    }
    setTestResult({ success: true, message: 'Settings saved successfully!' });
  };

  const handleTestKey = async () => {
    if (!keyInput.trim()) return;
    setIsTesting(true);
    setTestResult(null);

    const testModelName = selectedModel === 'custom' ? customModel.trim() : selectedModel;
    if (!testModelName) {
      setTestResult({ success: false, message: 'Please enter a valid model name first.' });
      setIsTesting(false);
      return;
    }

    try {
      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1/models/${testModelName}:generateContent?key=${keyInput.trim()}`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            contents: [{ parts: [{ text: "Ping" }] }],
          }),
        }
      );

      const data = await response.json();

      if (response.ok && data.candidates) {
        setTestResult({ success: true, message: `Connection successful! ${testModelName} is valid and fully accessible.` });
      } else {
        const errMsg = data.error?.message || 'Invalid API Key or model selection.';
        setTestResult({ success: false, message: `Failed: ${errMsg} (Try selecting a different model, like gemini-1.5-flash)` });
      }
    } catch (err: any) {
      setTestResult({ success: false, message: `Network error: ${err.message || err}` });
    } finally {
      setIsTesting(false);
    }
  };

  const handleClearPlan = () => {
    if (window.confirm("Are you sure you want to delete your current study plan? You will lose progress for this specific course.")) {
      clearPlan();
      navigate('/');
    }
  };

  const handleResetAll = () => {
    if (window.confirm("WARNING: This will delete ALL your data, including your streaks and rewards. This action cannot be undone. Are you absolutely sure?")) {
      resetProgress();
      setKeyInput('');
      setSelectedModel('gemini-1.5-pro');
      setCustomModel('');
      navigate('/');
    }
  };

  return (
    <div className="animate-fade-in" style={{ maxWidth: '600px', margin: '0 auto', paddingBottom: '3rem' }}>
      <h1 style={{ marginBottom: '0.5rem', fontWeight: 800 }}>Settings</h1>
      <p style={{ color: 'var(--text-secondary)', marginBottom: '2rem' }}>Manage your account data and application settings.</p>

      {/* API Key Management */}
      <div className="glass-panel" style={{ marginBottom: '2rem', display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
        <h2 style={{ fontSize: '1.5rem', marginBottom: '0.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 700 }}>
          <Key size={24} color="var(--accent-primary)" /> Gemini API Key
        </h2>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '0.5rem', lineHeight: '1.5' }}>
          Enter your Gemini API key to enable dynamic syllabus analysis, daily quizzes, and active-recall flashcards. 
          Get a free API key from the{' '}
          <a 
            href="https://aistudio.google.com/" 
            target="_blank" 
            rel="noopener noreferrer" 
            style={{ textDecoration: 'underline', color: 'var(--accent-primary)', fontWeight: 'bold' }}
          >
            Google AI Studio
          </a>.
        </p>

        {/* Password toggle field */}
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <input
            type={showKey ? "text" : "password"}
            className="input-field"
            placeholder="AIzaSy..."
            value={keyInput}
            onChange={(e) => setKeyInput(e.target.value)}
            style={{ fontFamily: 'monospace', letterSpacing: showKey ? 'normal' : '4px' }}
          />
          <button 
            className="btn btn-secondary" 
            onClick={() => setShowKey(!showKey)}
            style={{ padding: '0.75rem 1rem' }}
          >
            {showKey ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        </div>

        {/* Model Selection Dropdown */}
        <div>
          <label style={{ display: 'block', fontWeight: 600, marginBottom: '0.5rem', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
            Gemini Model Selector
          </label>
          <select
            className="input-field"
            value={selectedModel}
            onChange={(e) => setSelectedModel(e.target.value)}
            style={{ marginBottom: selectedModel === 'custom' ? '0.75rem' : '0' }}
          >
            <option value="gemini-1.5-flash">Gemini 1.5 Flash (Fast, standard free)</option>
            <option value="gemini-1.5-pro">Gemini 1.5 Pro (Deep analytical, standard)</option>
            <option value="gemini-2.0-flash">Gemini 2.0 Flash (Fast & robust)</option>
            <option value="gemini-2.5-flash">Gemini 2.5 Flash (Next-gen speed)</option>
            <option value="gemini-1.5-flash-8b">Gemini 1.5 Flash 8B (Lightweight)</option>
            <option value="custom">Custom Model ID...</option>
          </select>

          {selectedModel === 'custom' && (
            <input
              type="text"
              className="input-field"
              placeholder="E.g. gemini-1.5-flash-latest"
              value={customModel}
              onChange={(e) => setCustomModel(e.target.value)}
              style={{ fontFamily: 'monospace' }}
            />
          )}
          <p style={{ color: 'var(--text-muted)', fontSize: '0.75rem', marginTop: '0.4rem', lineHeight: 1.4 }}>
            💡 <em>If you receive a 'model not found' error, switch the selector to a standard free model like <strong>gemini-1.5-flash</strong>.</em>
          </p>
        </div>

        {/* Action buttons */}
        <div style={{ display: 'flex', gap: '1rem', marginTop: '0.5rem' }}>
          <button 
            className="btn btn-primary" 
            onClick={handleSaveSettings}
            disabled={isTesting}
            style={{ flex: 1 }}
          >
            Save Settings
          </button>
          <button 
            className="btn btn-secondary" 
            onClick={handleTestKey}
            disabled={!keyInput.trim() || isTesting}
            style={{ flex: 1 }}
          >
            {isTesting ? (
              <>
                <Loader2 size={18} className="animate-spin" style={{ animation: 'spin 1s linear infinite' }} />
                Testing...
              </>
            ) : "Test Connection"}
          </button>
        </div>

        {testResult && (
          <div style={{ 
            marginTop: '0.5rem', 
            padding: '1rem', 
            borderRadius: 'var(--border-radius-sm)', 
            background: testResult.success ? 'rgba(16, 185, 129, 0.1)' : 'rgba(239, 68, 68, 0.1)',
            border: `1px solid ${testResult.success ? 'var(--success)' : 'var(--danger)'}`,
            color: testResult.success ? 'var(--success)' : 'var(--danger)',
            fontSize: '0.9rem',
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem'
          }}>
            {testResult.success ? <CheckCircle size={18} /> : <XCircle size={18} />}
            <span>{testResult.message}</span>
          </div>
        )}
      </div>

      {/* Data Management */}
      <div className="glass-panel" style={{ marginBottom: '2rem' }}>
        <h2 style={{ fontSize: '1.5rem', marginBottom: '1.5rem', fontWeight: 700 }}>Data Management</h2>
        
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1rem', background: 'var(--bg-secondary)', borderRadius: 'var(--border-radius-sm)' }}>
            <div>
              <h3 style={{ fontSize: '1.1rem', marginBottom: '0.25rem', fontWeight: 600 }}>Clear Current Plan</h3>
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
              <h3 style={{ fontSize: '1.1rem', marginBottom: '0.25rem', color: 'var(--danger)', fontWeight: 600 }}>Reset All Progress</h3>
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
        <h2 style={{ fontSize: '1.5rem', marginBottom: '1rem', fontWeight: 700 }}>About</h2>
        <p style={{ color: 'var(--text-secondary)', lineHeight: '1.6' }}>
          AI Study Planner v1.0 <br />
          Built to help you structure your learning and stay motivated through gamification and intelligent topic breakdowns.
        </p>
      </div>

      <style>{`
        @keyframes spin { 100% { transform: rotate(360deg); } }
      `}</style>
    </div>
  );
}
