import React, { useState } from 'react';
import { useStore } from '../store';
import { Link } from 'react-router-dom';
import { generateQuiz, askQuestion, generateFlashcards } from '../lib/gemini';
import { CheckCircle, Lightbulb, ChevronRight, Play, MessageCircle, Send, XCircle, Sparkles, BookOpen, Layers, HelpCircle, Loader2 } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import confetti from 'canvas-confetti';
import { motion, AnimatePresence } from 'framer-motion';
import PomodoroTimer from '../components/PomodoroTimer';

type ActiveTab = 'study' | 'flashcards' | 'chat';

const workspaceVariants = {
  hidden: { opacity: 0, y: 10 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.3, ease: 'easeOut' } },
  exit: { opacity: 0, y: -10, transition: { duration: 0.2, ease: 'easeIn' } }
} as const;

export default function Learning() {
  const { currentPlan, markTopicCompleted, completeDailyQuiz, setFlashcardsForDay } = useStore();
  const [activeTab, setActiveTab] = useState<ActiveTab>('study');
  
  // Quiz State
  const [quizState, setQuizState] = useState<'idle' | 'generating' | 'active' | 'completed'>('idle');
  const [quizData, setQuizData] = useState<any>(null);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [score, setScore] = useState(0);

  // Flashcards State
  const [isGeneratingCards, setIsGeneratingCards] = useState(false);
  const [currentCardIdx, setCurrentCardIdx] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);

  // Chat State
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

  // -------------------------------------------------------------
  // TIMER & QUIZ FUNCTIONS
  // -------------------------------------------------------------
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
        colors: ['#6366f1', '#10b981', '#f59e0b']
      });
      confetti({
        particleCount: 5,
        angle: 120,
        spread: 55,
        origin: { x: 1 },
        colors: ['#6366f1', '#10b981', '#f59e0b']
      });

      if (Date.now() < end) {
        requestAnimationFrame(frame);
      }
    };
    frame();
  };

  // -------------------------------------------------------------
  // FLASHCARD FUNCTIONS
  // -------------------------------------------------------------
  const handleGenerateCards = async () => {
    setIsGeneratingCards(true);
    try {
      const cardData = await generateFlashcards(todayPlan.topics);
      if (cardData && cardData.flashcards) {
        setFlashcardsForDay(currentDayIndex, cardData.flashcards);
        setCurrentCardIdx(0);
        setIsFlipped(false);
      }
    } catch (err: any) {
      console.error(err);
      alert("Failed to generate flashcards: " + err.message);
    } finally {
      setIsGeneratingCards(false);
    }
  };

  // -------------------------------------------------------------
  // AI CHAT TUTOR FUNCTIONS
  // -------------------------------------------------------------
  const handleAskQuestion = async () => {
    if (!chatInput.trim()) return;
    
    const userQ = chatInput;
    const newLog = [...chatLog, { role: 'user' as const, text: userQ }];
    setChatLog(newLog);
    setChatInput('');
    setIsTyping(true);

    try {
      const topicTitles = todayPlan.topics.map(t => t.title).join(", ");
      const response = await askQuestion(topicTitles, userQ);
      setChatLog([...newLog, { role: 'ai', text: response }]);
    } catch (error: any) {
      setChatLog([...newLog, { role: 'ai', text: `Sorry, I am having trouble connecting: ${error.message || error}` }]);
    } finally {
      setIsTyping(false);
    }
  };

  // -------------------------------------------------------------
  // QUIZ ACTIVE UI
  // -------------------------------------------------------------
  if (quizState === 'active' && quizData) {
    return (
      <div className="animate-fade-in" style={{ maxWidth: '700px', margin: '0 auto', paddingBottom: '3rem' }}>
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
          style={{ width: '100%', marginTop: '1rem', padding: '1rem' }}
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
      <div className="animate-fade-in" style={{ maxWidth: '800px', margin: '0 auto', paddingBottom: '3rem' }}>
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

  // Flashcards List
  const flashcards = todayPlan.flashcards || [];

  // -------------------------------------------------------------
  // TWO-COLUMN MAIN WORKSPACE UI
  // -------------------------------------------------------------
  return (
    <div className="animate-fade-in" style={{ paddingBottom: '3rem' }}>
      
      {/* CSS Styles for 3D Flipped Flashcards */}
      <style>{`
        .flashcard-container {
          perspective: 1200px;
          width: 100%;
          max-width: 500px;
          height: 310px;
          cursor: pointer;
          margin: 1.5rem auto;
        }
        .flashcard-inner {
          position: relative;
          width: 100%;
          height: 100%;
          text-align: center;
          transition: transform 0.6s cubic-bezier(0.34, 1.56, 0.64, 1);
          transform-style: preserve-3d;
        }
        .flashcard-inner.flipped {
          transform: rotateY(180deg);
        }
        .flashcard-front, .flashcard-back {
          position: absolute;
          width: 100%;
          height: 100%;
          -webkit-backface-visibility: hidden;
          backface-visibility: hidden;
          display: flex;
          flex-direction: column;
          align-items: center;
          justifyContent: center;
          padding: 2.25rem;
          border-radius: var(--border-radius-lg);
          border: 1px solid var(--glass-border);
          background: var(--glass-bg);
          box-shadow: var(--glass-shadow);
          overflow-y: auto;
          transition: border-color 0.3s;
        }
        .flashcard-back {
          transform: rotateY(180deg);
          background: var(--bg-tertiary);
          border-color: var(--accent-primary);
        }
      `}</style>

      {/* Header Row */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <div>
          <h1 style={{ marginBottom: '0.25rem', fontWeight: 800 }}>Day {todayPlan.day}</h1>
          <p style={{ color: 'var(--text-secondary)' }}>Focus on understanding through practical examples.</p>
        </div>
        {allTopicsCompleted && !todayPlan.quizCompleted && (
          <motion.button 
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            className="btn btn-primary" 
            onClick={handleStartQuiz} 
            disabled={quizState === 'generating'}
          >
            {quizState === 'generating' ? 'Generating Quiz...' : 'Take Daily Quiz'} <Play size={20} fill="white" stroke="none" />
          </motion.button>
        )}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '2rem', alignItems: 'start' }}>
        
        {/* Left Column: Learning Tabs Workspace */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', gridColumn: 'span 2 / span 2' }}>
          
          {/* Custom Premium Tabs Selection with Liquid indicator */}
          <div style={{ display: 'flex', gap: '0.5rem', borderBottom: '1px solid var(--glass-border)', paddingBottom: '0.75rem', overflowX: 'auto' }}>
            <button
              onClick={() => setActiveTab('study')}
              style={{
                background: 'none', border: 'none',
                color: activeTab === 'study' ? 'var(--accent-primary)' : 'var(--text-muted)',
                fontWeight: activeTab === 'study' ? '600' : '500',
                fontSize: '1rem', cursor: 'pointer', padding: '0.5rem 1.25rem',
                position: 'relative',
                display: 'inline-flex', alignItems: 'center', gap: '0.4rem',
                transition: 'color 0.2s'
              }}
            >
              <BookOpen size={18} /> Study Guide
              {activeTab === 'study' && (
                <motion.div
                  layoutId="activeTabUnderline"
                  style={{
                    position: 'absolute',
                    bottom: '-0.85rem',
                    left: 0,
                    right: 0,
                    height: '2px',
                    background: 'var(--accent-primary)',
                  }}
                  transition={{ type: 'spring', stiffness: 350, damping: 28 }}
                />
              )}
            </button>

            <button
              onClick={() => setActiveTab('flashcards')}
              style={{
                background: 'none', border: 'none',
                color: activeTab === 'flashcards' ? 'var(--accent-primary)' : 'var(--text-muted)',
                fontWeight: activeTab === 'flashcards' ? '600' : '500',
                fontSize: '1rem', cursor: 'pointer', padding: '0.5rem 1.25rem',
                position: 'relative',
                display: 'inline-flex', alignItems: 'center', gap: '0.4rem',
                transition: 'color 0.2s'
              }}
            >
              <Layers size={18} /> Flashcards
              {activeTab === 'flashcards' && (
                <motion.div
                  layoutId="activeTabUnderline"
                  style={{
                    position: 'absolute',
                    bottom: '-0.85rem',
                    left: 0,
                    right: 0,
                    height: '2px',
                    background: 'var(--accent-primary)',
                  }}
                  transition={{ type: 'spring', stiffness: 350, damping: 28 }}
                />
              )}
            </button>

            <button
              onClick={() => setActiveTab('chat')}
              style={{
                background: 'none', border: 'none',
                color: activeTab === 'chat' ? 'var(--accent-primary)' : 'var(--text-muted)',
                fontWeight: activeTab === 'chat' ? '600' : '500',
                fontSize: '1rem', cursor: 'pointer', padding: '0.5rem 1.25rem',
                position: 'relative',
                display: 'inline-flex', alignItems: 'center', gap: '0.4rem',
                transition: 'color 0.2s'
              }}
            >
              <MessageCircle size={18} /> AI Tutor Chat
              {activeTab === 'chat' && (
                <motion.div
                  layoutId="activeTabUnderline"
                  style={{
                    position: 'absolute',
                    bottom: '-0.85rem',
                    left: 0,
                    right: 0,
                    height: '2px',
                    background: 'var(--accent-primary)',
                  }}
                  transition={{ type: 'spring', stiffness: 350, damping: 28 }}
                />
              )}
            </button>
          </div>

          {/* Dynamic Tabs Content with Slide-Fade */}
          <div style={{ minHeight: '400px' }}>
            <AnimatePresence mode="wait">
              <motion.div
                key={activeTab}
                variants={workspaceVariants}
                initial="hidden"
                animate="visible"
                exit="exit"
              >
                
                {/* STUDY GUIDE TAB */}
                {activeTab === 'study' && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
                    {todayPlan.topics.map((topic, idx) => (
                      <motion.div 
                        key={topic.id} 
                        className="glass-panel"
                        whileHover={{ y: -2 }}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.5rem' }}>
                          <h2 style={{ fontSize: '1.6rem', display: 'flex', alignItems: 'center', gap: '0.75rem', margin: 0, fontWeight: 700 }}>
                            <span style={{ 
                              display: 'flex', alignItems: 'center', justifyContent: 'center',
                              width: '32px', height: '32px', borderRadius: '50%', background: 'var(--bg-tertiary)',
                              fontSize: '1rem', color: 'var(--text-secondary)'
                            }}>{idx + 1}</span>
                            {topic.title}
                          </h2>
                          
                          {topic.completed ? (
                            <div style={{ color: 'var(--success)', display: 'flex', alignItems: 'center', gap: '0.25rem', fontWeight: 'bold' }}>
                              <CheckCircle size={20} /> Mastered
                            </div>
                          ) : (
                            <motion.button 
                              whileHover={{ scale: 1.02 }}
                              whileTap={{ scale: 0.98 }}
                              className="btn btn-secondary" 
                              onClick={() => markTopicCompleted(currentDayIndex, topic.id)}
                              style={{ padding: '0.45rem 1rem', fontSize: '0.85rem' }}
                            >
                              Mark as Understood
                            </motion.button>
                          )}
                        </div>

                        <div style={{ fontSize: '1.05rem', color: 'var(--text-secondary)', marginBottom: '1.5rem', lineHeight: '1.7' }}>
                          <ReactMarkdown>{topic.description}</ReactMarkdown>
                        </div>

                        <div style={{ background: 'var(--bg-secondary)', padding: '1.5rem', borderRadius: 'var(--border-radius-md)', borderLeft: '4px solid var(--accent-primary)', borderRight: '1px solid var(--glass-border)', borderTop: '1px solid var(--glass-border)', borderBottom: '1px solid var(--glass-border)' }}>
                          <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem', color: 'var(--text-primary)', fontSize: '1.15rem', fontWeight: 700 }}>
                            <Lightbulb size={18} color="var(--accent-primary)" /> Practical Exercises & Snippets
                          </h3>
                          <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                            {topic.examples.map((ex, exIdx) => (
                              <li key={exIdx} style={{ display: 'flex', alignItems: 'flex-start', gap: '0.5rem' }}>
                                <ChevronRight color="var(--accent-secondary)" style={{ flexShrink: 0, marginTop: '3px' }} size={16} />
                                <span style={{ color: 'var(--text-primary)', lineHeight: '1.5', fontSize: '0.95rem' }}>{ex}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                )}

                {/* FLASHCARDS TAB */}
                {activeTab === 'flashcards' && (
                  <div style={{ textAlign: 'center' }}>
                    {flashcards.length === 0 ? (
                      <div className="glass-panel" style={{ padding: '4rem 2rem' }}>
                        <Layers size={48} color="var(--accent-primary)" style={{ marginBottom: '1rem' }} />
                        <h3 style={{ fontWeight: 700 }}>Interactive Flashcards</h3>
                        <p style={{ color: 'var(--text-muted)', margin: '1rem auto 1.75rem auto', maxWidth: '420px', lineHeight: 1.5 }}>
                          Ready for active learning? Let Gemini 1.5 Pro analyze today's topics and generate customized digital cards.
                        </p>
                        <motion.button 
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.98 }}
                          className="btn btn-primary" 
                          onClick={handleGenerateCards}
                          disabled={isGeneratingCards}
                          style={{ padding: '0.9rem 1.8rem' }}
                        >
                          {isGeneratingCards ? (
                            <>
                              <Loader2 size={18} className="animate-spin" style={{ animation: 'spin 1s linear infinite' }} />
                              Assembling Deck...
                            </>
                          ) : (
                            <>
                              <Sparkles size={18} /> Compile Flashcard Deck
                            </>
                          )}
                        </motion.button>
                      </div>
                    ) : (
                      <div>
                        <p style={{ color: 'var(--text-secondary)', marginBottom: '1rem', fontWeight: 500 }}>
                          Card <strong>{currentCardIdx + 1}</strong> of {flashcards.length}
                        </p>

                        {/* 3D Flip Card with spring slide cycling */}
                        <AnimatePresence mode="wait">
                          <motion.div 
                            key={currentCardIdx}
                            initial={{ opacity: 0, x: 25, scale: 0.98 }}
                            animate={{ opacity: 1, x: 0, scale: 1 }}
                            exit={{ opacity: 0, x: -25, scale: 0.98 }}
                            transition={{ type: 'spring', stiffness: 350, damping: 25 }}
                            className="flashcard-container" 
                            onClick={() => setIsFlipped(!isFlipped)}
                          >
                            <div className={`flashcard-inner ${isFlipped ? 'flipped' : ''}`}>
                              
                              {/* Front */}
                              <div className="flashcard-front">
                                <span style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--accent-primary)', fontWeight: 700, letterSpacing: '1px', marginBottom: '1.25rem' }}>
                                  Front Side
                                </span>
                                <h3 style={{ fontSize: '1.25rem', fontWeight: 600, lineHeight: 1.4, margin: 0 }}>
                                  {flashcards[currentCardIdx].front}
                                </h3>
                                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '2.5rem', fontStyle: 'italic' }}>
                                  Click to reveal explanation
                                </span>
                              </div>

                              {/* Back */}
                              <div className="flashcard-back">
                                <span style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--success)', fontWeight: 700, letterSpacing: '1px', marginBottom: '1.25rem' }}>
                                  Explanation Back
                                </span>
                                <p style={{ fontSize: '0.95rem', color: 'var(--text-secondary)', lineHeight: 1.5, margin: 0 }}>
                                  {flashcards[currentCardIdx].back}
                                </p>
                                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '2.5rem', fontStyle: 'italic' }}>
                                  Click to flip back
                                </span>
                              </div>

                            </div>
                          </motion.div>
                        </AnimatePresence>

                        {/* Controls */}
                        <div style={{ display: 'flex', justifyContent: 'center', gap: '1rem', marginTop: '1.5rem' }}>
                          <motion.button
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                            className="btn btn-secondary"
                            disabled={currentCardIdx === 0}
                            onClick={() => {
                              setCurrentCardIdx(currentCardIdx - 1);
                              setIsFlipped(false);
                            }}
                          >
                            Previous Card
                          </motion.button>

                          <motion.button
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                            className="btn btn-primary"
                            onClick={() => {
                              if (currentCardIdx < flashcards.length - 1) {
                                setCurrentCardIdx(currentCardIdx + 1);
                                setIsFlipped(false);
                              } else {
                                setCurrentCardIdx(0);
                                setIsFlipped(false);
                              }
                            }}
                          >
                            {currentCardIdx === flashcards.length - 1 ? 'Finish Deck' : 'Next Card'}
                          </motion.button>
                        </div>

                        <button 
                          className="btn btn-secondary" 
                          onClick={handleGenerateCards}
                          disabled={isGeneratingCards}
                          style={{ marginTop: '2rem', fontSize: '0.8rem', padding: '0.5rem 1rem' }}
                        >
                          Regenerate Cards
                        </button>
                      </div>
                    )}
                  </div>
                )}

                {/* AI TUTOR CHAT TAB */}
                {activeTab === 'chat' && (
                  <div className="glass-panel" style={{ padding: '1.75rem', display: 'flex', flexDirection: 'column', height: '510px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', borderBottom: '1px solid var(--glass-border)', paddingBottom: '0.75rem', marginBottom: '1.25rem' }}>
                      <MessageCircle size={20} color="var(--accent-primary)" />
                      <div style={{ textAlign: 'left' }}>
                        <h3 style={{ fontSize: '1.05rem', margin: 0, fontWeight: 700 }}>AI Tutor Workspace</h3>
                        <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', margin: 0 }}>Discuss specific formulas, code snippets, or custom questions.</p>
                      </div>
                    </div>

                    {/* Messages logs */}
                    <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '1rem', paddingRight: '0.5rem', marginBottom: '1.25rem' }}>
                      {chatLog.length === 0 ? (
                        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', color: 'var(--text-muted)' }}>
                          <HelpCircle size={32} style={{ marginBottom: '0.5rem', opacity: 0.6 }} />
                          <p style={{ fontStyle: 'italic', fontSize: '0.9rem', textAlign: 'center', maxWidth: '300px', lineHeight: 1.5 }}>
                            Ask me any clarifying questions about today's roadmap:
                            <strong style={{ display: 'block', color: 'var(--text-secondary)', marginTop: '0.25rem', fontSize: '0.85rem' }}>
                              {todayPlan.topics.map(t => t.title).join(" / ")}
                            </strong>
                          </p>
                        </div>
                      ) : (
                        chatLog.map((log, lIdx) => (
                          <motion.div 
                            key={lIdx} 
                            initial={{ scale: 0.96, opacity: 0, y: 10 }}
                            animate={{ scale: 1, opacity: 1, y: 0 }}
                            transition={{ type: 'spring', stiffness: 350, damping: 25 }}
                            style={{ 
                              alignSelf: log.role === 'user' ? 'flex-end' : 'flex-start',
                              background: log.role === 'user' ? 'var(--accent-glow)' : 'var(--bg-tertiary)',
                              border: log.role === 'user' ? '1px solid var(--accent-primary)' : '1px solid var(--glass-border)',
                              padding: '0.85rem 1.1rem',
                              borderRadius: 'var(--border-radius-md)',
                              maxWidth: '85%',
                              fontSize: '0.95rem',
                              textAlign: 'left'
                            }}
                          >
                            <ReactMarkdown>{log.text}</ReactMarkdown>
                          </motion.div>
                        ))
                      )}
                      {isTyping && (
                        <div style={{ alignSelf: 'flex-start', padding: '0.75rem 1rem', background: 'var(--bg-tertiary)', borderRadius: 'var(--border-radius-md)', color: 'var(--text-muted)', fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                          <Loader2 size={14} className="animate-spin" style={{ animation: 'spin 1s linear infinite' }} />
                          Gemini is formulating response...
                        </div>
                      )}
                    </div>

                    {/* Inputs */}
                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                      <input 
                        type="text" 
                        className="input-field" 
                        placeholder="e.g., Can you give me another coding example of this?" 
                        value={chatInput}
                        onChange={e => setChatInput(e.target.value)}
                        onKeyDown={e => e.key === 'Enter' && handleAskQuestion()}
                        disabled={isTyping}
                        style={{ padding: '0.75rem' }}
                      />
                      <motion.button 
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        className="btn btn-primary" 
                        onClick={handleAskQuestion} 
                        disabled={isTyping || !chatInput.trim()}
                      >
                        <Send size={18} />
                      </motion.button>
                    </div>
                  </div>
                )}

              </motion.div>
            </AnimatePresence>
          </div>
        </div>

        {/* Right Column: Sticky Pomodoro Focus sidebar timer */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <div style={{ position: 'sticky', top: '2.5rem' }}>
            <PomodoroTimer />
            
            {/* Mission status panel */}
            <div className="glass-panel" style={{ marginTop: '1.5rem', padding: '1.25rem' }}>
              <h4 style={{ fontSize: '0.95rem', marginBottom: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.4rem', fontWeight: 700 }}>
                <CheckCircle size={15} color="var(--success)" /> Day {todayPlan.day} Mission status
              </h4>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                {todayPlan.topics.map((t, idx) => (
                  <div key={idx} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.85rem' }}>
                    <span style={{
                      width: '6px', height: '6px', borderRadius: '50%',
                      background: t.completed ? 'var(--success)' : 'var(--warning)'
                    }}></span>
                    <span style={{ 
                      color: t.completed ? 'var(--text-muted)' : 'var(--text-primary)',
                      textDecoration: t.completed ? 'line-through' : 'none',
                      fontWeight: 500
                    }}>{t.title}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

      </div>
      <style>{`
        @keyframes spin { 100% { transform: rotate(360deg); } }
      `}</style>
    </div>
  );
}
