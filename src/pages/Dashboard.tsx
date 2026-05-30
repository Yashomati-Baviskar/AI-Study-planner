import React from 'react';
import { useStore } from '../store';
import { Link } from 'react-router-dom';
import { PlayCircle, Target, Award, TrendingUp, ChevronRight, Zap, Star } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { motion } from 'framer-motion';

const containerVariants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: {
      staggerChildren: 0.08
    }
  }
} as const;

const itemVariants = {
  hidden: { opacity: 0, y: 15 },
  show: { 
    opacity: 1, 
    y: 0, 
    transition: { type: 'spring', stiffness: 260, damping: 22 } 
  }
} as const;

export default function Dashboard() {
  const { currentPlan, streak, rewards, xp, level } = useStore();

  if (!currentPlan) {
    return (
      <div 
        style={{ 
          textAlign: 'center', 
          marginTop: '6rem', 
          display: 'flex', 
          flexDirection: 'column', 
          alignItems: 'center', 
          gap: '1.5rem',
          padding: '0 1rem'
        }}
      >
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: 'spring', duration: 0.6 }}
        >
          <Zap size={72} fill="var(--accent-primary)" stroke="none" style={{ filter: 'drop-shadow(0 0 15px var(--accent-glow))' }} />
        </motion.div>
        
        <motion.h1 
          className="gradient-text" 
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          style={{ fontSize: '3.2rem', marginBottom: 0, fontWeight: 800, letterSpacing: '-0.04em' }}
        >
          Elevate Your Learning
        </motion.h1>
        
        <motion.p 
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          style={{ color: 'var(--text-secondary)', fontSize: '1.25rem', marginBottom: '1rem', maxWidth: '550px', lineHeight: 1.6 }}
        >
          Upload your syllabus and let our AI structure the ultimate daily study plan, dynamic flashcards, and gamified progress indicators.
        </motion.p>
        
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.97 }}
        >
          <Link to="/analyzer" className="btn btn-primary" style={{ padding: '1.1rem 2.2rem', fontSize: '1.1rem', borderRadius: 'var(--border-radius-md)' }}>
            <Target size={22} /> Build Plan Now
          </Link>
        </motion.div>
      </div>
    );
  }

  // Calculate progress
  const totalTopics = currentPlan.dailyPlans.reduce((acc, day) => acc + day.topics.length, 0);
  const completedTopics = currentPlan.dailyPlans.reduce(
    (acc, day) => acc + day.topics.filter(t => t.completed).length, 0
  );
  const progressPercent = totalTopics === 0 ? 0 : Math.round((completedTopics / totalTopics) * 100);

  // Get current day's active plan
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
    <motion.div 
      variants={containerVariants}
      initial="hidden"
      animate="show"
      style={{ paddingBottom: '3rem' }}
    >
      <motion.h1 variants={itemVariants} style={{ marginBottom: '0.25rem', fontWeight: 800 }}>Dashboard</motion.h1>
      <motion.p variants={itemVariants} style={{ color: 'var(--text-secondary)', marginBottom: '2rem', fontSize: '1.05rem' }}>
        Welcome back! You're maintaining a <strong className="gradient-text">{streak} day</strong> study streak. 🔥
      </motion.p>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '2rem', alignItems: 'start' }}>
        
        {/* Main Column */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
          
          {/* Progress Card */}
          <motion.div className="glass-panel" variants={itemVariants}>
            <h2 style={{ fontSize: '1.4rem', marginBottom: '1.25rem', fontWeight: 700 }}>
              Course Progress: {currentPlan.title}
            </h2>
            <div style={{ width: '100%', background: 'var(--bg-tertiary)', height: '14px', borderRadius: '14px', overflow: 'hidden', marginBottom: '1rem', border: '1px solid var(--glass-border)' }}>
              <motion.div 
                initial={{ width: 0 }}
                animate={{ width: `${progressPercent}%` }}
                transition={{ duration: 1.2, ease: [0.25, 1, 0.5, 1] }}
                style={{ 
                  height: '100%', 
                  background: 'var(--accent-gradient)',
                  borderRadius: '14px'
                }}
              />
            </div>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem', fontWeight: 500 }}>
              {completedTopics} of {totalTopics} topics mastered ({progressPercent}%)
            </p>
          </motion.div>

          {/* Today's Mission Card */}
          <motion.div className="glass-panel" variants={itemVariants}>
            <h2 style={{ fontSize: '1.4rem', marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.6rem', fontWeight: 700 }}>
              <PlayCircle color="var(--accent-primary)" size={24} /> Today's Mission (Day {todayPlan.day})
            </h2>
            
            <ul style={{ listStyle: 'none', marginBottom: '1.5rem', display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
              {todayPlan.topics.map((topic, idx) => (
                <motion.li 
                  key={idx} 
                  whileHover={{ x: 4, background: 'var(--bg-tertiary)' }}
                  style={{ 
                    padding: '0.9rem 1.1rem', 
                    background: 'var(--bg-secondary)', 
                    borderRadius: 'var(--border-radius-sm)',
                    borderLeft: `4px solid ${topic.completed ? 'var(--success)' : 'var(--warning)'}`,
                    borderRight: '1px solid var(--glass-border)',
                    borderTop: '1px solid var(--glass-border)',
                    borderBottom: '1px solid var(--glass-border)',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    transition: 'background-color 0.2s'
                  }}
                >
                  <span style={{ fontWeight: 500, fontSize: '0.95rem', color: topic.completed ? 'var(--text-muted)' : 'var(--text-primary)', textDecoration: topic.completed ? 'line-through' : 'none' }}>
                    {topic.title}
                  </span>
                  {topic.completed ? (
                    <span style={{ color: 'var(--success)', fontSize: '0.75rem', fontWeight: 700, letterSpacing: '1px', background: 'var(--success-glow)', padding: '4px 8px', borderRadius: '4px' }}>
                      MASTERED
                    </span>
                  ) : (
                    <span style={{ color: 'var(--warning)', fontSize: '0.75rem', fontWeight: 700, letterSpacing: '1px', background: 'var(--warning-glow)', padding: '4px 8px', borderRadius: '4px' }}>
                      PENDING
                    </span>
                  )}
                </motion.li>
              ))}
            </ul>
            
            <motion.div whileHover={{ scale: 1.01 }} whileTap={{ scale: 0.99 }}>
              <Link to="/learning" className="btn btn-primary" style={{ width: '100%', padding: '1rem' }}>
                Go to Workspace <ChevronRight size={18} />
              </Link>
            </motion.div>
          </motion.div>

          {/* Performance Charts */}
          {chartData.length > 0 && (
            <motion.div className="glass-panel" variants={itemVariants}>
              <h2 style={{ fontSize: '1.4rem', marginBottom: '1.25rem', fontWeight: 700 }}>Quiz Analytics</h2>
              <div style={{ height: '280px', width: '100%' }}>
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={chartData} margin={{ top: 5, right: 15, bottom: 5, left: -25 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--glass-border)" />
                    <XAxis dataKey="name" stroke="var(--text-muted)" fontSize={12} />
                    <YAxis stroke="var(--text-muted)" fontSize={12} domain={[0, 5]} />
                    <Tooltip 
                      contentStyle={{ backgroundColor: 'var(--bg-secondary)', border: '1px solid var(--glass-border)', borderRadius: '12px', boxShadow: 'var(--glass-shadow)' }}
                      itemStyle={{ color: 'var(--accent-primary)', fontWeight: 600 }}
                      labelStyle={{ color: 'var(--text-secondary)' }}
                    />
                    <Line type="monotone" dataKey="score" stroke="var(--accent-primary)" strokeWidth={3} dot={{ r: 6, fill: 'var(--accent-secondary)', strokeWidth: 0 }} activeDot={{ r: 8 }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </motion.div>
          )}
        </div>

        {/* Sidebar Widgets Column */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
          
          {/* XP Progress Card */}
          <motion.div className="glass-panel" variants={itemVariants} style={{ textAlign: 'center', padding: '2rem' }}>
            <h3 style={{ fontSize: '1.15rem', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.4rem', color: 'var(--text-secondary)' }}>
              <TrendingUp color="var(--accent-secondary)" size={20} /> Level {level}
            </h3>
            <p style={{ fontSize: '2.5rem', fontWeight: 800, margin: '0.25rem 0', fontFamily: 'Outfit' }} className="gradient-text">
              {xp} XP
            </p>
            <div style={{ width: '100%', background: 'var(--bg-tertiary)', height: '10px', borderRadius: '10px', overflow: 'hidden', marginBottom: '0.85rem', border: '1px solid var(--glass-border)' }}>
              <motion.div 
                initial={{ width: 0 }}
                animate={{ width: `${xpPercent}%` }}
                transition={{ duration: 1, ease: 'easeOut' }}
                style={{ 
                  height: '100%', 
                  background: 'var(--accent-gradient)',
                  borderRadius: '10px'
                }}
              />
            </div>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', fontWeight: 500 }}>
              {500 - currentLevelXP} XP required to reach Level {level + 1}
            </p>
          </motion.div>

          {/* Streak Maintained fire Card */}
          <motion.div className="glass-panel" variants={itemVariants} style={{ textAlign: 'center', padding: '2.25rem' }}>
            <motion.div 
              animate={{ scale: [1, 1.08, 1] }} 
              transition={{ repeat: Infinity, duration: 2 }}
              style={{ fontSize: '4.2rem', marginBottom: '0.5rem', display: 'inline-block' }}
            >
              🔥
            </motion.div>
            <h3 style={{ fontSize: '1.25rem', marginBottom: '0.5rem', fontWeight: 700 }}>Streak Unleashed</h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem', lineHeight: 1.5 }}>
              You've conquered daily modules {streak} days in a row! Build consistent habits to claim premium reward badges.
            </p>
          </motion.div>

          {/* Badge rewards collection widgets */}
          <motion.div className="glass-panel" variants={itemVariants}>
            <h3 style={{ fontSize: '1.2rem', marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 700 }}>
              <Award color="var(--warning)" size={20} /> Conquered Rewards
            </h3>
            {rewards.length === 0 ? (
              <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', lineHeight: 1.5 }}>
                No badges claimed yet. Complete your daily missions to unlock gamified badges!
              </p>
            ) : (
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                {rewards.map((r, i) => (
                  <motion.div 
                    key={i} 
                    whileHover={{ scale: 1.05, y: -1 }}
                    style={{ 
                      padding: '0.5rem 1rem', 
                      background: 'var(--warning-glow)',
                      color: 'var(--warning)',
                      border: '1px solid rgba(245, 158, 11, 0.25)',
                      borderRadius: '20px',
                      fontSize: '0.825rem',
                      fontWeight: 600,
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '0.3rem',
                      cursor: 'default'
                    }}
                  >
                    <Star size={12} fill="currentColor" />
                    {r.replace(/_/g, ' ')}
                  </motion.div>
                ))}
              </div>
            )}
          </motion.div>
        </div>

      </div>
    </motion.div>
  );
}
