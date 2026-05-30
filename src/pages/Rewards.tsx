import React from 'react';
import { useStore } from '../store';
import { Award, Flame, Star, Trophy } from 'lucide-react';

export default function Rewards() {
  const { streak, rewards, currentPlan } = useStore();

  const allPossibleRewards = [
    { id: '3_DAY_STREAK', name: '3-Day Streak', description: 'Studied for 3 consecutive days', icon: Flame, color: '#f59e0b' },
    { id: '7_DAY_STREAK', name: 'Week Warrior', description: 'Studied for 7 consecutive days', icon: Star, color: '#8b5cf6' },
    { id: '30_DAY_STREAK', name: 'Monthly Master', description: 'Studied for 30 consecutive days', icon: Trophy, color: '#ef4444' },
    { id: 'FIRST_QUIZ', name: 'Quiz Beginner', description: 'Aced your first quiz', icon: Award, color: '#10b981' }
  ];

  const totalTopics = currentPlan?.dailyPlans.reduce((acc, day) => acc + day.topics.length, 0) || 0;
  const completedTopics = currentPlan?.dailyPlans.reduce(
    (acc, day) => acc + day.topics.filter(t => t.completed).length, 0
  ) || 0;

  return (
    <div className="animate-fade-in">
      <h1 style={{ marginBottom: '0.5rem' }}>Rewards & Streaks</h1>
      <p style={{ color: 'var(--text-secondary)', marginBottom: '2rem' }}>Stay motivated by building your streak and unlocking badges.</p>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem', marginBottom: '2rem' }}>
        {/* Streak Card */}
        <div className="glass-panel" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '3rem' }}>
          <div style={{ position: 'relative' }}>
            <Flame size={80} className={streak > 0 ? "streak-fire" : ""} style={{ color: streak > 0 ? 'var(--warning)' : 'var(--text-muted)' }} />
          </div>
          <h2 style={{ fontSize: '3rem', margin: '1rem 0 0.5rem 0' }}>{streak}</h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '1.2rem' }}>Day Streak</p>
        </div>

        {/* Stats Card */}
        <div className="glass-panel" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', padding: '3rem' }}>
          <h3 style={{ fontSize: '1.5rem', marginBottom: '1.5rem', color: 'var(--text-primary)' }}>Your Statistics</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--glass-border)', paddingBottom: '0.5rem' }}>
              <span style={{ color: 'var(--text-secondary)' }}>Total Topics Learned</span>
              <span style={{ fontWeight: 'bold' }}>{completedTopics} / {totalTopics}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--glass-border)', paddingBottom: '0.5rem' }}>
              <span style={{ color: 'var(--text-secondary)' }}>Quizzes Completed</span>
              <span style={{ fontWeight: 'bold' }}>
                {currentPlan?.dailyPlans.filter(d => d.quizCompleted).length || 0}
              </span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--text-secondary)' }}>Badges Unlocked</span>
              <span style={{ fontWeight: 'bold' }}>{rewards.length}</span>
            </div>
          </div>
        </div>
      </div>

      <h2 style={{ fontSize: '1.8rem', marginBottom: '1.5rem' }}>Badges Collection</h2>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '1.5rem' }}>
        {allPossibleRewards.map(reward => {
          const isUnlocked = rewards.includes(reward.id);
          const Icon = reward.icon;
          return (
            <div key={reward.id} className="glass-panel" style={{ 
              opacity: isUnlocked ? 1 : 0.5,
              filter: isUnlocked ? 'none' : 'grayscale(100%)',
              display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center',
              border: isUnlocked ? `1px solid ${reward.color}` : '1px solid var(--glass-border)',
              transition: 'all 0.3s'
            }}>
              <div style={{ 
                width: '60px', height: '60px', borderRadius: '50%', 
                background: `rgba(${isUnlocked ? '255,255,255,0.1' : '0,0,0,0.2'})`,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                marginBottom: '1rem',
                color: reward.color,
                boxShadow: isUnlocked ? `0 0 15px ${reward.color}40` : 'none'
              }}>
                <Icon size={32} />
              </div>
              <h3 style={{ fontSize: '1.1rem', marginBottom: '0.5rem' }}>{reward.name}</h3>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>{reward.description}</p>
            </div>
          );
        })}
      </div>
    </div>
  );
}
