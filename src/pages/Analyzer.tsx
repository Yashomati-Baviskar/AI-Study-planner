import React, { useState, useRef } from 'react';
import { analyzeSyllabus } from '../lib/gemini';
import { useStore, StudyPlan } from '../store';
import { useNavigate, Link } from 'react-router-dom';
import { Wand2, Loader2, UploadCloud, FileText, Calendar, CheckCircle } from 'lucide-react';

export default function Analyzer() {
  const [syllabus, setSyllabus] = useState('');
  const [duration, setDuration] = useState(5); // Default: 5 Days
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isParsingPdf, setIsParsingPdf] = useState(false);
  const [pdfName, setPdfName] = useState('');
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  
  const setSyllabusPlan = useStore(state => state.setSyllabusPlan);
  const apiKey = useStore(state => state.apiKey);
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Dynamic loader for PDF.js CDN
  const loadPdfJs = (): Promise<any> => {
    return new Promise((resolve, reject) => {
      if ((window as any)['pdfjs-dist/build/pdf']) {
        resolve((window as any)['pdfjs-dist/build/pdf']);
        return;
      }
      const script = document.createElement('script');
      script.src = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.4.120/pdf.min.js';
      script.onload = () => {
        const pdfjsLib = (window as any)['pdfjs-dist/build/pdf'];
        pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.4.120/pdf.worker.min.js';
        resolve(pdfjsLib);
      };
      script.onerror = () => reject(new Error('Failed to load PDF parser from CDN.'));
      document.head.appendChild(script);
    });
  };

  // Extract text from dropped or selected PDF
  const handlePdfUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    await processPdfFile(file);
  };

  const processPdfFile = async (file: File) => {
    if (file.type !== 'application/pdf') {
      setError('Please upload a valid PDF file.');
      return;
    }

    setIsParsingPdf(true);
    setError('');
    setSuccessMsg('');
    setPdfName(file.name);

    try {
      const pdfjsLib = await loadPdfJs();
      const arrayBuffer = await file.arrayBuffer();
      const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer });
      const pdf = await loadingTask.promise;
      
      let fullText = '';
      for (let i = 1; i <= pdf.numPages; i++) {
        const page = await pdf.getPage(i);
        const textContent = await page.getTextContent();
        const pageText = textContent.items.map((item: any) => item.str).join(' ');
        fullText += pageText + '\n';
      }

      if (!fullText.trim()) {
        throw new Error("We couldn't extract any readable text from this PDF. Please copy-paste it instead.");
      }

      setSyllabus(fullText.trim());
      setSuccessMsg(`Successfully parsed PDF "${file.name}"! (${pdf.numPages} pages)`);
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Failed to parse PDF file.');
      setPdfName('');
    } finally {
      setIsParsingPdf(false);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    const file = e.dataTransfer.files?.[0];
    if (file) {
      await processPdfFile(file);
    }
  };

  const handleAnalyze = async () => {
    if (!apiKey) {
      setError('Please configure your Gemini API Key in Settings first.');
      return;
    }
    if (!syllabus.trim()) {
      setError('Please enter your syllabus or upload a PDF first.');
      return;
    }

    setIsAnalyzing(true);
    setError('');
    setSuccessMsg('');

    try {
      const generatedPlan = await analyzeSyllabus(syllabus, duration);
      
      const newPlan: StudyPlan = {
        title: generatedPlan.title || 'Custom Study Plan',
        syllabus: syllabus,
        createdAt: new Date().toISOString(),
        dailyPlans: generatedPlan.dailyPlans.map((dp: any) => ({
          day: dp.day,
          date: new Date(Date.now() + (dp.day - 1) * 24 * 60 * 60 * 1000).toDateString(),
          topics: dp.topics.map((t: any, tIdx: number) => ({
            id: t.id || `d${dp.day}-t${tIdx}`,
            title: t.title || 'Untitled Topic',
            description: t.description || '',
            examples: t.examples || [],
            completed: false
          })),
          quizCompleted: false,
          flashcards: [] // Will generate dynamically on study page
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

  const durationOptions = [3, 5, 7, 10, 14];

  return (
    <div className="animate-fade-in" style={{ maxWidth: '800px', margin: '0 auto', paddingBottom: '3rem' }}>
      <h1 style={{ marginBottom: '1rem' }}>Syllabus Analyzer</h1>
      <p style={{ color: 'var(--text-secondary)', marginBottom: '2rem' }}>
        Drop your course syllabus, PDF, or paste topics below. Our Gemini 1.5 Pro AI will construct a personalized, daily step-by-step learning roadmap, complete with quizzes and active-recall card decks.
      </p>

      {/* API Key Warning */}
      {!apiKey && (
        <div style={{ 
          color: 'var(--warning)', 
          marginBottom: '2rem', 
          padding: '1.25rem', 
          background: 'rgba(245, 158, 11, 0.1)', 
          border: '1px solid rgba(245, 158, 11, 0.25)',
          borderRadius: 'var(--border-radius-md)',
          fontSize: '0.95rem',
          lineHeight: '1.5'
        }}>
          ⚠️ <strong>API Key Required:</strong> You need a Gemini API Key to utilize this feature. 
          Please configure your key in the{' '}
          <Link to="/settings" style={{ textDecoration: 'underline', color: 'var(--accent-primary)', fontWeight: 'bold' }}>
            Settings Page
          </Link>{' '}
          before proceeding.
        </div>
      )}

      <div className="glass-panel" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
        
        {/* PDF File Picker Drag and Drop Zone */}
        <div 
          onDragOver={handleDragOver}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
          style={{
            border: '2px dashed var(--glass-border)',
            borderRadius: 'var(--border-radius-md)',
            padding: '2rem',
            textAlign: 'center',
            cursor: 'pointer',
            background: 'var(--bg-secondary)',
            transition: 'border-color var(--transition-fast)',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '0.75rem'
          }}
          onMouseEnter={(e) => e.currentTarget.style.borderColor = 'var(--accent-primary)'}
          onMouseLeave={(e) => e.currentTarget.style.borderColor = 'var(--glass-border)'}
        >
          <input 
            type="file" 
            ref={fileInputRef}
            onChange={handlePdfUpload}
            accept="application/pdf"
            style={{ display: 'none' }}
          />
          {isParsingPdf ? (
            <>
              <Loader2 className="animate-spin" size={36} color="var(--accent-primary)" style={{ animation: 'spin 1s linear infinite' }} />
              <p style={{ fontWeight: 500 }}>Reading PDF content client-side...</p>
            </>
          ) : pdfName ? (
            <>
              <FileText size={36} color="var(--success)" />
              <p style={{ fontWeight: 500, color: 'var(--success)' }}>{pdfName} loaded</p>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Click to replace file</p>
            </>
          ) : (
            <>
              <UploadCloud size={36} color="var(--text-muted)" />
              <p style={{ fontWeight: 500 }}>Drag and drop your Syllabus PDF here, or <span style={{ color: 'var(--accent-primary)', textDecoration: 'underline' }}>browse</span></p>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Supports standard PDF documents (processed 100% in-browser)</p>
            </>
          )}
        </div>

        {/* Text Area Syllabus Paste */}
        <div>
          <label style={{ display: 'block', fontWeight: 500, marginBottom: '0.5rem', fontSize: '0.95rem' }}>
            Syllabus Content (extracted text or pasted text)
          </label>
          <textarea
            className="input-field"
            rows={8}
            placeholder="E.g., Introduction to Machine Learning. Week 1: Supervised vs Unsupervised Learning. Week 2: Linear Regression and Gradient Descent..."
            value={syllabus}
            onChange={(e) => setSyllabus(e.target.value)}
            style={{ resize: 'vertical', minHeight: '160px', fontFamily: 'Inter, sans-serif', fontSize: '0.95rem' }}
          />
        </div>

        {/* Study Plan Duration Slider Selection */}
        <div>
          <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 500, marginBottom: '0.75rem', fontSize: '0.95rem' }}>
            <Calendar size={18} color="var(--accent-primary)" /> Study Plan Duration
          </label>
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            {durationOptions.map((opt) => (
              <button
                key={opt}
                type="button"
                onClick={() => setDuration(opt)}
                style={{
                  flex: 1,
                  padding: '0.75rem 1rem',
                  borderRadius: 'var(--border-radius-sm)',
                  border: `1px solid ${duration === opt ? 'var(--accent-primary)' : 'var(--glass-border)'}`,
                  background: duration === opt ? 'var(--accent-gradient)' : 'var(--bg-tertiary)',
                  color: duration === opt ? 'white' : 'var(--text-primary)',
                  fontWeight: 500,
                  cursor: 'pointer',
                  transition: 'all var(--transition-fast)'
                }}
              >
                {opt} Days
              </button>
            ))}
          </div>
        </div>

        {/* Feedback Alerts */}
        {error && (
          <div style={{ color: 'var(--danger)', padding: '1rem', background: 'rgba(239, 68, 68, 0.1)', border: '1px solid rgba(239, 68, 68, 0.15)', borderRadius: 'var(--border-radius-sm)', fontSize: '0.95rem' }}>
            {error}
          </div>
        )}

        {successMsg && (
          <div style={{ color: 'var(--success)', padding: '1rem', background: 'rgba(16, 185, 129, 0.1)', border: '1px solid rgba(16, 185, 129, 0.15)', borderRadius: 'var(--border-radius-sm)', fontSize: '0.95rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <CheckCircle size={18} />
            <span>{successMsg}</span>
          </div>
        )}

        {/* Primary Generation Button */}
        <button 
          className="btn btn-primary" 
          onClick={handleAnalyze}
          disabled={isAnalyzing || isParsingPdf || !syllabus.trim() || !apiKey}
          style={{ width: '100%', padding: '1.1rem', fontSize: '1.05rem', marginTop: '0.5rem' }}
        >
          {isAnalyzing ? (
            <>
              <Loader2 className="animate-spin" size={20} style={{ animation: 'spin 1s linear infinite' }} /> 
              Gemini 1.5 Pro is structuring your syllabus plan...
            </>
          ) : (
            <>
              <Wand2 size={20} /> Generate My Study Plan
            </>
          )}
        </button>
        
      </div>
      <style>{`
        @keyframes spin { 100% { transform: rotate(360deg); } }
      `}</style>
    </div>
  );
}
