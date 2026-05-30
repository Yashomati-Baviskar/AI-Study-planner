import React, { useState, useEffect, useRef } from 'react';
import { useStore } from '../store';
import { Play, Pause, RotateCcw, Volume2, VolumeX, Sparkles, Award } from 'lucide-react';
import confetti from 'canvas-confetti';

type TimerMode = 'focus' | 'short' | 'long';

export default function PomodoroTimer() {
  const addXP = useStore((state) => state.addXP);
  
  const [mode, setMode] = useState<TimerMode>('focus');
  const [isActive, setIsActive] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [isTestMode, setIsTestMode] = useState(false);

  // Time durations in seconds
  const DURATIONS = {
    focus: 25 * 60,
    short: 5 * 60,
    long: 15 * 60
  };

  const TEST_DURATIONS = {
    focus: 10,
    short: 5,
    long: 8
  };

  const getDuration = (m: TimerMode) => {
    return isTestMode ? TEST_DURATIONS[m] : DURATIONS[m];
  };

  const [timeLeft, setTimeLeft] = useState(getDuration('focus'));
  const timerRef = useRef<any>(null);

  useEffect(() => {
    setTimeLeft(getDuration(mode));
    if (isActive) {
      setIsActive(false);
    }
  }, [mode, isTestMode]);

  useEffect(() => {
    if (isActive) {
      timerRef.current = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            handleTimerComplete();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    }

    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
  }, [isActive, mode, isTestMode]);

  const handleTimerComplete = () => {
    setIsActive(false);
    playSynthesizerChime();

    // Trigger Confetti
    confetti({
      particleCount: 80,
      spread: 60,
      origin: { y: 0.8 },
      colors: ['#6366f1', '#10b981', '#f59e0b']
    });

    if (mode === 'focus') {
      addXP(20);
      alert("🎉 Fantastic job! Focus session completed! You earned +20 XP.");
    } else {
      alert("⏱️ Break completed! Ready to crush the next task?");
    }

    // Automatically transition to break or focus
    if (mode === 'focus') {
      setMode('short');
    } else {
      setMode('focus');
    }
  };

  const playSynthesizerChime = () => {
    if (isMuted) return;
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      
      // Note 1: C5
      const osc1 = ctx.createOscillator();
      const gain1 = ctx.createGain();
      osc1.connect(gain1);
      gain1.connect(ctx.destination);
      osc1.frequency.setValueAtTime(523.25, ctx.currentTime);
      gain1.gain.setValueAtTime(0.08, ctx.currentTime);
      gain1.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.4);
      osc1.start();
      osc1.stop(ctx.currentTime + 0.4);

      // Note 2: E5 (slightly delayed)
      const osc2 = ctx.createOscillator();
      const gain2 = ctx.createGain();
      osc2.connect(gain2);
      gain2.connect(ctx.destination);
      osc2.frequency.setValueAtTime(659.25, ctx.currentTime + 0.15);
      gain2.gain.setValueAtTime(0, ctx.currentTime);
      gain2.gain.setValueAtTime(0.08, ctx.currentTime + 0.15);
      gain2.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.55);
      osc2.start(ctx.currentTime + 0.15);
      osc2.stop(ctx.currentTime + 0.55);
    } catch (e) {
      console.warn("AudioContext chime failed:", e);
    }
  };

  const handleToggleActive = () => {
    setIsActive(!isActive);
  };

  const handleReset = () => {
    setIsActive(false);
    setTimeLeft(getDuration(mode));
  };

  // Format seconds to MM:SS
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // Circular progress calculations
  const totalDuration = getDuration(mode);
  const percentLeft = totalDuration === 0 ? 0 : timeLeft / totalDuration;
  const radius = 54;
  const circumference = 2 * Math.PI * radius; // ~339.3
  const strokeDashoffset = circumference * (1 - percentLeft);

  const getModeColor = () => {
    if (mode === 'focus') return 'var(--accent-primary)';
    if (mode === 'short') return 'var(--success)';
    return 'var(--warning)';
  };

  return (
    <div className="glass-panel" style={{ 
      display: 'flex', 
      flexDirection: 'column', 
      alignItems: 'center', 
      padding: '1.5rem',
      position: 'relative',
      overflow: 'hidden',
      border: `1px solid ${isActive ? 'var(--accent-glow)' : 'var(--glass-border)'}`,
      transition: 'border-color 0.3s ease'
    }}>
      {/* Background aura when running */}
      {isActive && (
        <div style={{
          position: 'absolute',
          top: '-50%',
          left: '-50%',
          width: '200%',
          height: '200%',
          background: `radial-gradient(circle, ${getModeColor()}15 0%, transparent 60%)`,
          zIndex: 0,
          pointerEvents: 'none'
        }}></div>
      )}

      <div style={{ position: 'relative', zIndex: 1, width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        
        {/* Header Options */}
        <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%', alignItems: 'center', marginBottom: '1rem' }}>
          <h3 style={{ fontSize: '1.15rem', margin: 0, display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            <Sparkles size={16} color={getModeColor()} /> Focus Engine
          </h3>
          
          <div style={{ display: 'flex', gap: '0.25rem', alignItems: 'center' }}>
            <button 
              onClick={() => setIsMuted(!isMuted)}
              style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', display: 'flex', alignItems: 'center', padding: '4px' }}
              title={isMuted ? "Unmute Timer" : "Mute Timer"}
            >
              {isMuted ? <VolumeX size={16} /> : <Volume2 size={16} />}
            </button>
            <label style={{ fontSize: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.25rem', cursor: 'pointer', color: 'var(--text-muted)', borderLeft: '1px solid var(--glass-border)', paddingLeft: '6px', marginLeft: '2px' }}>
              <input 
                type="checkbox" 
                checked={isTestMode} 
                onChange={(e) => setIsTestMode(e.target.checked)} 
                style={{ cursor: 'pointer' }}
              />
              Test (10s)
            </label>
          </div>
        </div>

        {/* Tab Selection */}
        <div style={{ display: 'flex', gap: '0.25rem', width: '100%', background: 'var(--bg-tertiary)', padding: '3px', borderRadius: 'var(--border-radius-sm)', marginBottom: '1.25rem' }}>
          {(['focus', 'short', 'long'] as TimerMode[]).map((m) => (
            <button
              key={m}
              onClick={() => setMode(m)}
              style={{
                flex: 1,
                padding: '0.4rem 0.5rem',
                border: 'none',
                background: mode === m ? 'var(--bg-primary)' : 'transparent',
                color: mode === m ? 'var(--text-primary)' : 'var(--text-muted)',
                fontWeight: mode === m ? '600' : 'normal',
                borderRadius: '6px',
                fontSize: '0.8rem',
                cursor: 'pointer',
                transition: 'all 0.2s',
                boxShadow: mode === m ? '0 1px 3px rgba(0,0,0,0.1)' : 'none'
              }}
            >
              {m === 'focus' ? 'Focus (25m)' : m === 'short' ? 'Short Break' : 'Long Break'}
            </button>
          ))}
        </div>

        {/* Circular Display */}
        <div style={{ position: 'relative', width: '130px', height: '130px', margin: '0.5rem 0 1.25rem 0' }}>
          <svg style={{ transform: 'rotate(-90deg)', width: '100%', height: '100%' }}>
            {/* Background ring */}
            <circle
              cx="65"
              cy="65"
              r={radius}
              fill="transparent"
              stroke="var(--bg-tertiary)"
              strokeWidth="6"
            />
            {/* Active progress ring */}
            <circle
              cx="65"
              cy="65"
              r={radius}
              fill="transparent"
              stroke={getModeColor()}
              strokeWidth="6"
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              strokeLinecap="round"
              style={{
                transition: isActive ? 'stroke-dashoffset 1s linear' : 'stroke-dashoffset 0.3s ease, stroke 0.3s ease'
              }}
            />
          </svg>

          {/* Time digits text */}
          <div style={{
            position: 'absolute',
            top: 0, left: 0, width: '100%', height: '100%',
            display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center'
          }}>
            <span style={{ fontSize: '1.6rem', fontWeight: 700, fontFamily: 'monospace', letterSpacing: '-1px', color: 'var(--text-primary)', marginTop: '2px' }}>
              {formatTime(timeLeft)}
            </span>
            <span style={{ fontSize: '0.7rem', textTransform: 'uppercase', letterSpacing: '1px', color: 'var(--text-muted)', fontWeight: 600 }}>
              {mode === 'focus' ? 'Study' : 'Break'}
            </span>
          </div>
        </div>

        {/* Buttons Controls */}
        <div style={{ display: 'flex', gap: '0.75rem', width: '100%', justifyContent: 'center' }}>
          <button
            onClick={handleToggleActive}
            className="btn btn-primary"
            style={{
              padding: '0.5rem 1.25rem',
              borderRadius: 'var(--border-radius-sm)',
              fontSize: '0.85rem',
              display: 'flex',
              alignItems: 'center',
              gap: '0.4rem',
              flex: 2,
              background: isActive ? 'var(--bg-tertiary)' : 'var(--accent-gradient)',
              color: isActive ? 'var(--text-primary)' : 'white',
              border: isActive ? '1px solid var(--glass-border)' : 'none',
              boxShadow: isActive ? 'none' : '0 4px 12px var(--accent-glow)'
            }}
          >
            {isActive ? (
              <>
                <Pause size={15} /> Pause
              </>
            ) : (
              <>
                <Play size={15} /> Start
              </>
            )}
          </button>

          <button
            onClick={handleReset}
            className="btn btn-secondary"
            style={{
              padding: '0.5rem 0.75rem',
              borderRadius: 'var(--border-radius-sm)',
              fontSize: '0.85rem',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flex: 1
            }}
            title="Reset Timer"
          >
            <RotateCcw size={15} />
          </button>
        </div>

        {mode === 'focus' && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', marginTop: '1rem', color: 'var(--warning)', fontSize: '0.75rem', fontWeight: 600 }}>
            <Award size={14} /> Completion awards +20 XP
          </div>
        )}

      </div>
    </div>
  );
}
