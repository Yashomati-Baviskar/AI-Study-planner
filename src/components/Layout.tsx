import { Link, useLocation } from 'react-router-dom';
import { BookOpen, Calendar, CheckSquare, Award, Settings, Zap, Sun, Moon, Flame } from 'lucide-react';
import { useStore } from '../store';
import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export default function Layout({ children }: { children: React.ReactNode }) {
  const location = useLocation();
  const streak = useStore((state) => state.streak);
  const theme = useStore((state) => state.theme);
  const toggleTheme = useStore((state) => state.toggleTheme);
  
  const navItems = [
    { name: 'Dashboard', path: '/', icon: Calendar },
    { name: 'Syllabus Analyzer', path: '/analyzer', icon: BookOpen },
    { name: 'Daily Learning', path: '/learning', icon: CheckSquare },
    { name: 'Rewards & Streak', path: '/rewards', icon: Award },
    { name: 'Settings', path: '/settings', icon: Settings },
  ];

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: 'var(--bg-primary)', overflow: 'hidden' }}>
      
      {/* Sidebar navigation panel */}
      <aside style={{
        width: '270px',
        background: 'var(--bg-secondary)',
        borderRight: '1px solid var(--glass-border)',
        padding: '2.5rem 1.25rem',
        display: 'flex',
        flexDirection: 'column',
        height: '100vh',
        position: 'sticky',
        top: 0
      }}>
        {/* Title Brand Header */}
        <div style={{ padding: '0 0.5rem', marginBottom: '2.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <motion.h2 
            className="gradient-text" 
            style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', margin: 0, fontSize: '1.45rem', fontWeight: 700 }}
            whileHover={{ scale: 1.02 }}
          >
            <Zap size={22} fill="var(--accent-primary)" stroke="none" />
            Study AI
          </motion.h2>
          
          {/* Animated Theme Toggle Switch */}
          <motion.button 
            onClick={toggleTheme} 
            whileHover={{ scale: 1.1, rotate: 15 }}
            whileTap={{ scale: 0.9 }}
            style={{ 
              background: 'var(--bg-tertiary)', 
              border: '1px solid var(--glass-border)', 
              cursor: 'pointer', 
              color: 'var(--text-secondary)',
              width: '34px',
              height: '34px',
              borderRadius: '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 2px 8px rgba(0,0,0,0.05)',
              transition: 'background-color 0.2s'
            }}
            title="Toggle Theme"
          >
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={theme}
                initial={{ y: -10, opacity: 0, rotate: -40 }}
                animate={{ y: 0, opacity: 1, rotate: 0 }}
                exit={{ y: 10, opacity: 0, rotate: 40 }}
                transition={{ duration: 0.2 }}
                style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}
              >
                {theme === 'dark' ? <Sun size={18} color="var(--warning)" /> : <Moon size={18} />}
              </motion.div>
            </AnimatePresence>
          </motion.button>
        </div>
        
        {/* Interactive Streak Dashboard */}
        <motion.div 
          className="glass-panel" 
          whileHover={{ y: -2, border: '1px solid rgba(245, 158, 11, 0.3)' }}
          style={{ 
            padding: '0.85rem 1.1rem', 
            marginBottom: '2rem', 
            display: 'flex', 
            alignItems: 'center', 
            justifyContent: 'space-between',
            borderRadius: 'var(--border-radius-md)'
          }}
        >
          <span style={{ fontWeight: 600, fontSize: '0.9rem', color: 'var(--text-secondary)' }}>Daily Streak</span>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            <span style={{ fontSize: '1.4rem', fontWeight: 800, fontFamily: 'Outfit' }}>{streak}</span>
            <motion.div 
              animate={streak > 0 ? { scale: [1, 1.2, 1] } : {}}
              transition={{ repeat: Infinity, duration: 2, ease: "easeInOut" }}
              className={streak > 0 ? "streak-fire" : ""}
            >
              <Flame size={20} fill={streak > 0 ? "var(--warning)" : "none"} color={streak > 0 ? "var(--warning)" : "var(--text-muted)"} />
            </motion.div>
          </div>
        </motion.div>

        {/* Sidebar Links with liquid Layout Animation */}
        <nav style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;
            return (
              <Link
                key={item.name}
                to={item.path}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.85rem',
                  padding: '0.75rem 1rem',
                  borderRadius: 'var(--border-radius-sm)',
                  color: isActive ? 'var(--text-primary)' : 'var(--text-secondary)',
                  fontWeight: isActive ? 600 : 500,
                  fontSize: '0.95rem',
                  position: 'relative',
                  zIndex: 1,
                  transition: 'color var(--transition-fast)'
                }}
              >
                {isActive && (
                  <motion.div
                    layoutId="active-indicator"
                    style={{
                      position: 'absolute',
                      top: 0,
                      left: 0,
                      right: 0,
                      bottom: 0,
                      background: 'var(--bg-tertiary)',
                      borderRadius: 'var(--border-radius-sm)',
                      zIndex: -1,
                      borderLeft: '4px solid var(--accent-primary)',
                    }}
                    transition={{ type: 'spring', stiffness: 350, damping: 28 }}
                  />
                )}
                
                <Icon size={19} color={isActive ? 'var(--accent-primary)' : 'currentColor'} />
                {item.name}
              </Link>
            );
          })}
        </nav>
      </aside>

      {/* Main Content Workspace with Fluid Page Transitions */}
      <main style={{ flex: 1, padding: '2.5rem', overflowY: 'auto', height: '100vh' }}>
        <div style={{ maxWidth: '1000px', margin: '0 auto' }}>
          <AnimatePresence mode="wait">
            <motion.div
              key={location.pathname}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.28, ease: [0.25, 1, 0.5, 1] }}
            >
              {children}
            </motion.div>
          </AnimatePresence>
        </div>
      </main>
    </div>
  );
}
