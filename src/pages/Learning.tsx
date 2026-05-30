import React, { useState } from 'react';
import { useStore } from '../store';
import { Link } from 'react-router-dom';
import { generateQuiz, askQuestion } from '../lib/groq';
import { CheckCircle, Lightbulb, ChevronRight, Play, MessageCircle, Send, XCircle } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import confetti from 'canvas-confetti';
import { motion, AnimatePresence } from 'framer-motion';

export default function Learning() {
  const { currentPlan, markTopicCompleted, completeDailyQuiz } = useStore();
  const [quizState, setQuizState] = useState<'idle' | 'generating' | 'active' | 'completed'>('idle');
  const [quizData, setQuizData] = useState<any>(null);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [score, setScore] = useState(0);

  // Chat State
  const [chatTopicId, setChatTopicId] = useState<string | null>(null);
  const [chatInput, setChatInput] = useState('');
  const [chatLog, setChatLog] = useState<{role: 'user' | 'ai', text: string}[]>([]);
  const [isTyping, setIsTyping] = useState(false);

  if (!currentPlan) {
    return (
      <div style={{ textAlign: 'center', marginTop: '4rem' }}>
        <h2>No Active Study Plan</h2>
        <Link to="/analyzer" className="btn btn-primary" style={{ marginTop: '1rem' }}>Create a Plan</Link>
      </div>
    );
  }

  const currentDayIndex = currentPlan.dailyPlans.findIndex(day => 
    !day.quizCompleted || day.topics.some(t => !t.completed)
  ) ?? 0;
  
  const todayPlan = currentPlan.dailyPlans[currentDayIndex === -1 ? currentPlan.dailyPlans.length - 1 : currentDayIndex];
  const allTopicsCompleted = todayPlan.topics.every(t => t.completed);

  const handleStartQuiz = async () => {
    setQuizState('generating');
    try {
      const data = await generateQuiz(todayPlan.topics);
      setQuizData(data);
      setQuizState('active');
    } catch (e) {
      console.error(e);
      setQuizState('idle');
      alert("Failed to generate quiz. Try again.");
    }
  };

  const handleSubmitQuiz = () => {
    if (!quizData) return;
    let currentScore = 0;
    quizData.questions.forEach((q: any, idx: number) => {
      if (answers[idx] === q.correctAnswerIndex) {
        currentScore++;
      }
    });
    setScore(currentScore);
    setQuizState('completed');
    completeDailyQuiz(currentDayIndex, currentScore);

    const duration = 3 * 1000;
    const end = Date.now() + duration;

    const frame = () => {
      confetti({
        particleCount: 5,
        angle: 60,
        spread: 55,
        origin: { x: 0 },
        colors: ['#4f46e5', '#10b981', '#f59e0b']
      });
      confetti({
        particleCount: 5,
        angle: 120,
        spread: 55,
        origin: { x: 1 },
        colors: ['#4f46e5', '#10b981', '#f59e0b']
      });

      if (Date.now() < end) {
        requestAnimationFrame(frame);
      }
    };
    frame();
  };

  const handleAskQuestion = async (topicTitle: string) => {
    if (!chatInput.trim()) return;
    
    const userQ = chatInput;
    setChatLog([...chatLog, { role: 'user', text: userQ }]);
    setChatInput('');
    setIsTyping(true);

    try {
      const response = await askQuestion(topicTitle, userQ);
      setChatLog(prev => [...prev, { role: 'ai', text: response }]);
    } catch (error) {
      setChatLog(prev => [...prev, { role: 'ai', text: 'Sorry, I am having trouble connecting right now.' }]);
    } finally {
      setIsTyping(false);
    }
  };

  // -------------------------------------------------------------
  // QUIZ ACTIVE UI
  // -------------------------------------------------------------
  if (quizState === 'active' && quizData) {
    return (
      <div className="animate-fade-in" style={{ maxWidth: '700px', margin: '0 auto' }}>
        <h2 style={{ marginBottom: '2rem' }}>Daily Knowledge Check</h2>
        {quizData.questions.map((q: any, idx: number) => (
          <div key={idx} className="glass-panel" style={{ marginBottom: '1.5rem' }}>
            <h3 style={{ fontSize: '1.2rem', marginBottom: '1rem' }}>{idx + 1}. {q.questionText}</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              {q.options.map((opt: string, optIdx: number) => (
                <button
                  key={optIdx}
                  onClick={() => setAnswers({ ...answers, [idx]: optIdx })}
                  style={{
                    padding: '1rem',
                    textAlign: 'left',
                    background: answers[idx] === optIdx ? 'var(--accent-glow)' : 'var(--bg-tertiary)',
                    border: `1px solid ${answers[idx] === optIdx ? 'var(--accent-primary)' : 'var(--glass-border)'}`,
                    borderRadius: 'var(--border-radius-sm)',
                    color: 'var(--text-primary)',
                    cursor: 'pointer',
                    transition: 'all 0.2s'
                  }}
                >
                  {opt}
                </button>
              ))}
            </div>
          </div>
        ))}
        <button 
          className="btn btn-primary" 
          style={{ width: '100%', marginTop: '1rem' }}
          onClick={handleSubmitQuiz}
          disabled={Object.keys(answers).length < quizData.questions.length}
        >
          Submit Answers
        </button>
      </div>
    );
  }

  // -------------------------------------------------------------
  // QUIZ COMPLETED (REVIEW) UI
  // -------------------------------------------------------------
  if (quizState === 'completed') {
    return (
      <div className="animate-fade-in" style={{ maxWidth: '800px', margin: '0 auto' }}>
        <div className="glass-panel" style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <div style={{ fontSize: '4rem', marginBottom: '1rem' }}>🎉</div>
          <h2>Day {todayPlan.day} Completed!</h2>
          <p style={{ fontSize: '1.2rem', margin: '1rem 0' }}>
            You scored <strong className="gradient-text">{score}/{quizData.questions.length}</strong>
          </p>
          <Link to="/" className="btn btn-primary" style={{ marginTop: '1rem' }}>Return to Dashboard</Link>
        </div>

        <h3 style={{ marginBottom: '1.5rem' }}>Detailed Quiz Review</h3>
        
        {quizData.questions.map((q: any, idx: number) => {
          const userAnswer = answers[idx];
          const isCorrect = userAnswer === q.correctAnswerIndex;

          return (
            <div key={idx} className="glass-panel" style={{ 
              marginBottom: '1.5rem', 
              borderLeft: `4px solid ${isCorrect ? 'var(--success)' : 'var(--danger)'}`
            }}>
              <h4 style={{ fontSize: '1.1rem', marginBottom: '1rem' }}>Q{idx + 1}. {q.questionText}</h4>
              
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', marginBottom: '1.5rem' }}>
                {q.options.map((opt: string, optIdx: number) => {
                  let bgColor = 'var(--bg-tertiary)';
                  let borderColor = 'var(--glass-border)';
                  let icon: React.ReactNode = null;

                  if (optIdx === q.correctAnswerIndex) {
                    bgColor = 'rgba(16, 185, 129, 0.1)';
                    borderColor = 'var(--success)';
                    icon = <CheckCircle size={18} color="var(--success)" />;
                  } else if (optIdx === userAnswer && !isCorrect) {
                    bgColor = 'rgba(239, 68, 68, 0.1)';
                    borderColor = 'var(--danger)';
                    icon = <XCircle size={18} color="var(--danger)" />;
                  }

                  return (
                    <div key={optIdx} style={{
                      padding: '1rem',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      background: bgColor,
                      border: `1px solid ${borderColor}`,
                      borderRadius: 'var(--border-radius-sm)',
                    }}>
                      <span>{opt}</span>
                      {icon}
                    </div>
                  )
                })}
              </div>

              <div style={{ 
                background: 'var(--bg-secondary)', 
                padding: '1rem', 
                borderRadius: 'var(--border-radius-sm)',
                borderTop: '1px solid var(--glass-border)'
              }}>
                <h5 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem', color: 'var(--accent-primary)' }}>
                  <Lightbulb size={18} /> Explanation
                </h5>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', lineHeight: '1.6' }}>
                  {q.explanation}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    );
  }

  // -------------------------------------------------------------
  // LEARNING MODULE UI
  // -------------------------------------------------------------
  return (
    <div className="animate-fade-in">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <div>
          <h1 style={{ marginBottom: '0.5rem' }}>Day {todayPlan.day}</h1>
          <p style={{ color: 'var(--text-secondary)' }}>Focus on understanding through practical examples.</p>
        </div>
        {allTopicsCompleted && !todayPlan.quizCompleted && (
          <button className="btn btn-primary" onClick={handleStartQuiz} disabled={quizState === 'generating'}>
            {quizState === 'generating' ? 'Generating Quiz...' : 'Take Daily Quiz'} <Play size={20} />
          </button>
        )}
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
        {todayPlan.topics.map((topic, idx) => (
          <div key={topic.id} className="glass-panel">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.5rem' }}>
              <h2 style={{ fontSize: '1.75rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <span style={{ 
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  width: '32px', height: '32px', borderRadius: '50%', background: 'var(--bg-tertiary)',
                  fontSize: '1rem', color: 'var(--text-secondary)'
                }}>{idx + 1}</span>
                {topic.title}
              </h2>
              {topic.completed ? (
                <div style={{ color: 'var(--success)', display: 'flex', alignItems: 'center', gap: '0.25rem', fontWeight: 'bold' }}>
                  <CheckCircle size={20} /> Learned
                </div>
              ) : (
                <button 
                  className="btn btn-secondary" 
                  onClick={() => markTopicCompleted(currentDayIndex, topic.id)}
                >
                  Mark as Understood
                </button>
              )}
            </div>

            <div style={{ fontSize: '1.1rem', color: 'var(--text-secondary)', marginBottom: '2rem', lineHeight: '1.7' }}>
              <ReactMarkdown>{topic.description}</ReactMarkdown>
            </div>

            <div style={{ background: 'var(--bg-secondary)', padding: '1.5rem', borderRadius: 'var(--border-radius-md)', borderLeft: '4px solid var(--accent-primary)', marginBottom: '1.5rem' }}>
              <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem', color: 'var(--text-primary)' }}>
                <Lightbulb color="var(--accent-primary)" /> Practical Examples
              </h3>
              <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {topic.examples.map((ex, exIdx) => (
                  <li key={exIdx} style={{ display: 'flex', alignItems: 'flex-start', gap: '0.75rem' }}>
                    <ChevronRight color="var(--accent-secondary)" style={{ flexShrink: 0, marginTop: '2px' }} size={20} />
                    <span style={{ color: 'var(--text-primary)', lineHeight: '1.5' }}>{ex}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* ASK AI CHAT FEATURE */}
            <div style={{ borderTop: '1px solid var(--glass-border)', paddingTop: '1.5rem' }}>
              <button 
                className="btn btn-secondary" 
                style={{ width: '100%', display: chatTopicId === topic.id ? 'none' : 'flex' }}
                onClick={() => { setChatTopicId(topic.id); setChatLog([]); }}
              >
                <MessageCircle size={18} /> Have a question? Ask AI
              </button>

              <AnimatePresence>
                {chatTopicId === topic.id && (
                  <motion.div 
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    style={{ background: 'var(--bg-primary)', padding: '1.5rem', borderRadius: 'var(--border-radius-md)', border: '1px solid var(--glass-border)', overflow: 'hidden' }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                      <h4 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}><MessageCircle size={18} color="var(--accent-primary)" /> AI Tutor</h4>
                      <button style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }} onClick={() => setChatTopicId(null)}>Close</button>
                    </div>
                    
                    <div style={{ maxHeight: '300px', overflowY: 'auto', marginBottom: '1rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                      {chatLog.length === 0 && (
                        <p style={{ color: 'var(--text-muted)', fontStyle: 'italic', fontSize: '0.9rem' }}>Ask me anything about {topic.title}!</p>
                      )}
                      {chatLog.map((log, lIdx) => (
                        <div key={lIdx} style={{ 
                          alignSelf: log.role === 'user' ? 'flex-end' : 'flex-start',
                          background: log.role === 'user' ? 'var(--accent-glow)' : 'var(--bg-tertiary)',
                          border: log.role === 'user' ? '1px solid var(--accent-primary)' : '1px solid var(--glass-border)',
                          padding: '0.75rem 1rem',
                          borderRadius: 'var(--border-radius-md)',
                          maxWidth: '85%',
                          fontSize: '0.95rem'
                        }}>
                          <ReactMarkdown>{log.text}</ReactMarkdown>
                        </div>
                      ))}
                      {isTyping && (
                        <div style={{ alignSelf: 'flex-start', padding: '0.75rem 1rem', background: 'var(--bg-tertiary)', borderRadius: 'var(--border-radius-md)', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                          AI is typing...
                        </div>
                      )}
                    </div>

                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                      <input 
                        type="text" 
                        className="input-field" 
                        placeholder="e.g. Can you explain gradient descent again?" 
                        value={chatInput}
                        onChange={e => setChatInput(e.target.value)}
                        onKeyDown={e => e.key === 'Enter' && handleAskQuestion(topic.title)}
                        disabled={isTyping}
                        style={{ padding: '0.75rem' }}
                      />
                      <button className="btn btn-primary" onClick={() => handleAskQuestion(topic.title)} disabled={isTyping || !chatInput.trim()}>
                        <Send size={18} />
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

          </div>
        ))}
      </div>
    </div>
  );
}
