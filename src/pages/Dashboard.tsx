import React from 'react';
import { useStore } from '../store';
import { Link } from 'react-router-dom';
import { PlayCircle, Target, Award, TrendingUp } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

export default function Dashboard() {
  const { currentPlan, streak, rewards, xp, level } = useStore();

  if (!currentPlan) {
    return (
      <div className="animate-fade-in" style={{ textAlign: 'center', marginTop: '4rem' }}>
        <h1 className="gradient-text" style={{ fontSize: '3rem', marginBottom: '1rem' }}>Welcome to AI Study Planner</h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '1.2rem', marginBottom: '2rem' }}>
          Upload your syllabus and let AI craft the perfect study plan for you.
        </p>
        <Link to="/analyzer" className="btn btn-primary" style={{ padding: '1rem 2rem', fontSize: '1.2rem' }}>
          <Target size={24} /> Get Started Now
        </Link>
      </div>
    );
  }

  // Calculate overall progress
  const totalTopics = currentPlan.dailyPlans.reduce((acc, day) => acc + day.topics.length, 0);
  const completedTopics = currentPlan.dailyPlans.reduce(
    (acc, day) => acc + day.topics.filter(t => t.completed).length, 0
  );
  const progressPercent = totalTopics === 0 ? 0 : Math.round((completedTopics / totalTopics) * 100);

  // Get today's plan (assuming day 1 if none completed, otherwise the first day with uncompleted topics)
  const currentDayIndex = currentPlan.dailyPlans.findIndex(day => 
    !day.quizCompleted || day.topics.some(t => !t.completed)
  ) ?? 0;
  
  const todayPlan = currentPlan.dailyPlans[currentDayIndex === -1 ? currentPlan.dailyPlans.length - 1 : currentDayIndex];

  const chartData = currentPlan.dailyPlans
    .filter(day => day.quizCompleted && day.score !== undefined)
    .map(day => ({
      name: `Day ${day.day}`,
      score: day.score
    }));

  const currentLevelXP = xp % 500;
  const xpPercent = Math.round((currentLevelXP / 500) * 100);

  return (
    <div className="animate-fade-in">
      <h1 style={{ marginBottom: '0.5rem' }}>Dashboard</h1>
      <p style={{ color: 'var(--text-secondary)', marginBottom: '2rem' }}>Welcome back! You're on a {streak} day streak. 🔥</p>

      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '2rem' }}>
        {/* Main Content */}
        <div>
          <div className="glass-panel" style={{ marginBottom: '2rem' }}>
            <h2 style={{ fontSize: '1.5rem', marginBottom: '1rem' }}>Course Progress: {currentPlan.title}</h2>
            <div style={{ width: '100%', background: 'var(--bg-tertiary)', height: '12px', borderRadius: '12px', overflow: 'hidden', marginBottom: '1rem' }}>
              <div style={{ 
                width: `${progressPercent}%`, 
                height: '100%', 
                background: 'var(--accent-gradient)',
                transition: 'width var(--transition-slow)'
              }}></div>
            </div>
            <p style={{ color: 'var(--text-muted)' }}>{completedTopics} of {totalTopics} topics completed ({progressPercent}%)</p>
          </div>

          <div className="glass-panel">
            <h2 style={{ fontSize: '1.5rem', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <PlayCircle color="var(--accent-primary)" /> Today's Mission (Day {todayPlan.day})
            </h2>
            <ul style={{ listStyle: 'none', marginBottom: '1.5rem' }}>
              {todayPlan.topics.map((topic, idx) => (
                <li key={idx} style={{ 
                  padding: '1rem', 
                  background: 'var(--bg-secondary)', 
                  marginBottom: '0.5rem',
                  borderRadius: 'var(--border-radius-sm)',
                  borderLeft: `4px solid ${topic.completed ? 'var(--success)' : 'var(--warning)'}`,
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center'
                }}>
                  <span>{topic.title}</span>
                  {topic.completed && <span style={{ color: 'var(--success)', fontSize: '0.8rem', fontWeight: 'bold' }}>✓ DONE</span>}
                </li>
              ))}
            </ul>
            <Link to="/learning" className="btn btn-primary" style={{ width: '100%' }}>
              Continue Learning
            </Link>
          </div>

          {chartData.length > 0 && (
            <div className="glass-panel" style={{ marginTop: '2rem' }}>
              <h2 style={{ fontSize: '1.5rem', marginBottom: '1rem' }}>Quiz Performance</h2>
              <div style={{ height: '300px', width: '100%' }}>
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={chartData} margin={{ top: 5, right: 20, bottom: 5, left: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--glass-border)" />
                    <XAxis dataKey="name" stroke="var(--text-secondary)" />
                    <YAxis stroke="var(--text-secondary)" />
                    <Tooltip 
                      contentStyle={{ backgroundColor: 'var(--bg-primary)', border: '1px solid var(--glass-border)', borderRadius: '8px' }}
                      itemStyle={{ color: 'var(--accent-primary)' }}
                    />
                    <Line type="monotone" dataKey="score" stroke="var(--accent-primary)" strokeWidth={3} dot={{ r: 6, fill: 'var(--accent-secondary)' }} activeDot={{ r: 8 }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}
        </div>

        {/* Sidebar Widgets */}
        <div>
          <div className="glass-panel" style={{ marginBottom: '2rem', textAlign: 'center' }}>
            <h3 style={{ fontSize: '1.25rem', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}>
              <TrendingUp color="var(--accent-secondary)" /> Level {level}
            </h3>
            <p style={{ fontSize: '2rem', fontWeight: 'bold', margin: '0.5rem 0' }}>{xp} XP</p>
            <div style={{ width: '100%', background: 'var(--bg-tertiary)', height: '8px', borderRadius: '4px', overflow: 'hidden', marginBottom: '0.5rem' }}>
              <div style={{ 
                width: `${xpPercent}%`, 
                height: '100%', 
                background: 'var(--accent-gradient)',
                transition: 'width var(--transition-slow)'
              }}></div>
            </div>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>{500 - currentLevelXP} XP to Level {level + 1}</p>
          </div>

          <div className="glass-panel" style={{ marginBottom: '2rem', textAlign: 'center' }}>
            <div style={{ fontSize: '4rem', marginBottom: '1rem' }}>🔥</div>
            <h3 style={{ fontSize: '1.25rem', marginBottom: '0.5rem' }}>Streak Maintained</h3>
            <p style={{ color: 'var(--text-muted)' }}>You've studied {streak} days in a row! Keep it up to unlock rewards.</p>
          </div>

          <div className="glass-panel">
            <h3 style={{ fontSize: '1.25rem', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Award color="var(--warning)" /> Recent Rewards
            </h3>
            {rewards.length === 0 ? (
              <p style={{ color: 'var(--text-muted)' }}>Study consistently to earn badges!</p>
            ) : (
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                {rewards.map((r, i) => (
                  <div key={i} style={{ 
                    padding: '0.5rem 1rem', 
                    background: 'rgba(245, 158, 11, 0.1)',
                    color: 'var(--warning)',
                    border: '1px solid rgba(245, 158, 11, 0.2)',
                    borderRadius: '20px',
                    fontSize: '0.85rem',
                    fontWeight: 500
                  }}>
                    {r.replace(/_/g, ' ')}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
